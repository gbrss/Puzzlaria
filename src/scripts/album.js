// Álbum: las imágenes que se completaron en este navegador.
const KEY = "puzzlaria:album";
export function album() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
/** Guarda una imagen terminada. Devuelve true si es nueva en el álbum. */
export function collect(id, { n, ms, solo = false }) {
  const all = album(), old = all[id];
  const entry = old || { first: Date.now(), times: 0, best: {} };
  entry.times++;
  if (solo && ms && !(entry.best[n] <= ms)) entry.best[n] = ms;
  entry.top = Math.max(entry.top || 0, n);
  all[id] = entry;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch {}
  return !old;
}
