import { eq, and } from "drizzle-orm";
import { SCENES } from "../shared/catalog.js";
import { SIZES } from "../shared/rules.js";
import { database } from "./db.js";
import { images } from "./schema.js";

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });

export const fail = (message, status = 400) => json({ error: message }, status);

export async function body(request, max = 4096) {
  const text = await request.text();
  if (text.length > max) return {};
  try {
    const data = JSON.parse(text);
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export const cleanName = (value) =>
  String(value ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, 18) || "Anónimo";

/** Título de una imagen si existe (ilustración incluida o subida y publicada). */
export async function imageTitle(env, id) {
  const scene = SCENES.find((s) => s.id === id);
  if (scene) return scene.name;
  if (!/^u-[0-9a-f-]{36}$/.test(String(id))) return null;
  const db = await database(env);
  const row = await db.select().from(images).where(and(eq(images.id, id), eq(images.published, 1))).get();
  return row?.title ?? null;
}

export async function gameConfig(env, data) {
  const n = Number(data.n);
  if (!SIZES[n]) return null;
  const title = await imageTitle(env, data.img);
  return title ? { img: data.img, n, spin: data.spin ? 1 : 0, title } : null;
}

export const sameOrigin = (request) => {
  const origin = request.headers.get("origin");
  return !!origin && new URL(origin).host === new URL(request.url).host;
};
