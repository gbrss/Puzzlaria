// «Cómo se juega»: tarjetas cortas con una demostración animada en cada una.
import { piecePath } from "../game/board.js";
import { sceneById } from "../game/scenes.js";
import { drawSticker } from "../game/stickers.js";
import { still } from "./preview.js";

const make = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const VW = 640, VH = 380, COLS = 4, ROWS = 3, PW = 86, PH = 62;
const X0 = (VW - COLS * PW) / 2, Y0 = (VH - ROWS * PH) / 2;
const TAU = Math.PI * 2;
const ease = (p) => (p <= 0 ? 0 : p >= 1 ? 1 : p * p * (3 - 2 * p));
const mix = (a, b, p) => a + (b - a) * p;
const home = (i) => [X0 + (i % COLS + 0.5) * PW, Y0 + (Math.floor(i / COLS) + 0.5) * PH];

let pieces = null;
const patch = Object.assign(document.createElement("canvas"), { width: 240, height: 240 });
/** Doce piezas de muestra recortadas de «El faro». */
function cut() {
  if (pieces) return pieces;
  const art = Object.assign(document.createElement("canvas"), { width: 1600, height: 1000 });
  sceneById("faro").draw(art.getContext("2d"), 0);
  const sign = (i) => (i * 7 % 3 ? 1 : -1);
  pieces = Array.from({ length: COLS * ROWS }, (_, i) => {
    const c = i % COLS, r = Math.floor(i / COLS);
    const path = piecePath(PW, PH, r ? -sign(i - COLS + 5) : 0, c < COLS - 1 ? sign(i) : 0, r < ROWS - 1 ? sign(i + 5) : 0, c ? -sign(i - 1) : 0);
    const sprite = Object.assign(document.createElement("canvas"), { width: PW * 3.4, height: PH * 3.8 });
    const g = sprite.getContext("2d");
    g.translate(sprite.width / 2, sprite.height / 2);
    g.scale(2, 2);
    g.save(); g.clip(path);
    g.drawImage(art, -(c + 0.5) * PW, -(r + 0.5) * PH, COLS * PW, ROWS * PH);
    g.restore();
    g.lineWidth = 1.4; g.strokeStyle = "rgba(255,255,255,.55)"; g.stroke(path);
    return sprite;
  });
  return pieces;
}
function piece(g, i, x, y, rot = 0, lift = 0) {
  const s = cut()[i];
  g.save();
  g.translate(x, y - lift * 4);
  g.rotate(rot);
  g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 6 + lift * 14; g.shadowOffsetY = 3 + lift * 8;
  g.drawImage(s, -s.width / 4, -s.height / 4, s.width / 2, s.height / 2);
  g.restore();
}
const at = (g, i) => piece(g, i, ...home(i));
const frame = (g) => { g.strokeStyle = "rgba(242,184,75,.65)"; g.lineWidth = 2; g.fillStyle = "rgba(255,255,255,.05)"; g.fillRect(X0, Y0, COLS * PW, ROWS * PH); g.strokeRect(X0, Y0, COLS * PW, ROWS * PH); };
function finger(g, x, y, down) {
  if (down) { g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 20, 0, TAU); g.stroke(); }
  g.font = "44px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "top";
  g.save(); g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 8; g.fillText("👆", x + 3, y - (down ? 4 : -6)); g.restore();
}
function burst(g, x, y, p, color = "#ffe9a8") {
  if (p <= 0 || p >= 1) return;
  g.globalAlpha = 1 - p; g.fillStyle = color;
  for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU, d = 14 + p * 62; g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 4 * (1 - p) + 1, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
}
const LOOSE = [[70, 70], [70, 190], [80, 316], [570, 64], [574, 190], [560, 318], [226, 42], [338, 344], [450, 40], [214, 340], [336, 38], [452, 342]];
function bubbleText(g, x, y, text, color, mine) {
  g.font = "700 20px system-ui, sans-serif"; g.textAlign = "left"; g.textBaseline = "middle";
  const w = g.measureText(text).width + 32;
  const left = mine ? x - w : x;
  g.fillStyle = mine ? "rgba(242,184,75,.35)" : "rgba(246,241,231,.16)"; g.beginPath(); g.roundRect(left, y - 20, w, 40, 16); g.fill();
  g.fillStyle = color; g.beginPath(); g.arc(mine ? x + 16 : x - 16, y, 8, 0, TAU); g.fill();
  g.fillStyle = "#f6f1e7"; g.fillText(text, left + 16, y + 1);
}

