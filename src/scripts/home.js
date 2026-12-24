import { scenes, sceneById } from "../game/scenes.js";
import { piecePath } from "../game/board.js";

const $ = (s) => document.querySelector(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const store = {
  get(k, fallback) { try { return JSON.parse(localStorage.getItem("puzzlaria:" + k)) ?? fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem("puzzlaria:" + k, JSON.stringify(v)); } catch {} },
};

let items = [...scenes];

/* ---------- dibujo ---------- */
function paint(canvas, item, t) {
  const g = canvas.getContext("2d");
  const k = Math.max(canvas.width / 1600, canvas.height / 1000);
  g.setTransform(k, 0, 0, k, (canvas.width - 1600 * k) / 2, (canvas.height - 1000 * k) / 2);
  if (item.draw) item.draw(g, t);
  else if (item.img?.complete && item.img.naturalWidth) g.drawImage(item.img, 0, 0, 1600, 1000);
}

/* ---------- portada ---------- */
const hero = $("#hero"), floaters = $("#floaters");
const order = ["globos", "cordillera", "arrecife", "faro", "lupinos", "cosmos", "fiesta", "desierto"].map(sceneById);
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
  const art = document.createElement("canvas");
  art.width = 640; art.height = 400;
  const count = w < 700 ? 6 : 13;
  bits = Array.from({ length: count }, (_, i) => {
    const size = (w < 700 ? 40 : 56) + Math.random() * 46;
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = Math.ceil(size * 2);
    const g = sprite.getContext("2d");
    const flip = () => (Math.random() < 0.5 ? -1 : 1);
    const path = piecePath(size, size, flip(), flip(), flip(), flip());
    paint(art, scenes[(i * 5 + 1) % scenes.length], 0);
    g.translate(size, size);
    g.save(); g.clip(path);
    g.drawImage(art, -80 - Math.random() * 380, -60 - Math.random() * 160);
    g.restore();
    g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 2; g.stroke(path);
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
function thumb(canvas, item) {
  canvas.width = 480; canvas.height = 300;
  paint(canvas, item, 0);
  canvas.item = item;
}
const touch = matchMedia("(hover: none)").matches;
const centerWatch = new IntersectionObserver((entries) => {
  for (const e of entries) e.isIntersecting && !still ? live.add(e.target) : live.delete(e.target);
}, { rootMargin: "-38% 0px -38% 0px" });
function animateOn(el) {
  const canvas = el.querySelector("canvas");
  if (!canvas) return;
  if (touch) return centerWatch.observe(canvas);
  const on = () => !still && live.add(canvas), off = () => live.delete(canvas);
  el.addEventListener("pointerenter", on); el.addEventListener("pointerleave", off);
  el.addEventListener("focus", on); el.addEventListener("blur", off);
}

document.querySelectorAll(".mode").forEach((el) => {
  const canvas = el.querySelector("canvas");
  thumb(canvas, sceneById(canvas.dataset.scene));
  animateOn(el);
});

let tag = "Todas";
function gallery() {
  const tags = ["Todas", ...new Set(items.map((i) => i.tag))];
  $("#tags").replaceChildren(...tags.map((name) => {
    const b = document.createElement("button");
    b.className = "btn"; b.textContent = name; b.setAttribute("aria-pressed", name === tag);
    b.onclick = () => { tag = name; gallery(); };
    return b;
  }));
  live.clear();
  $("#gallery").replaceChildren(...items.filter((i) => tag === "Todas" || i.tag === tag).map((item) => {
    const card = document.createElement("button");
    card.className = "card";
    let media;
    if (item.draw) { media = document.createElement("canvas"); thumb(media, item); }
    else { media = new Image(); media.src = `/img/${item.id}-thumb`; media.alt = ""; media.loading = "lazy"; }
    const label = document.createElement("span");
    const name = document.createTextNode(item.name);
    const small = document.createElement("small");
    small.textContent = item.tag;
    label.append(name, small);
    card.append(media, label);
    card.onclick = () => open(null, item.id);
    if (item.draw) animateOn(card);
    return card;
  }));
  const select = $("#r-img"), value = select.value;
  select.replaceChildren(...items.map((i) => new Option(i.name, i.id)));
  if (value) select.value = value;
}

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
  const item = itemById(choice.img);
  if (!item.draw && !item.img) { item.img = new Image(); item.img.src = `/img/${item.id}`; }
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
  items = [...images.map((i) => ({ id: i.id, name: i.title, tag: i.tag })), ...scenes];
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
