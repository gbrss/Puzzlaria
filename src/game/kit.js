// Pinceles compartidos por las ilustraciones. Todo se dibuja en un lienzo de 1600×1000.
// Las capas quietas se guardan en caché con layer(); lo que se mueve se dibuja encima.
import { W, H, rng } from "../../shared/rules.js";

export { W, H, rng };
export const TAU = Math.PI * 2;
export const { sin, cos, abs, floor, min, max, PI } = Math;

/* ---------- formas ---------- */
export const el = (g, x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, abs(rx), abs(ry), rot, 0, TAU); g.fill(); };
export const disc = (g, x, y, r, c) => el(g, x, y, r, r, c);
export const poly = (g, c, p) => { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
export const line = (g, c, w, p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
export const curve = (g, c, w, x0, y0, cx, cy, x1, y1) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
export const rr = (g, x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
export const box = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const paths = new Map();
/** Silueta a partir de un trazado SVG. */
export const sp = (g, d, fill, stroke, lw = 4) => {
  let p = paths.get(d);
  if (!p) paths.set(d, (p = new Path2D(d)));
  if (fill) { g.fillStyle = fill; g.fill(p); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineCap = g.lineJoin = "round"; g.stroke(p); }
  return p;
};
/** Dibuja en coordenadas propias: posición, escala, giro y espejo. */
export const at = (g, x, y, s, fn, rot = 0, flip = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * flip, s); fn(g); g.restore(); };

/* ---------- color y luz ---------- */
const stops = (G, list) => { list.forEach((c, i) => G.addColorStop(i / (list.length - 1), c)); return G; };
export const lg = (g, x0, y0, x1, y1, ...list) => stops(g.createLinearGradient(x0, y0, x1, y1), list);
export const rg = (g, x, y, r0, r1, ...list) => stops(g.createRadialGradient(x, y, r0, x, y, r1), list);
export const sky = (g, list, y0 = 0, y1 = H) => box(g, 0, y0, W, y1 - y0, lg(g, 0, y0, 0, y1, ...list));
/** Volumen: elipse con luz arriba a la izquierda. */
export const ball = (g, x, y, rx, ry, light, base, dark = base, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, ry / rx);
  const G = g.createRadialGradient(-rx * 0.35, -rx * 0.4, rx * 0.05, 0, 0, rx * 1.05);
  G.addColorStop(0, light); G.addColorStop(0.55, base); G.addColorStop(1, dark);
  disc(g, 0, 0, rx, G); g.restore();
};
const canvas = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const halos = new Map();
/** Halo suave; color en formato #rrggbb. */
export const glow = (g, x, y, r, color, alpha = 1) => {
  let s = halos.get(color);
  if (!s) {
    s = canvas(128, 128);
    const c = s.getContext("2d");
    c.fillStyle = rg(c, 64, 64, 0, 64, color + "ff", color + "66", color + "00");
    c.fillRect(0, 0, 128, 128);
    halos.set(color, s);
  }
  const before = g.globalAlpha;
  g.globalAlpha = before * max(0, min(1, alpha));
  g.drawImage(s, x - r, y - r, r * 2, r * 2);
  g.globalAlpha = before;
};
export const alpha = (g, a, fn) => { const before = g.globalAlpha; g.globalAlpha = before * max(0, min(1, a)); fn(); g.globalAlpha = before; };

const layers = new Map();
/** Capa que no cambia: se dibuja una sola vez. */
export const layer = (g, id, fn) => {
  let c = layers.get(id);
  if (c) layers.delete(id);
  else { c = canvas(W, H); fn(c.getContext("2d")); }
  layers.set(id, c);
  if (layers.size > 6) layers.delete(layers.keys().next().value);
  g.drawImage(c, 0, 0);
};

const sprites = new Map();
/** Dibujo pequeño que se repite mucho: se pinta una vez al doble de tamaño y luego se copia. */
export const sprite = (id, w, h, fn) => {
  let c = sprites.get(id);
  if (!c) { c = canvas(w * 2, h * 2); const g = c.getContext("2d"); g.scale(2, 2); fn(g); sprites.set(id, c); }
  return c;
};

/* ---------- repartos y partículas ---------- */
export const scatter = (seed, n, x, y, w, h, fn) => { const R = rng(seed); for (let i = 0; i < n; i++) fn(x + R() * w, y + R() * h, R, i); };
const wrap = (v, m) => ((v % m) + m) % m;
export const loop = wrap;
/** Partículas que caen (speed > 0) o suben (speed < 0), meciéndose. */
export const fall = (g, t, seed, n, speed, sway, fn, x0 = 0, y0 = -40, w = W, h = H + 80) =>
  scatter(seed, n, 0, 0, w, h, (x, y, R, i) => {
    const k = 0.6 + R() * 0.8;
    fn(x0 + wrap(x + sin(t * k + i) * sway, w), y0 + wrap(y + t * speed * k, h), i, R, k);
  });

export const sparkle = (g, x, y, r, c) => poly(g, c, [x, y - r, x + r * 0.22, y - r * 0.22, x + r, y, x + r * 0.22, y + r * 0.22, x, y + r, x - r * 0.22, y + r * 0.22, x - r, y, x - r * 0.22, y - r * 0.22]);
export const sparkles = (g, t, seed, n, x, y, w, h, c = "#fff8d6", size = 14) =>
  scatter(seed, n, x, y, w, h, (px, py, R, i) => {
    const a = max(0, sin(t * (1.2 + R() * 2) + i * 2.1));
    if (a > 0.05) alpha(g, a, () => sparkle(g, px, py, size * (0.5 + R() * 0.7) * (0.4 + a * 0.6), c));
  });
export const stars = (g, t, seed, n, x = 0, y = 0, w = W, h = H) =>
  scatter(seed, n, x, y, w, h, (px, py, R, i) => {
    const r = R() * R() * 3 + 0.7, c = ["#ffffff", "#cfe0ff", "#fff0c4", "#ffd9e8"][i % 4];
    alpha(g, 0.65 + 0.35 * sin(t * 2.2 + i), () => (i % 23 ? disc(g, px, py, r, c) : sparkle(g, px, py, r * 5, c)));
  });

export const bubble = (g, x, y, r) => {
  disc(g, x, y, r, "rgba(190,240,255,.16)");
  g.strokeStyle = "rgba(225,250,255,.75)"; g.lineWidth = max(1.2, r * 0.13); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke();
  disc(g, x - r * 0.35, y - r * 0.38, r * 0.2, "rgba(255,255,255,.95)");
};
export const bubbles = (g, t, seed, n, x = 0, w = W, size = 16) => fall(g, t, seed, n, -60, 14, (px, py, i, R) => bubble(g, px, py, 4 + R() * R() * size), x, 0, w, H);
export const snow = (g, t, seed, n, size = 6) => fall(g, t, seed, n, 46, 26, (x, y, i, R) => alpha(g, 0.6 + R() * 0.4, () => disc(g, x, y, 1.5 + R() * R() * size, "#fff")));
export const confetti = (g, t, seed, n, colors, speed = 70) =>
  fall(g, t, seed, n, speed, 30, (x, y, i, R) => at(g, x, y, 1, () => box(g, -7, -4, 14, 8 * abs(cos(t * 3 + i)) + 1, colors[i % colors.length]), i + t * 2));
export const petals = (g, t, seed, n, colors, speed = 45) =>
  fall(g, t, seed, n, speed, 60, (x, y, i, R) => el(g, x, y, 5 + R() * 7, 3 + abs(sin(t * 2 + i)) * 4, colors[i % colors.length], i + t));
export const smoke = (g, t, x, y, c = "#e9e6f2", size = 16, rise = 170, drift = 70, n = 7) => {
  for (let i = 0; i < n; i++) {
    const p = (t * 0.22 + i / n) % 1;
    alpha(g, 0.75 * (1 - p), () => disc(g, x + p * drift + sin(p * 9 + i) * 8, y - p * rise, size * (0.6 + p * 1.6), c));
  }
};
export const fireworks = (g, t, seed, n, x, y, w, h, colors) =>
  scatter(seed, n, x, y, w, h, (cx, cy, R, i) => {
    const p = (t * 0.45 + R()) % 1, size = 60 + R() * 70, c = colors[i % colors.length], reach = size * (1 - (1 - p) ** 2.4);
    glow(g, cx, cy, size * 1.2, c, 0.35 * (1 - p));
    alpha(g, 1 - p * p, () => {
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * TAU + i, droop = p * p * 34;
        line(g, c, 4, [cx + cos(a) * reach * 0.62, cy + sin(a) * reach * 0.62 + droop * 0.5, cx + cos(a) * reach, cy + sin(a) * reach + droop]);
        disc(g, cx + cos(a + 0.17) * reach * 0.55, cy + sin(a + 0.17) * reach * 0.55 + droop * 0.4, 3, "#fff");
      }
    });
  });