const STEPS = [
  {
    title: "Arrastra y une",
    text: "Lleva cada pieza junto a su vecina. Cuando calzan, se pegan solas y se mueven juntas.",
    length: 3.6,
    draw(g, t) {
      const [x, y] = home(6), p = ease((t - 0.5) / 1.4);
      const px = mix(566, x, p), py = mix(310, y, p);
      for (const i of [5, 9, 10]) at(g, i);
      piece(g, 6, px, py, 0, t > 0.4 && t < 1.9 ? 1 : 0);
      burst(g, x, y, (t - 1.9) / 0.7);
      finger(g, mix(px, px + 60, ease((t - 2) / 0.6)), py + 8 + 60 * ease((t - 2) / 0.6), t > 0.3 && t < 1.9);
    },
  },
  {
    title: "Los bordes quedan fijos",
    text: "Una pieza de borde en su lugar se ancla al marco dorado, y todo lo que le unas también. Ya no se mueve ni gira.",
    length: 4.2,
    draw(g, t) {
      frame(g);
      const p = ease((t - 0.4) / 1.1), q = ease((t - 2.1) / 0.9);
      const a = home(0), b = home(1);
      piece(g, 0, mix(96, a[0], p), mix(320, a[1], p), 0, t > 0.3 && t < 1.5 ? 1 : 0);
      piece(g, 1, mix(560, b[0], q), mix(300, b[1], q), 0, t > 2 && t < 3 ? 1 : 0);
      burst(g, ...a, (t - 1.5) / 0.7, "#f2b84b");
      burst(g, ...b, (t - 3) / 0.7, "#f2b84b");
      if (t > 1.5) { g.globalAlpha = Math.min(1, (t - 1.5) * 3); g.font = "26px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🔒", X0 - 24, Y0 + 14); g.globalAlpha = 1; }
      if (t < 1.6) finger(g, mix(96, a[0], p), mix(320, a[1], p) + 8, t > 0.3 && t < 1.5);
      else finger(g, mix(560, b[0], q), mix(300, b[1], q) + 8, t > 2 && t < 3);
    },
  },
  {
    title: "Toca para girar",
    text: "Si la partida es con giro, un toque da un cuarto de vuelta. Con mouse también sirve el clic derecho o la tecla R.",
    length: 3.8,
    draw(g, t) {
      for (const i of [1, 4, 6, 9]) at(g, i);
      const [x, y] = home(5);
      const turn = ease((t - 0.7) / 0.3) + ease((t - 1.6) / 0.3), p = ease((t - 2.2) / 0.6);
      const px = mix(560, x, p), py = mix(196, y, p);
      piece(g, 5, px, py, (turn - 2) * Math.PI / 2, t > 2.1 && t < 2.8 ? 1 : 0);
      burst(g, x, y, (t - 2.8) / 0.7);
      finger(g, px, py + 8, (t > 0.6 && t < 0.95) || (t > 1.5 && t < 1.85) || (t > 2.1 && t < 2.8));
    },
  },
  {
    title: "Mueve y acerca la mesa",
    text: "Desliza un espacio vacío para moverte y usa dos dedos (o la rueda del mouse) para acercarte. «Centrar» vuelve a mostrar todo.",
    length: 4,
    draw(g, t) {
      const k = 1 + 0.75 * (ease((t - 0.5) / 1) - ease((t - 2.8) / 0.7));
      g.save();
      g.translate(VW / 2, VH / 2); g.scale(k, k); g.translate(-VW / 2, -VH / 2);
      frame(g);
      for (const i of [0, 1, 4, 5, 8]) at(g, i);
      for (const i of [2, 7, 10]) piece(g, i, ...LOOSE[i]);
      g.restore();
      const d = 34 + 60 * (k - 1);
      if (t > 0.3 && t < 1.7) for (const s of [-1, 1]) { g.fillStyle = "rgba(255,255,255,.35)"; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(VW / 2 + s * d, VH / 2 - s * d * 0.6, 17, 0, TAU); g.fill(); g.stroke(); }
    },
  },
  {
    title: "Pide ayuda",
    text: "«Vista» muestra la imagen completa. «Pista» une una pieza, una vez por minuto. «Reagrupar» ordena las sueltas alrededor cada 30 segundos.",
    length: 4,
    draw(g, t) {
      frame(g);
      const p = ease((t - 1) / 0.8), done = [0, 1, 4];
      for (const i of done) at(g, i);
      cut().forEach((_, i) => {
        if (done.includes(i)) return;
        const messy = [X0 + 60 + ((i * 97) % 250), Y0 + 40 + ((i * 61) % 120)];
        piece(g, i, mix(messy[0], LOOSE[i][0], p), mix(messy[1], LOOSE[i][1], p), 0, p > 0 && p < 1 ? 0.6 : 0);
      });
      g.fillStyle = t > 0.6 && t < 1.1 ? "#f2b84b" : "rgba(28,24,56,.95)"; g.beginPath(); g.roundRect(VW / 2 - 72, Y0 + ROWS * PH - 58, 144, 40, 20); g.fill();
      g.fillStyle = t > 0.6 && t < 1.1 ? "#241a05" : "#f6f1e7"; g.font = "700 18px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("▦ Reagrupar", VW / 2, Y0 + ROWS * PH - 37);
    },
  },
  {
    title: "Juega con amigos",
    text: "En una sala hay chat, stickers y 📳 zumbido para despertar a los distraídos. Toca un nombre para ver qué puedes hacer, y «Cambiar» para votar más o menos piezas.",
    length: 5,
    draw(g, t) {
      const show = (from, fn) => { const p = ease((t - from) / 0.3); if (p > 0) { g.save(); g.globalAlpha = p; g.translate(0, (1 - p) * 18); fn(); g.restore(); } };
      show(0.2, () => bubbleText(g, 74, 70, "¿Tienes la luna?", "#5ce1c4"));
      show(1.1, () => bubbleText(g, VW - 74, 138, "¡La acabo de poner!", "#f2b84b", true));
      show(2, () => { drawSticker(patch.getContext("2d"), "fiesta", t); g.drawImage(patch, 90, 172, 190, 190); });
      show(3, () => { g.save(); g.translate(VW - 170, 262); if (t < 4.2) g.rotate(Math.sin(t * 50) * 0.09); g.fillStyle = "rgba(255,190,80,.18)"; g.strokeStyle = "#f2b84b"; g.lineWidth = 3; g.beginPath(); g.roundRect(-110, -42, 220, 84, 24); g.fill(); g.stroke(); g.fillStyle = "#f2b84b"; g.font = "800 26px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⏰ ¡Despierta!", 0, 2); g.restore(); });
    },
  },
  {
    title: "Y al final, cobra vida",
    text: "Pon la última pieza y mira cómo se anima. Las que completes quedan en tu álbum para volver a verlas.",
    length: 9,
    draw(g, t) {
      g.save();
      g.beginPath(); g.roundRect(48, 20, VW - 96, VH - 40, 18); g.clip();
      g.translate(48, 20); g.scale((VW - 96) / 1600, (VW - 96) / 1600);
      sceneById("faro").draw(g, t);
      g.restore();
    },
  },
];

