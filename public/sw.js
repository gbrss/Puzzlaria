// Deja a mano lo necesario para jugar en modo individual sin conexión.
// Las páginas siempre se piden primero a la red, así cada versión nueva llega de inmediato.
const CACHE = "puzzlaria-1";
const PAGES = ["/", "/jugar/", "/album/"];

async function precache() {
  const cache = await caches.open(CACHE), seen = new Set();
  const visit = async (path) => {
    if (seen.has(path)) return;
    seen.add(path);
    const res = await fetch(path);
    if (!res.ok) return;
    await cache.put(path, res.clone());
    if (!/text|javascript/.test(res.headers.get("content-type") || "")) return;
    const text = await res.text();
    const next = [...text.matchAll(/\/_astro\/[\w.@-]+\.(?:js|css)/g)].map((m) => m[0]);
    for (const m of text.matchAll(/["']\.\/([\w.@-]+\.js)["']/g)) next.push("/_astro/" + m[1]);
    for (const m of text.matchAll(/\/_astro\/[\w-]+-latin-wght-normal\.[\w-]+\.woff2/g)) next.push(m[0]);
    await Promise.all(next.map((p) => visit(p).catch(() => {})));
  };
  await Promise.all(PAGES.map((p) => visit(p).catch(() => {})));
}

addEventListener("install", (e) => { skipWaiting(); e.waitUntil(precache()); });
addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await clients.claim();
})()));

async function trim(cache, prefix, max) {
  const keys = (await cache.keys()).filter((r) => new URL(r.url).pathname.startsWith(prefix));
  for (const old of keys.slice(0, Math.max(0, keys.length - max))) await cache.delete(old);
}

addEventListener("fetch", (e) => {
  const { request } = e, url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;
  if (request.mode === "navigate") {
    const page = PAGES.find((p) => p === url.pathname || p === url.pathname + "/");
    if (!page) return; // salas y panel necesitan conexión
    e.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const res = await fetch(request);
        if (res.ok) e.waitUntil(cache.put(page, res.clone()));
        return res;
      } catch (error) {
        const saved = await cache.match(page);
        if (saved) return saved;
        throw error;
      }
    })());
    return;
  }
  const fixed = url.pathname.startsWith("/_astro/"); // su nombre cambia con el contenido
  if (!fixed && !url.pathname.startsWith("/thumbs/")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(url.pathname);
    if (saved && fixed) return saved;
    const fresh = fetch(request).then(async (res) => {
      if (res.ok) { await cache.put(url.pathname, res.clone()); if (fixed) await trim(cache, "/_astro/", 60); }
      return res;
    });
    if (!saved) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return saved;
  })());
});