/* ---------- paisaje ---------- */
export const cloud = (g, x, y, s, c = "#ffffff", shade) => {
  const puff = (color, dy) => {
    g.fillStyle = color; g.beginPath();
    for (const [a, b, r] of [[0, 4, 34], [40, -14, 46], [88, -2, 36], [122, 10, 24], [44, 14, 38], [-32, 14, 22]]) { g.moveTo(x + (a + r) * s, y + (b + dy) * s); g.arc(x + a * s, y + (b + dy) * s, r * s, 0, TAU); }
    g.fill();
  };
  if (shade) puff(shade, 9);
  puff(c, 0);
};
export const clouds = (g, t, seed, n, y, h, c = "#ffffff", shade, speed = 12) =>
  scatter(seed, n, 0, y, W + 400, h, (x, py, R) => cloud(g, wrap(x + t * speed * (0.5 + R()), W + 400) - 220, py, 0.5 + R() * 0.9, c, shade));
/** Lomas onduladas hasta el borde inferior. */
export const hills = (g, y, amp, fill, seed, step = 220) => {
  const R = rng(seed);
  g.fillStyle = fill; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y - R() * amp);
  let py = y - R() * amp;
  g.lineTo(0, py);
  for (let x = 0; x < W; x += step) {
    const ny = y - R() * amp;
    g.bezierCurveTo(x + step / 2, py, x + step / 2, ny, x + step, ny);
    py = ny;
  }
  g.lineTo(W + step, H); g.closePath(); g.fill();
};
export const peaks = (g, y, list, body, side, cap) => {
  for (const [x, top, w] of list) {
    poly(g, body, [x - w, y, x, top, x + w, y]);
    poly(g, side, [x, top, x + w, y, x + w * 0.2, y]);
    if (cap) { const d = y - top; poly(g, cap, [x, top, x + w * 0.27, top + d * 0.27, x + w * 0.1, top + d * 0.21, x, top + d * 0.33, x - w * 0.11, top + d * 0.2, x - w * 0.27, top + d * 0.27]); }
  }
};
export const flower = (g, x, y, r, c, heart = "#ffd84a", n = 5, rot = 0) => {
  for (let k = 0; k < n; k++) el(g, x + cos((k * TAU) / n + rot) * r, y + sin((k * TAU) / n + rot) * r, r * 0.85, r * 0.62, c, (k * TAU) / n + rot);
  disc(g, x, y, r * 0.6, heart);
};
export const tuft = (g, x, y, h, c, lean = 0) => { for (let k = -2; k <= 2; k++) curve(g, c, max(2, h * 0.08), x + k * h * 0.1, y, x + k * h * 0.2, y - h * 0.7, x + k * h * 0.34 + lean, y - h * (1 - abs(k) * 0.14)); };
export const meadow = (g, t, seed, n, y0, y1, colors, flowers = []) =>
  scatter(seed, n, 0, y0, W, y1 - y0, (x, y, R, i) => {
    const s = 0.5 + (y - y0) / (y1 - y0 + 1), lean = sin(t * 1.6 + x * 0.02) * 5;
    tuft(g, x, y, (16 + R() * 22) * s, colors[i % colors.length], lean);
    if (flowers.length && i % 4 === 0) flower(g, x + lean, y - 30 * s, 7 * s, flowers[floor(R() * flowers.length)]);
  });
