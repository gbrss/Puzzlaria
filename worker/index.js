import { api } from "./api.js";
import { fail, sameOrigin, imageTitle, cleanName } from "./util.js";
import { dailyFor, dayOf } from "../shared/daily.js";
export { Sala } from "./room.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith("/api/")) return await api(request, env);

      const ws = url.pathname.match(/^\/ws\/([A-Z0-9]{5})$/);
      if (ws) {
        if (!sameOrigin(request)) return fail("Origen no permitido", 403);
        return env.SALAS.get(env.SALAS.idFromName(ws[1])).fetch(request);
      }

      const img = url.pathname.match(/^\/img\/(u-[0-9a-f-]{36})(-thumb)?$/);
      if (img) {
        const object = await env.IMAGES.get(img[1] + (img[2] || ""));
        if (!object) return fail("No encontrada", 404);
        return new Response(object.body, { headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400" } });
      }
      return await page(request, env, url);
    } catch (error) {
      console.error(error);
      return fail("Error del servidor", 500);
    }
  },
};

/** Sirve la página y deja la vista previa (Open Graph) con direcciones absolutas. */
async function page(request, env, url) {
  const sala = url.pathname.match(/^\/sala\/([A-Za-z0-9]{5})\/?$/);
  let og = null;
  let asset = request;
  if (sala) {
    const code = sala[1].toUpperCase();
    asset = new Request(new URL("/jugar/", url), { headers: request.headers });
    const res = await env.SALAS.get(env.SALAS.idFromName(code)).fetch("https://sala/info");
    if (res.ok) {
      const room = await res.json();
      const mode = room.mode === "coop" ? "en equipo" : "en carrera";
      og = { title: `Puzzlaria · Arma «${room.title}» ${mode}`, description: `Te invitaron a armar ${room.n} piezas ${mode}. Sala ${code}.`, image: imagePath(room.img) };
    }
  } else if (url.searchParams.has("img") || url.searchParams.has("dia")) {
    const q = url.searchParams, day = q.has("dia"), today = dailyFor(dayOf());
    const id = day ? today.img : q.get("img"), n = day ? today.n : Number(q.get("n"));
    const title = await imageTitle(env, id);
    if (title) {
      og = { title: day ? `Rompecabezas del día · ${title}` : `Puzzlaria · ${title}`, image: imagePath(id) };
      if (day) og.description = `${n} piezas, el mismo para todos. ¿En cuánto tiempo lo armas?`;
      const ms = Number(q.get("reto"));
      // Un reto del día anterior ya no aplica: la imagen cambió.
      if (ms >= 1000 && ms < 86400000 && (!day || q.get("dia") === today.day)) {
        const who = q.get("de") ? cleanName(q.get("de")) : "Alguien", time = `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
        og.title = `${who} armó «${title}» en ${time}. ¿Le ganas?`;
        og.description = `${day ? "Rompecabezas del día" : "Puzzlaria"} · ${n} piezas. Acepta el reto y mira la imagen cobrar vida.`;
      }
    }
  }

  const response = await env.ASSETS.fetch(asset);
  if (!response.headers.get("content-type")?.includes("text/html")) return response;
  const absolute = (path) => new URL(path, url.origin).href;
  const set = (value) => ({ element: (el) => el.setAttribute("content", value) });
  let rewriter = new HTMLRewriter()
    .on('meta[property="og:url"]', set(url.origin + url.pathname + url.search))
    .on('meta[property="og:image"]', { element: (el) => el.setAttribute("content", absolute(og?.image || el.getAttribute("content"))) })
    .on('meta[name="twitter:image"]', { element: (el) => el.setAttribute("content", absolute(og?.image || el.getAttribute("content"))) });
  if (og?.title) rewriter = rewriter.on('meta[property="og:title"]', set(og.title));
  if (og?.description) rewriter = rewriter.on('meta[property="og:description"]', set(og.description));
  return rewriter.transform(response);
}

const imagePath = (id) => (id.startsWith("u-") ? `/img/${id}` : `/og/${id}.jpg`);
