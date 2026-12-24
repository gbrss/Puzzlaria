import { scenes, sceneById, groupedOptions } from "../game/scenes.js";
import { piecePath } from "../game/board.js";
import { paint, livePreview, mixed, still, thumbOf, allItems } from "./preview.js";
import { openGuide } from "./guide.js";
import { album } from "./album.js";
import { dailyState } from "./streak.js";
import { whatsapp, time as minutes } from "./share.js";
import { installButton } from "./install.js";

const $ = (s) => document.querySelector(s);
const store = {
  get(k, fallback) { try { return JSON.parse(localStorage.getItem("puzzlaria:" + k)) ?? fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem("puzzlaria:" + k, JSON.stringify(v)); } catch {} },
};

let items = [...scenes];

/* ---------- portada ---------- */
const hero = $("#hero"), floaters = $("#floaters");
const order = ["globos", "ballena", "castillo", "cordillera", "astronauta", "helados", "trex", "trineo", "paris", "arrecife", "tren", "panda"].map(sceneById);
let slide = 0, slideStart = performance.now(), heroVisible = true;
const buffer = document.createElement("canvas");
let bits = [], pointer = [0, 0];

function sizeHero() {
  const w = hero.clientWidth, h = hero.clientHeight, dpr = Math.min(devicePixelRatio || 1, 1.5);
  hero.width = buffer.width = Math.round(w * Math.min(dpr, 1.25));
  hero.height = buffer.height = Math.round(h * Math.min(dpr, 1.25));
  floaters.width = Math.round(w * dpr);
  floaters.height = Math.round(h * dpr);
  floaters.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  makeBits(w, h);
}

function makeBits(w, h) {
  const count = w < 700 ? 6 : 13;
  const offset = Math.floor(Math.random() * scenes.length);
  bits = Array.from({ length: count }, (_, i) => {
    const size = (w < 700 ? 40 : 56) + Math.random() * 46;
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = Math.ceil(size * 2);
    const g = sprite.getContext("2d");
    const flip = () => (Math.random() < 0.5 ? -1 : 1);
    const path = piecePath(size, size, flip(), flip(), flip(), flip());
    const art = new Image();
    art.onload = () => {
      g.translate(size, size);
      g.save(); g.clip(path);
      g.drawImage(art, -80 - Math.random() * 380, -60 - Math.random() * 160, 640, 400);
      g.restore();
      g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 2; g.stroke(path);
    };
    art.src = `/thumbs/${scenes[(offset + i * 13) % scenes.length].id}.jpg`;
    const depth = 0.35 + Math.random() * 0.65;
    const x = w < 700 ? Math.random() * w : w * (0.5 + Math.random() * 0.5);
    return { sprite, x, y: Math.random() * (w < 700 ? h * 0.42 : h), depth, a: Math.random() * 6.3, va: (Math.random() - 0.5) * 0.35 };
  });
}

function drawHero(now) {
  const t = (now - slideStart) / 1000;
  if (t > 8 && !still) { slide = (slide + 1) % order.length; slideStart = now; return drawHero(now); }
  const g = hero.getContext("2d");
  paint(hero, order[slide], still ? 0 : t + 2);
  if (t < 1.2 && !still) {
    const prev = order[(slide + order.length - 1) % order.length];
    paint(buffer, prev, 10 + t);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1 - t / 1.2;
    g.drawImage(buffer, 0, 0);
    g.globalAlpha = 1;
  }
  $("#caption").textContent = order[slide].name;
  const f = floaters.getContext("2d"), w = floaters.clientWidth, h = floaters.clientHeight;
  f.clearRect(0, 0, w, h);
  for (const b of bits) {
    const time = still ? 0 : now / 1000;
    const y = ((b.y - time * 14 * b.depth) % (h + 200) + h + 200) % (h + 200) - 100;
    f.save();
    f.translate(b.x + Math.sin(time * 0.5 + b.a) * 24 + pointer[0] * 30 * b.depth, y + pointer[1] * 22 * b.depth);
    f.rotate(b.a + time * b.va);
    f.globalAlpha = 0.35 + b.depth * 0.6;
    f.shadowColor = "rgba(0,0,0,.55)"; f.shadowBlur = 18; f.shadowOffsetY = 12;
    f.drawImage(b.sprite, (-b.sprite.width / 2) * b.depth, (-b.sprite.height / 2) * b.depth, b.sprite.width * b.depth, b.sprite.height * b.depth);
    f.restore();
  }
}