export const pebbles = (g, seed, n, x, y, w, h, colors, size = 12) =>
  scatter(seed, n, x, y, w, h, (px, py, R, i) => el(g, px, py, 3 + R() * size, 2 + R() * size * 0.55, colors[i % colors.length], R() - 0.5));
/** Agua con destellos que se mecen. */
export const water = (g, t, y0, y1, list, glints, seed = 9, n = 200) => {
  sky(g, list, y0, y1);
  scatter(seed, n, 0, y0 + 8, W, y1 - y0 - 12, (x, y, R, i) => {
    const s = 0.35 + ((y - y0) / (y1 - y0)) * 0.9, px = wrap(x + sin(t * 1.1 + i) * 18, W);
    alpha(g, 0.3 + R() * 0.5, () => line(g, glints[i % glints.length], 4 * s, [px, y, px + (14 + R() * 46) * s, y]));
  });
};

export const pine = (g, x, y, h, c = "#1f5a4c", t = 0, snowy) => {
  const s = sin(t * 1.3 + x) * h * 0.012;
  box(g, x - h * 0.04, y - h * 0.14, h * 0.08, h * 0.16, "#5c3b2c");
  for (let k = 0; k < 4; k++) {
    const top = y - h + k * h * 0.19, wide = h * (0.14 + k * 0.065), base = top + h * 0.34;
    poly(g, c, [x + s, top, x + wide, base, x + wide * 0.4, base - h * 0.04, x, base + h * 0.02, x - wide * 0.4, base - h * 0.04, x - wide, base]);
    poly(g, "rgba(0,0,0,.18)", [x + s, top, x + wide, base, x + wide * 0.4, base - h * 0.04, x, base + h * 0.02]);
    if (snowy) poly(g, "#f4f7ff", [x + s, top, x + wide * 0.45, top + h * 0.16, x + wide * 0.16, top + h * 0.13, x, top + h * 0.19, x - wide * 0.18, top + h * 0.12, x - wide * 0.45, top + h * 0.16]);
  }
};
export const tree = (g, x, y, s, colors, t = 0, seed = 1, trunk = "#6b4430") => {
  const sway = sin(t * 1.1 + seed) * 5 * s;
  poly(g, trunk, [x - 20 * s, y, x - 10 * s, y - 130 * s, x + 10 * s, y - 130 * s, x + 20 * s, y]);
  line(g, trunk, 10 * s, [x, y - 90 * s, x - 48 * s, y - 160 * s]); line(g, trunk, 9 * s, [x, y - 100 * s, x + 46 * s, y - 168 * s]);
  scatter(seed, 34, -100, -90, 200, 160, (a, b, R, i) => {
    if ((a / 105) ** 2 + (b / 90) ** 2 > 1) return;
    disc(g, x + a * s + sway * (1 - b / 120), y - 210 * s + b * s, (26 + R() * 24) * s, colors[min(colors.length - 1, floor(((b + 90) / 160) * colors.length + R() * 0.8))]);
  });
};
export const palm = (g, x, y, s, t = 0, lean = 30) => {
  curve(g, "#8a5a3a", 26 * s, x, y, x + lean * 0.2 * s, y - 130 * s, x + lean * s, y - 240 * s);
  for (let k = 1; k < 9; k++) line(g, "#6e452c", 4 * s, [x + lean * s * (k / 9) ** 2 - 12 * s, y - k * 26 * s, x + lean * s * (k / 9) ** 2 + 12 * s, y - k * 26 * s - 6 * s]);
  const cx = x + lean * s, cy = y - 240 * s, sway = sin(t * 1.4 + x) * 0.06;
  for (const [a, c] of [[-2.9, "#1f7a4d"], [-0.25, "#1f7a4d"], [-2.3, "#2b9a5c"], [-0.85, "#2b9a5c"], [-1.6, "#3fb56b"]]) {
    const ex = cx + cos(a + sway) * 150 * s, ey = cy + sin(a + sway) * 90 * s + 50 * s;
    g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy);
    g.quadraticCurveTo((cx + ex) / 2, cy - 90 * s, ex, ey); g.quadraticCurveTo((cx + ex) / 2, cy - 30 * s, cx, cy); g.fill();
  }
  disc(g, cx - 12 * s, cy + 12 * s, 13 * s, "#8a5a3a"); disc(g, cx + 12 * s, cy + 14 * s, 13 * s, "#70462d");
};
export const mushroom = (g, x, y, s, cap = "#e5484d", dot = "#fff6ea") => {
  rr(g, x - 20 * s, y - 62 * s, 40 * s, 66 * s, 18 * s, "#f3e3c8");
  g.fillStyle = lg(g, x, y - 120 * s, x, y - 52 * s, cap, "#8f2540");
  g.beginPath(); g.ellipse(x, y - 58 * s, 70 * s, 62 * s, 0, PI, TAU); g.fill();
  el(g, x, y - 58 * s, 70 * s, 11 * s, "#f7d9c4");
  for (const [a, b, r] of [[-34, -86, 11], [8, -104, 13], [38, -80, 9], [-6, -74, 7]]) el(g, x + a * s, y + b * s, r * s, r * 0.7 * s, dot);
};