let root = null, step = 0, from = 0, raf = 0, last = 0, back = null, closed = null;
let canvas, title, text, dots, next, prev;

function loop(now) {
  raf = requestAnimationFrame(loop);
  if (now - last < 30 || document.hidden) return;
  last = now;
  const s = STEPS[step], g = canvas.getContext("2d");
  g.setTransform(canvas.width / VW, 0, 0, canvas.width / VW, 0, 0);
  g.clearRect(0, 0, VW, VH);
  s.draw(g, still ? s.length * 0.62 : ((now - from) / 1000) % s.length);
}
function go(i) {
  step = Math.max(0, Math.min(STEPS.length - 1, i));
  from = performance.now();
  title.textContent = STEPS[step].title;
  text.textContent = STEPS[step].text;
  [...dots.children].forEach((d, k) => d.setAttribute("aria-current", k === step));
  prev.style.visibility = step ? "" : "hidden";
  next.textContent = step === STEPS.length - 1 ? "¡A jugar!" : "Siguiente";
}
function build() {
  canvas = make("canvas", { width: VW * 1.5, height: VH * 1.5 });
  canvas.setAttribute("aria-hidden", "true");
  title = make("h2", { id: "g-title" });
  text = make("p");
  text.setAttribute("aria-live", "polite");
  dots = make("div", { className: "g-dots" }, ...STEPS.map((s, i) => {
    const d = make("button", { type: "button", onclick: () => go(i) });
    d.setAttribute("aria-label", s.title);
    return d;
  }));
  prev = make("button", { type: "button", className: "btn", textContent: "Atrás", onclick: () => go(step - 1) });
  next = make("button", { type: "button", className: "btn gold", id: "g-next", onclick: () => (step === STEPS.length - 1 ? closeGuide() : go(step + 1)) });
  const skip = make("button", { type: "button", className: "ico", id: "g-close", textContent: "✕", onclick: () => closeGuide() });
  skip.setAttribute("aria-label", "Cerrar la guía");
  root = make("section", { id: "guide", className: "overlay" }, make("div", { className: "sheet glass" }, skip, canvas, title, text, dots, make("div", { className: "g-row" }, prev, next)));
  root.dataset.keep = "";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-labelledby", "g-title");
  root.onclick = (e) => e.target === root && closeGuide();
  root.onkeydown = (e) => {
    if (e.key === "Escape") closeGuide();
    else if (e.key === "ArrowRight") go(step + 1);
    else if (e.key === "ArrowLeft") go(step - 1);
    else return;
    e.stopPropagation();
  };
  document.body.append(root);
}

const SEEN = "puzzlaria:guide";
export const guideSeen = () => { try { return localStorage.getItem(SEEN) === "1"; } catch { return true; } };
export function openGuide(onClose) {
  if (root && !root.hidden) return;
  if (!root) build();
  back = document.activeElement;
  closed = onClose || null;
  root.hidden = false;
  go(0);
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(loop);
  next.focus({ preventScroll: true });
}
export function closeGuide() {
  if (!root || root.hidden) return;
  root.hidden = true;
  cancelAnimationFrame(raf);
  try { localStorage.setItem(SEEN, "1"); } catch {}
  back?.focus?.({ preventScroll: true });
  closed?.();
}