/* ---------- galería y modos ---------- */
const live = new Set();
const touch = matchMedia("(hover: none)").matches;
const centerWatch = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting && !still ? e.target.play() : e.target.stop();
}, { rootMargin: "-38% 0px -38% 0px" });
/** Anima al pasar el cursor o, en pantallas táctiles, cuando queda al centro. */
function animateOn(el) {
  if (still) return;
  if (touch) return centerWatch.observe(el);
  el.addEventListener("pointerenter", el.play); el.addEventListener("pointerleave", el.stop);
  el.addEventListener("focus", el.play); el.addEventListener("blur", el.stop);
}

document.querySelectorAll(".mode").forEach((el) => {
  const canvas = el.querySelector("canvas");
  canvas.width = 640; canvas.height = 400;
  canvas.item = sceneById(canvas.dataset.scene);
  paint(canvas, canvas.item, 0);
  el.play = () => live.add(canvas);
  el.stop = () => live.delete(canvas);
  animateOn(el);
});

function media(item) {
  const box = document.createElement("div");
  box.className = "media";
  const still = new Image();
  still.alt = ""; still.loading = "lazy"; still.decoding = "async";
  still.width = 640; still.height = 400;
  still.src = thumbOf(item.id);
  box.append(still);
  return box;
}

function card(item) {
  const el = document.createElement("button");
  el.className = "card";
  const art = media(item);
  const label = document.createElement("span");
  const small = document.createElement("small");
  small.textContent = item.tag;
  label.append(document.createTextNode(item.name), small);
  el.append(art, label);
  el.onclick = () => open(null, item.id);
  if (item.draw) {
    let canvas;
    el.play = () => {
      if (canvas) return;
      canvas = document.createElement("canvas");
      canvas.width = 640; canvas.height = 400;
      canvas.item = item;
      paint(canvas, item, 0);
      art.append(canvas);
      live.add(canvas);
    };
    el.stop = () => {
      if (!canvas) return;
      live.delete(canvas);
      canvas.remove();
      canvas = null;
    };
    animateOn(el);
  }
  return el;
}

const PAGE = 24;
let tag = "Todas", shown = PAGE;
function gallery() {
  const counts = new Map([["Todas", items.length]]);
  for (const i of items) counts.set(i.tag, (counts.get(i.tag) || 0) + 1);
  $("#tags").replaceChildren(...[...counts].map(([name, count]) => {
    const b = document.createElement("button");
    b.className = "btn"; b.setAttribute("aria-pressed", name === tag);
    b.append(name, Object.assign(document.createElement("small"), { textContent: count }));
    b.onclick = () => { tag = name; shown = PAGE; gallery(); };
    return b;
  }));
  const list = tag === "Todas" ? mixed(items) : items.filter((i) => i.tag === tag);
  centerWatch.disconnect();
  live.clear();
  document.querySelectorAll(".mode").forEach(animateAgain);
  $("#gallery").replaceChildren(...list.slice(0, shown).map(card));
  const more = $("#more");
  more.hidden = list.length <= shown;
  more.textContent = `Ver más imágenes (${list.length - shown})`;
  more.onclick = () => {
    const from = shown;
    shown += PAGE;
    $("#gallery").append(...list.slice(from, shown).map(card));
    more.hidden = list.length <= shown;
    more.textContent = `Ver más imágenes (${list.length - shown})`;
  };
  const select = $("#r-img"), value = select.value;
  select.replaceChildren(...groupedOptions(items));
  if (value) select.value = value;
}
const animateAgain = (el) => touch && !still && centerWatch.observe(el);