/* ---------- seres ---------- */
/** Ojo con brillo que parpadea cuando la imagen cobra vida. */
export const eye = (g, x, y, r, t = 0, phase = 0, iris = "#2a1a2e") => {
  if (t > 0 && (t + phase) % 3.7 > 3.55) return curve(g, iris, r * 0.35, x - r, y, x, y + r * 0.7, x + r, y);
  disc(g, x, y, r, iris);
  disc(g, x - r * 0.3, y - r * 0.35, r * 0.34, "#fff");
  disc(g, x + r * 0.35, y + r * 0.3, r * 0.16, "rgba(255,255,255,.8)");
};
export const cheeks = (g, x, y, d, r, c = "rgba(255,110,130,.45)") => { el(g, x - d, y, r, r * 0.62, c); el(g, x + d, y, r, r * 0.62, c); };
export const smile = (g, x, y, w, c = "#2a1a2e", lw = 4) => curve(g, c, lw, x - w, y, x, y + w * 0.9, x + w, y);
export const fish = (g, x, y, s, body, stripe, t = 0, dir = 1, phase = 0) =>
  at(g, x, y, s, () => {
    const tail = sin(t * 8 + phase) * 10;
    poly(g, stripe, [-42, 0, -82, -30 + tail, -70, tail * 0.5, -82, 30 + tail]);
    poly(g, stripe, [-12, -26, 14, -48, 22, -24]);
    ball(g, 0, 0, 54, 32, "#ffffff", body, body);
    g.save(); g.beginPath(); g.ellipse(0, 0, 54, 32, 0, 0, TAU); g.clip();
    for (const sx of [-24, 2]) curve(g, stripe, 9, sx, -34, sx + 13, 0, sx, 34);
    g.restore();
    el(g, -4, 9, 17, 8, stripe, 0.5 + sin(t * 6 + phase) * 0.3);
    disc(g, 30, -7, 10, "#fff"); eye(g, 32, -7, 6.5, t, phase);
    curve(g, "rgba(40,20,40,.6)", 3, 42, 9, 48, 13, 53, 5);
  }, sin(t * 2 + phase) * 0.05, dir);
