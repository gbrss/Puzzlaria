import { and, asc, desc, eq, gt, lt, sql } from "drizzle-orm";
import { database, sign, sameText } from "./db.js";
import { images, scores, daily, attempts } from "./schema.js";
import { dailyFor, dayOf, untilTomorrow } from "../shared/daily.js";
import { json, fail, body, cleanName, gameConfig, sameOrigin } from "./util.js";

const CODE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const DAY = 86400000;

export async function api(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.slice(4);
  const method = request.method;
  if (method !== "GET" && !sameOrigin(request)) return fail("Origen no permitido", 403);

  if (path === "/images" && method === "GET") {
    const db = await database(env);
    const rows = await db.select().from(images).where(eq(images.published, 1)).orderBy(desc(images.created)).limit(200);
    return json({ images: rows.map(({ id, title, tag }) => ({ id, title, tag })) });
  }

  if (path === "/rooms" && method === "POST") {
    const data = await body(request);
    const cfg = await gameConfig(env, data);
    if (!cfg || !["carrera", "coop"].includes(data.mode)) return fail("Partida inválida");
    for (let tries = 0; tries < 4; tries++) {
      const code = [...crypto.getRandomValues(new Uint8Array(5))].map((b) => CODE[b % CODE.length]).join("");
      const stub = env.SALAS.get(env.SALAS.idFromName(code));
      const res = await stub.fetch("https://sala/init", { method: "POST", body: JSON.stringify({ ...cfg, mode: data.mode }) });
      if (res.ok) return json({ code });
    }
    return fail("No se pudo crear la sala", 503);
  }

  const room = path.match(/^\/rooms\/([A-Z0-9]{5})$/);
  if (room && method === "GET") {
    return env.SALAS.get(env.SALAS.idFromName(room[1])).fetch("https://sala/info");
  }

  /* ---------- ranking ---------- */
  if (path === "/scores" && method === "GET") {
    const db = await database(env);
    const q = url.searchParams;
    const top = await db.select({ name: scores.name, ms: scores.ms }).from(scores)
      .where(and(eq(scores.img, q.get("img") || ""), eq(scores.n, Number(q.get("n")) || 0), eq(scores.spin, q.get("spin") === "0" ? 0 : 1)))
      .orderBy(asc(scores.ms)).limit(10);
    return json({ top });
  }

  /* ---------- rompecabezas del día ---------- */
  if (path === "/daily" && method === "GET") {
    const db = await database(env), today = dailyFor(dayOf());
    const total = await db.select({ count: sql`count(*)` }).from(daily).where(eq(daily.day, today.day)).get();
    return json({ ...today, nextIn: untilTomorrow(), top: await dailyTop(db, today.day), total: Number(total.count) });
  }
  if (path === "/daily" && method === "POST") {
    const data = await body(request);
    const parts = String(data.token || "").split("|");
    const mac = parts.pop();
    if (parts.length !== 4 || !sameText(mac || "", await sign(env, "day|" + parts.join("|")))) return fail("Partida no reconocida");
    const [id, day, pid, started] = parts, ms = Math.round(Number(data.ms));
    if (!(ms >= dailyFor(day).n * 400 && ms <= Date.now() - Number(started) + 3000 && ms < DAY)) return fail("Tiempo no válido");
    const db = await database(env);
    // Vale el primer tiempo de cada jugador; repetirlo no mejora el puesto.
    await db.insert(daily).values({ id, day, pid, name: cleanName(data.name), ms, created: Date.now() }).onConflictDoNothing();
    const mine = await db.select().from(daily).where(and(eq(daily.day, day), eq(daily.pid, pid))).get();
    const better = await db.select({ count: sql`count(*)` }).from(daily).where(and(eq(daily.day, day), lt(daily.ms, mine.ms))).get();
    return json({ rank: Number(better.count) + 1, ms: mine.ms, top: await dailyTop(db, day) });
  }

  // El inicio queda firmado por el servidor: un tiempo no puede ser mayor al realmente transcurrido.
  if (path === "/start" && method === "POST") {
    const data = await body(request);
    if (data.daily) {
      if (!/^[\w-]{16,64}$/.test(String(data.pid))) return fail("Partida inválida");
      const payload = [crypto.randomUUID(), dayOf(), data.pid, Date.now()].join("|");
      return json({ token: `${payload}|${await sign(env, "day|" + payload)}` });
    }
    const cfg = await gameConfig(env, data);
    if (!cfg) return fail("Partida inválida");
    const payload = [crypto.randomUUID(), cfg.img, cfg.n, cfg.spin, Date.now()].join("|");
    return json({ token: `${payload}|${await sign(env, "game|" + payload)}` });
  }

  if (path === "/scores" && method === "POST") {
    const data = await body(request);
    const parts = String(data.token || "").split("|");
    const mac = parts.pop();
    if (parts.length !== 5 || !sameText(mac || "", await sign(env, "game|" + parts.join("|")))) return fail("Partida no reconocida");
    const [id, img, n, spin, started] = parts;
    const ms = Math.round(Number(data.ms));
    if (!(ms >= Number(n) * 400 && ms <= Date.now() - Number(started) + 3000 && ms < DAY)) return fail("Tiempo no válido");
    const db = await database(env);
    await db.insert(scores).values({ id, img, n: +n, spin: +spin, name: cleanName(data.name), ms, created: Date.now() }).onConflictDoNothing();
    const better = await db.select({ count: sql`count(*)` }).from(scores)
      .where(and(eq(scores.img, img), eq(scores.n, +n), eq(scores.spin, +spin), lt(scores.ms, ms))).get();
    return json({ rank: Number(better.count) + 1 });
  }

  if (path.startsWith("/admin/")) return admin(request, env, path.slice(6));
  return fail("No encontrado", 404);
}