/* ---------- preparar partida ---------- */
const dialog = $("#setup");
const choice = { img: null, mode: "solo", n: store.get("n", 24), spin: store.get("spin", true) };
const itemById = (id) => items.find((i) => i.id === id) || items[0];

function refresh() {
  for (const b of $("#s-mode").children) b.setAttribute("aria-pressed", b.dataset.v === choice.mode);
  for (const b of $("#s-n").children) b.setAttribute("aria-pressed", +b.dataset.v === choice.n);
  $("#s-spin").setAttribute("aria-pressed", choice.spin);
  $("#s-title").textContent = itemById(choice.img).name;
  $("#s-go").textContent = choice.mode === "solo" ? "Jugar" : "Crear sala e invitar";
  $("#s-error").hidden = true;
}
function open(mode, img) {
  if (mode) choice.mode = mode;
  choice.img = img || choice.img || order[slide].id;
  refresh();
  if (!dialog.open) dialog.showModal();
}
document.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => open(b.dataset.open, b.classList.contains("mode") ? b.querySelector("canvas").dataset.scene : order[slide].id)));
dialog.querySelector(".close").onclick = () => dialog.close();
dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
$("#s-mode").onclick = (e) => { if (e.target.dataset.v) { choice.mode = e.target.dataset.v; refresh(); } };
$("#s-n").onclick = (e) => { if (e.target.dataset.v) { choice.n = +e.target.dataset.v; store.set("n", choice.n); refresh(); } };
$("#s-spin").onclick = () => { choice.spin = !choice.spin; store.set("spin", choice.spin); refresh(); };
$("#s-other").onclick = () => open(null, items[(items.indexOf(itemById(choice.img)) + 1) % items.length].id);
$("#s-go").onclick = async () => {
  const data = { img: choice.img, n: choice.n, spin: choice.spin ? 1 : 0 };
  if (choice.mode === "solo") return location.assign("/jugar/?" + new URLSearchParams(data));
  const button = $("#s-go");
  button.disabled = true;
  try {
    const res = await fetch("/api/rooms", { method: "POST", body: JSON.stringify({ ...data, mode: choice.mode }) });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error);
    location.assign("/sala/" + out.code);
  } catch (error) {
    $("#s-error").textContent = error.message || "No se pudo crear la sala";
    $("#s-error").hidden = false;
    button.disabled = false;
  }
};
$("#join").onsubmit = (e) => {
  e.preventDefault();
  const code = $("#code").value.trim().toUpperCase();
  if (code.length === 5) location.assign("/sala/" + encodeURIComponent(code));
  else $("#code").focus();
};