export const bird = (g, x, y, s, t, c = "#3a2c4a", phase = 0) => {
  const f = sin(t * 6 + phase);
  g.strokeStyle = c; g.lineWidth = 4.5 * s; g.lineCap = "round"; g.beginPath();
  g.moveTo(x - 22 * s, y - f * 11 * s); g.quadraticCurveTo(x - 10 * s, y - 9 * s, x, y); g.quadraticCurveTo(x + 10 * s, y - 9 * s, x + 22 * s, y - f * 11 * s); g.stroke();
};
export const flock = (g, t, seed, n, y, h, c, speed = 45) => scatter(seed, n, 0, y, W + 200, h, (x, py, R, i) => bird(g, wrap(x + t * speed, W + 200) - 100, py + sin(t + i) * 10, 0.7 + R() * 0.6, t, c, i));
export const butterfly = (g, x, y, s, c, t, i = 0) => {
  const px = x + sin(t * 0.9 + i * 2) * 60, py = y + cos(t * 1.3 + i) * 36, f = 0.4 + 0.6 * abs(cos(t * 9 + i));
  for (const d of [-1, 1]) at(g, px, py, s, () => { el(g, 17, -9, 18, 15, c, -0.5); el(g, 13, 13, 12, 11, c, 0.5); disc(g, 20, -11, 5, "#fff"); disc(g, 13, 14, 3.5, "#2a1a2e"); }, 0, d * f);
  line(g, "#2a1a2e", 5 * s, [px, py - 14 * s, px, py + 18 * s]);
  curve(g, "#2a1a2e", 2 * s, px, py - 14 * s, px - 4 * s, py - 28 * s, px - 12 * s, py - 30 * s);
  curve(g, "#2a1a2e", 2 * s, px, py - 14 * s, px + 4 * s, py - 28 * s, px + 12 * s, py - 30 * s);
};

/* ---------- construcciones ---------- */
export const windows = (g, x, y, cols, rows, w, h, gx, gy, t = 0, seed = 1, on = "#ffe28a", off = "#2b335c") => {
  const R = rng(seed);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const k = R();
    box(g, x + c * (w + gx), y + r * (h + gy), w, h, k + 0.14 * sin(t * 0.6 + k * 40) < 0.52 ? on : off);
  }
};
