// Página del álbum: colección por categorías y visor con la imagen viva.
import { scenes } from "../game/scenes.js";
import { album } from "./album.js";
import { allItems, livePreview, paint, still, thumbOf } from "./preview.js";
import { sharePostcard, time } from "./share.js";
import "./install.js";

const $ = (s) => document.querySelector(s);
const make = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const got = album();
let items = [...scenes], open = null, back = null;
const mine = () => items.filter((i) => got[i.id]);
const bestOf = (id) => Object.entries(got[id].best || {}).sort((a, b) => b[0] - a[0])[0];

function stamp(item) {
  const e = got[item.id], best = e && bestOf(item.id);
  const inside = [make("img", { alt: "", loading: "lazy", decoding: "async", src: thumbOf(item.id) }),
    make("span", {}, item.name, make("small", { textContent: e ? (best ? `${time(best[1])} · ${best[0]} piezas` : `Completada · ${e.top} piezas`) : "Por armar" }))];
  if (!e) return make("a", { className: "stamp lock", href: `/jugar/?img=${item.id}&n=24&spin=0` }, ...inside);
  return make("button", { type: "button", className: "stamp", onclick: () => show(item) }, ...inside);
}
function draw() {
  const total = scenes.length, have = scenes.filter((s) => got[s.id]).length;
  $("#count").textContent = have === total ? `¡Completo! Las ${total} imágenes son tuyas` : have ? `${have} de ${total} imágenes` : "Todavía está vacío. Tu primera imagen te espera.";
  requestAnimationFrame(() => ($("#bar").style.width = `${(have / total) * 100}%`));
  const tags = [...new Set(items.map((i) => i.tag))];
  $("#pages").replaceChildren(...tags.map((tag) => {
    const list = items.filter((i) => i.tag === tag), n = list.filter((i) => got[i.id]).length, full = n === list.length;
    return make("section", { className: "leaf" }, make("h2", {}, tag, make("small", { className: full ? "full" : "", textContent: full ? "🏅 Completa" : `${n} de ${list.length}` })), make("div", { className: "stamps" }, ...list.map(stamp)));
  }));
}

const live = livePreview($("#v-live"));
function show(item) {
  if (!open) back = document.activeElement;
  open = item;
  const e = got[item.id], times = Object.entries(e.best || {}).map(([n, ms]) => `${n} piezas en ${time(ms, true)}`);
  $("#v-name").textContent = item.name;
  $("#v-info").textContent = [`Armada ${e.times === 1 ? "una vez" : `${e.times} veces`}`, ...times].join(" · ");
  $("#v-play").href = `/jugar/?img=${item.id}&n=${e.top || 24}&spin=0`;
  $("#v-prev").hidden = $("#v-next").hidden = mine().length < 2;
  $("#viewer").hidden = false;
  live.show(item);
  $("#v-close").focus({ preventScroll: true });
}
function close() {
  if (!open) return;
  open = null;
  live.stop();
  $("#viewer").hidden = true;
  back?.focus?.({ preventScroll: true });
}
function move(d) {
  const list = mine(), i = list.findIndex((x) => x.id === open.id);
  show(list[(i + d + list.length) % list.length]);
  if (!still) $(".view").animate([{ transform: `translateX(${d * 40}px)`, opacity: 0.3 }, { transform: "none", opacity: 1 }], { duration: 280, easing: "ease-out" });
}
$("#v-close").onclick = close;
$("#v-prev").onclick = () => move(-1);
$("#v-next").onclick = () => move(1);
$("#viewer").onclick = (e) => e.target === $("#viewer") && close();
let x0 = null;
$("#v-live").onpointerdown = (e) => (x0 = e.clientX);
$("#v-live").onpointerup = (e) => { if (x0 !== null && Math.abs(e.clientX - x0) > 45 && mine().length > 1) move(e.clientX < x0 ? 1 : -1); x0 = null; };
addEventListener("keydown", (e) => {
  if (!open) return;
  if (e.key === "Escape") close();
  if (e.key === "ArrowRight" && mine().length > 1) move(1);
  if (e.key === "ArrowLeft" && mine().length > 1) move(-1);
});
$("#v-card").onclick = async () => {
  const item = open, best = bestOf(item.id), button = $("#v-card");
  button.disabled = true;
  const art = Object.assign(document.createElement("canvas"), { width: 1600, height: 1000 });
  paint(art, item, 2.4);
  await sharePostcard({ img: item.id, name: item.name, n: best ? +best[0] : got[item.id].top, spin: 0, ms: best?.[1] }, (g) => g.drawImage(art, 0, 0)).catch(() => {});
  button.disabled = false;
};

draw();
// Las fotos subidas solo aparecen si ya se armaron: no cuentan para completar el álbum.
fetch("/api/images").then((r) => r.json()).then(({ images = [] }) => {
  const extra = allItems(images).filter((i) => !i.draw && got[i.id]);
  if (extra.length) { items = [...scenes, ...extra]; draw(); }
}).catch(() => {});