/* ---------- ranking ---------- */
const clock = (ms) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}.${Math.floor(ms / 100) % 10}`;
async function ranking() {
  const q = new URLSearchParams({ img: $("#r-img").value, n: $("#r-n").value, spin: $("#r-spin").value });
  let top = [];
  try { top = (await (await fetch("/api/scores?" + q)).json()).top || []; } catch {}
  $("#r-list").replaceChildren(...(top.length ? top.map((row, i) => {
    const li = document.createElement("li");
    const b = document.createElement("b"); b.textContent = i + 1;
    const name = document.createElement("span"); name.textContent = row.name;
    const time = document.createTextNode(clock(row.ms));
    li.append(b, name, time);
    return li;
  }) : [Object.assign(document.createElement("li"), { className: "empty", textContent: "Todavía no hay tiempos. El primero puede ser el tuyo." })]));
}
for (const id of ["#r-img", "#r-n", "#r-spin"]) $(id).onchange = ranking;

/* ---------- rompecabezas del día y álbum ---------- */
async function today() {
  const d = await (await fetch("/api/daily")).json(), scene = sceneById(d.img);
  const { streak, done } = dailyState(d.day);
  const date = new Date(d.day + "T12:00:00Z").toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  $("#d-date").textContent = `Del día · ${date}`;
  $("#d-name").textContent = scene.name;
  $("#d-still").src = thumbOf(d.img);
  $("#d-info").textContent = done ? `Lo armaste en ${minutes(done.ms, true)}. Mañana hay otro.` : `${d.n} piezas ${d.spin ? "con" : "sin"} giro, el mismo para todos.${d.total ? ` Hoy ${d.total === 1 ? "lo terminó 1 persona" : `lo terminaron ${d.total} personas`}.` : ""}`;
  $("#d-play").textContent = done ? "Verlo otra vez" : "Jugar el de hoy";
  $("#d-flag").textContent = streak ? `🔥 ${streak} ${streak === 1 ? "día" : "días seguidos"}` : "";
  $("#d-share").hidden = !done;
  if (done) $("#d-share").href = whatsapp({ day: d.day, name: scene.name, n: d.n, ms: done.ms, who: store.get("name", "") });
  $("#d-top").replaceChildren(...(d.top.length ? d.top.slice(0, 3).map((row, i) => {
    const li = document.createElement("li"), b = document.createElement("b"), name = document.createElement("span");
    b.textContent = i + 1; name.textContent = row.name;
    li.append(b, name, minutes(row.ms, true));
    return li;
  }) : [Object.assign(document.createElement("li"), { className: "empty", textContent: "Nadie lo ha terminado aún. ¿Serás el primero?" })]));
  // Solo se anima mientras está a la vista.
  const live = livePreview($("#d-live"));
  if (!still) new IntersectionObserver(([e]) => live.show(e.isIntersecting && !dialog.open ? scene : null)).observe($("#d-live"));
  const end = Date.now() + d.nextIn;
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    if (!left) return location.reload();
    $("#d-next").textContent = [left / 3600000, (left / 60000) % 60, (left / 1000) % 60].map((v) => String(Math.floor(v)).padStart(2, "0")).join(":");
  };
  tick();
  setInterval(tick, 1000);
}
today().catch(() => {});
const mine = scenes.filter((s) => album()[s.id]).length;
if (mine) $("#a-count").textContent = `${mine} de ${scenes.length} imágenes`;
$("#a-bar").style.width = `${(mine / scenes.length) * 100}%`;

for (const b of document.querySelectorAll("[data-guide]")) b.onclick = (e) => { e.preventDefault(); openGuide(); };
installButton($("#install"), (text) => {
  const t = $("#tell");
  t.textContent = text;
  t.hidden = false;
  setTimeout(() => (t.hidden = true), 8000);
});

/* ---------- arranque ---------- */
const reveal = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.08 });
document.querySelectorAll(".reveal").forEach((el) => reveal.observe(el));
new IntersectionObserver(([e]) => (heroVisible = e.isIntersecting)).observe(hero);
addEventListener("pointermove", (e) => (pointer = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]));
let lastWidth = innerWidth;
addEventListener("resize", () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; sizeHero(); } });

sizeHero();
gallery();
ranking();
fetch("/api/images").then((r) => r.json()).then(({ images = [] }) => {
  if (!images.length) return;
  items = allItems(images);
  gallery();
}).catch(() => {});

let last = 0;
const started = performance.now();
(function loop(now) {
  requestAnimationFrame(loop);
  if (now - last < 32 || document.hidden) return;
  last = now;
  if (heroVisible && !dialog.open) drawHero(now);
  const t = (now - started) / 1000;
  for (const canvas of live) if (!dialog.open) paint(canvas, canvas.item, t);
  if (dialog.open) paint($("#preview"), itemById(choice.img), still ? 0 : t);
})(performance.now());