const dailyTop = (db, day) => db.select({ name: daily.name, ms: daily.ms }).from(daily).where(eq(daily.day, day)).orderBy(asc(daily.ms)).limit(10);

/* ---------- panel ---------- */
const cookie = (value, maxAge) => `pz_admin=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

async function session(env, expires) {
  return `${expires}.${await sign(env, `admin|${expires}|${env.ADMIN_PASSWORD}`)}`;
}

async function loggedIn(request, env) {
  const value = request.headers.get("cookie")?.match(/(?:^|;\s*)pz_admin=([^;]+)/)?.[1];
  if (!value || !env.ADMIN_PASSWORD) return false;
  const expires = Number(value.split(".")[0]);
  return expires > Date.now() && sameText(value, await session(env, expires));
}

const isJpeg = async (file, max) => {
  if (!(file instanceof File) || file.size > max || file.size < 100) return false;
  const head = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
};

async function admin(request, env, path) {
  const method = request.method;
  if (path === "/login" && method === "POST") {
    if (!env.ADMIN_PASSWORD) return fail("Falta configurar el secreto ADMIN_PASSWORD en Cloudflare", 503);
    const db = await database(env);
    const ip = request.headers.get("cf-connecting-ip") || "local";
    const recent = await db.select({ count: sql`count(*)` }).from(attempts).where(and(eq(attempts.ip, ip), gt(attempts.at, Date.now() - 900000))).get();
    if (Number(recent.count) >= 8) return fail("Demasiados intentos. Espera 15 minutos.", 429);
    const { password } = await body(request);
    if (!sameText(await sign(env, "pw|" + String(password ?? "")), await sign(env, "pw|" + env.ADMIN_PASSWORD))) {
      await db.insert(attempts).values({ ip, at: Date.now() });
      await db.delete(attempts).where(lt(attempts.at, Date.now() - DAY));
      return fail("Clave incorrecta", 401);
    }
    return json({ ok: true }, 200, { "set-cookie": cookie(await session(env, Date.now() + DAY / 2), DAY / 2000) });
  }
  if (path === "/logout" && method === "POST") return json({ ok: true }, 200, { "set-cookie": cookie("", 0) });
  if (!(await loggedIn(request, env))) return fail("Inicia sesión", 401);
  const db = await database(env);

  if (path === "/images" && method === "GET") {
    return json({ images: await db.select().from(images).orderBy(desc(images.created)) });
  }
  if (path === "/images" && method === "POST") {
    if (Number(request.headers.get("content-length")) > 2_500_000) return fail("La imagen es demasiado pesada", 413);
    const form = await request.formData();
    const file = form.get("file"), thumb = form.get("thumb");
    if (!(await isJpeg(file, 2_000_000)) || !(await isJpeg(thumb, 200_000))) return fail("Imagen no válida");
    const id = "u-" + crypto.randomUUID();
    const meta = { httpMetadata: { contentType: "image/jpeg" } };
    await env.IMAGES.put(id, await file.arrayBuffer(), meta);
    await env.IMAGES.put(id + "-thumb", await thumb.arrayBuffer(), meta);
    const title = String(form.get("title") || "").trim().slice(0, 40) || "Sin título";
    const tag = String(form.get("tag") || "").trim().slice(0, 20) || "Nuevas";
    await db.insert(images).values({ id, title, tag, published: 1, created: Date.now() });
    return json({ id });
  }
  const one = path.match(/^\/images\/(u-[0-9a-f-]{36})$/);
  if (one && method === "PATCH") {
    const data = await body(request);
    await db.update(images).set({ published: data.published ? 1 : 0 }).where(eq(images.id, one[1]));
    return json({ ok: true });
  }
  if (one && method === "DELETE") {
    await db.delete(images).where(eq(images.id, one[1]));
    await db.delete(scores).where(eq(scores.img, one[1]));
    await env.IMAGES.delete([one[1], one[1] + "-thumb"]);
    return json({ ok: true });
  }
  if (path === "/scores" && method === "GET") {
    const [normal, days] = await Promise.all([
      db.select().from(scores).orderBy(desc(scores.created)).limit(100),
      db.select().from(daily).orderBy(desc(daily.created)).limit(100),
    ]);
    const list = [...normal, ...days.map(({ id, day, name, ms, created }) => ({ id, name, ms, created, day, img: dailyFor(day).img, n: dailyFor(day).n }))];
    return json({ scores: list.sort((a, b) => b.created - a.created).slice(0, 150) });
  }
  const score = path.match(/^\/scores\/([0-9a-f-]{36})$/);
  if (score && method === "DELETE") {
    await db.delete(scores).where(eq(scores.id, score[1]));
    await db.delete(daily).where(eq(daily.id, score[1]));
    return json({ ok: true });
  }
  return fail("No encontrado", 404);
}
