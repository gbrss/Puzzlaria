// Vista viva de una ilustración en un lienzo cualquiera (portada, galería, sala y álbum).
import { scenes } from "../game/scenes.js";

export const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const thumbOf = (id) => (id.startsWith("u-") ? `/img/${id}-thumb` : `/thumbs/${id}.jpg`);
/** Ilustraciones incluidas más las fotos subidas y publicadas. */
export const allItems = (custom = []) => [...custom.map((i) => ({ id: i.id, name: i.title, tag: i.tag || "Subidas" })), ...scenes];

const photos = new Map();
export function paint(canvas, item, t) {
  const g = canvas.getContext("2d");
  const k = Math.max(canvas.width / 1600, canvas.height / 1000);
  g.setTransform(k, 0, 0, k, (canvas.width - 1600 * k) / 2, (canvas.height - 1000 * k) / 2);
  if (item.draw) return item.draw(g, t);
  let photo = photos.get(item.id);
  if (!photo) {
    photo = new Image();
    photo.src = `/img/${item.id}`;
    photos.set(item.id, photo);
  }
  if (photo.complete && photo.naturalWidth) g.drawImage(photo, 0, 0, 1600, 1000);
}

/** Anima la imagen elegida mientras el lienzo esté a la vista. */
export function livePreview(canvas) {
  let item = null, from = 0, last = 0, raf = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (now - last < 32 || document.hidden || !canvas.offsetWidth) return;
    last = now;
    paint(canvas, item, still ? 0 : (now - from) / 1000);
  };
  return {
    show(next) {
      if (next === item) return;
      item = next;
      from = performance.now();
      last = 0;
      cancelAnimationFrame(raf);
      if (item) raf = requestAnimationFrame(frame);
    },
    stop() { this.show(null); },
  };
}

/** En «Todas» se alternan las categorías para que la primera tanda muestre de todo. */
export function mixed(list) {
  const groups = new Map();
  for (const item of list) {
    if (!groups.has(item.tag)) groups.set(item.tag, []);
    groups.get(item.tag).push(item);
  }
  const rows = [...groups.values()], out = [];
  for (let i = 0; out.length < list.length; i++) for (const row of rows) if (row[i]) out.push(row[i]);
  return out;
}
