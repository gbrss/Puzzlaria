import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max } = K;

const rayos = (g, t, a = 0.16) => { for (let i = 0; i < 7; i++) { const x = 80 + i * 240 + sin(t * 0.5 + i) * 60; K.alpha(g, a * (0.6 + 0.4 * sin(t * 0.8 + i * 2)), () => K.poly(g, "#dffaff", [x, -20, x + 90, -20, x + 290, H, x + 60, H])); } };
const alga = (g, x, y, h, c, t, w = 20) => {
  const n = 9;
  for (let k = 0; k < n; k++) {
    const sx = (j) => x + sin(t * 1.4 + x * 0.01 + j * 0.7) * j * 5;
    K.line(g, c, max(5, w * (1 - k / n)), [sx(k), y - (h * k) / n, sx(k + 1), y - (h * (k + 1)) / n]);
    if (k % 2) K.el(g, sx(k) + (k % 4 === 1 ? 20 : -20), y - (h * k) / n, 24, 9, c, k % 4 === 1 ? -0.6 : 0.6);
  }
};
const coral = (g, x, y, h, c, seed, t = 0) => {
  const R = K.rng(seed);
  const rama = (px, py, ang, len, w, d) => {
    const nx = px + cos(ang) * len + sin(t * 1.2 + py * 0.02) * 2.5, ny = py + sin(ang) * len;
    K.line(g, c, w, [px, py, nx, ny]);
    if (d > 0) { rama(nx, ny, ang - 0.35 - R() * 0.3, len * 0.76, w * 0.7, d - 1); rama(nx, ny, ang + 0.35 + R() * 0.3, len * 0.76, w * 0.7, d - 1); } else K.disc(g, nx, ny, w * 0.8, c);
  };
  rama(x, y, -PI / 2, h * 0.36, h * 0.12, 3);
};
const tubos = (g, x, y, s, c, d) => { for (const [dx, h, w] of [[-44, 90, 34], [0, 140, 42], [46, 70, 30]]) { K.rr(g, x + (dx - w / 2) * s, y - h * s, w * s, h * s + 20, (w * s) / 2, c); K.el(g, x + dx * s, y - h * s + 6 * s, w * 0.36 * s, 8 * s, d); } };
const cerebro = (g, x, y, r, c, d) => { K.ball(g, x, y, r, r * 0.65, "#ffffff", c, d); for (let k = -2; k <= 2; k++) K.curve(g, d, 5, x - r * 0.8, y + k * r * 0.17, x + sin(k * 2) * r * 0.5, y + k * r * 0.17 - r * 0.22, x + r * 0.8, y + k * r * 0.17); };
const fondo = (g, t, y, arena = ["#e9c98a", "#c9a46a"], seed = 1) => {
  K.hills(g, y, 60, arena[0], seed); K.hills(g, y + 70, 36, arena[1], seed + 1);
  K.pebbles(g, seed + 2, 120, 0, y, W, H - y, ["#fff0c8", "#b98f58", "#d9b378"], 9);
  K.scatter(seed + 3, 14, 0, y + 20, W, H - y - 40, (px, py, R, i) => { if (i % 2) { g.fillStyle = "#ff8f6b"; K.at(g, px, py, 0.5 + R() * 0.5, () => K.poly(g, i % 4 === 1 ? "#ff8f6b" : "#ffb347", [0, -34, 9, -11, 33, -10, 15, 6, 21, 29, 0, 16, -21, 29, -15, 6, -33, -10, -9, -11]), R()); } else { K.el(g, px, py, 20, 14, "#ffd9c2"); for (let k = -2; k <= 2; k++) K.line(g, "#d99a86", 2.5, [px, py + 12, px + k * 8, py - 11]); } });
};
const arrecifeBase = (g, t, y, seed) => {
  for (let i = 0; i < 12; i++) alga(g, (i * 149 + 30) % W, y + 60 + (i % 3) * 30, 170 + (i % 4) * 55, ["#2f8f6a", "#3fae72", "#1f7560"][i % 3], t);
  K.scatter(seed, 22, 0, y + 50, W, H - y - 90, (px, py, R, i) => {
    const c = ["#ff6f91", "#ff9a3d", "#b96bff", "#ffd24a", "#ff5d5d", "#38c6d6"][i % 6];
    if (i % 3 === 0) coral(g, px, py, 110 + R() * 100, c, i + seed, t);
    else if (i % 3 === 1) tubos(g, px, py, 0.6 + R() * 0.5, c, "#5a2a5a");
    else cerebro(g, px, py, 36 + R() * 34, c, "#7a3a6a");
  });
};
const banco = (g, t, seed, n, y, h, c, v = 60, dir = 1, s = 0.35) =>
  K.scatter(seed, n, 0, y, 400, h, (x, py, R, i) => { const px = K.loop(x + t * v * dir + 500, W + 600) - 300; K.fish(g, px, py + sin(t * 2 + i) * 8, s * (0.7 + R() * 0.5), c, "#2a4a7a", t, dir, i); });

const ballena = (g, t) => {
  K.sky(g, ["#8fe4ee", "#2a9ac8", "#175a96", "#0c2a5a"]);
  rayos(g, t, 0.2);
  K.hills(g, 800, 190, "#14497a", 3); K.hills(g, 870, 130, "#103a64", 4);
  banco(g, t, 5, 26, 90, 260, "#ffd45c", 70);
  const b = sin(t * 0.9) * 22, cola = sin(t * 1.5) * 0.14;
  const azul = (x, y, s, ph) => K.at(g, x, y, s, () => {
    K.at(g, 360, -20, 1, () => { K.sp(g, "M0-45C80-40 130-20 170-30C200-110 280-140 330-130C300-90 290-50 250-10C300 10 330 60 345 110C290 120 215 85 180 25C130 40 60 50 0 55Z", "#3a78b8"); }, sin(t * 1.5 + ph) * 0.14);
    K.ball(g, 0, 0, 430, 200, "#8fd0f0", "#4a8ecb", "#2a5a96");
    K.sp(g, "M-425 30C-330 170-80 225 150 180C270 155 350 105 400 55C200 85-80 75-425 30Z", "#dff1fb");
    for (let k = 0; k < 6; k++) K.curve(g, "#a8cbe6", 6, -395 + k * 14, 55 + k * 22, -180, 100 + k * 24, 80 - k * 10, 88 + k * 16);
    K.disc(g, -270, -15, 34, "#e8f6ff"); K.eye(g, -266, -12, 24, t, ph);
    K.curve(g, "#1f466e", 9, -430, 15, -330, 75, -215, 45);
    K.cheeks(g, -270, 40, 40, 30);
    K.at(g, -60, 110, 1, () => K.sp(g, "M0-20C50 20 120 110 110 160C50 150-30 90-55 10Z", "#3a70ac"), sin(t * 1.2 + ph) * 0.25);
    K.scatter(7, 26, -300, -170, 600, 100, (px, py, R) => K.alpha(g, 0.35, () => K.disc(g, px, py, 4 + R() * 12, "#cfeaff")));
  });
  azul(760, 460 + b, 1.05, 0);
  azul(1270, 170 - b * 0.5, 0.32, 2);
  for (let i = 0; i < 12; i++) { const p = (t * 0.5 + i / 12) % 1; K.bubble(g, 510 + sin(p * 9 + i) * 36, 270 + b - p * 260, 6 + p * 16); }
  banco(g, t, 8, 18, 640, 180, "#ff8a5c", 55, -1);
  fondo(g, t, 880, ["#3f7f8a", "#2f6070"], 9);
  arrecifeBase(g, t, 850, 11);
  K.bubbles(g, t, 12, 46);
};

const tortuga = (g, t, x, y, s, ph) => K.at(g, x, y + sin(t * 1.1 + ph) * 22, s, () => {
  const rema = sin(t * 2 + ph) * 0.35, piel = ["#cdf29a", "#8ac95a", "#4f8f3f"];
  const aleta = (ax, ay, rot, len) => K.at(g, ax, ay, 1, () => { K.sp(g, "M0-30C90-55 190-20 240 55C170 75 60 50 0 30Z", "#7dbd52", "#4f8f3f", 5); for (const [a, b] of [[60, -10], [110, 5], [155, 25], [80, 25], [130, 42]]) K.el(g, a, b, 18, 12, "#4f8f3f"); }, rot, 1);
  aleta(150, 60, 0.7 - rema * 0.5, 1); aleta(-70, 70, 2.3 + rema, 1);
  K.ball(g, 265, -20, 98, 82, piel[0], piel[1], piel[2]);
  K.disc(g, 300, -50, 26, "#fff"); K.eye(g, 305, -48, 18, t, ph); K.smile(g, 320, 5, 26, "#2f5a28", 6); K.cheeks(g, 310, -2, 30, 18);
  K.ball(g, 0, -20, 225, 165, "#e8a95a", "#a8602c", "#5f3218");
  K.el(g, 0, 90, 215, 42, "#f1dca0");
  for (const [a, b, r] of [[0, -60, 62], [-120, -30, 46], [118, -34, 46], [-66, -135, 36], [66, -138, 36], [-70, 45, 38], [68, 44, 38], [-170, 30, 26], [170, 25, 26]]) { const hex = []; for (let k = 0; k < 6; k++) hex.push(a + cos((k * TAU) / 6) * r, b + sin((k * TAU) / 6) * r * 0.82); K.poly(g, "#c98a3c", hex); K.line(g, "#f4d08a", 6, [...hex, hex[0], hex[1]]); K.disc(g, a, b, r * 0.3, "#e8b060"); }
  aleta(120, 70, 1.1 + rema, 1);
});
const tortugas = (g, t) => {
  K.sky(g, ["#a8f0e8", "#3cc0c8", "#1c7a9a", "#14466e"]);
  rayos(g, t, 0.24);
  K.hills(g, 720, 170, "#1f6a80", 21);
  banco(g, t, 22, 22, 80, 240, "#ff7aa8", 50);
  banco(g, t, 23, 14, 560, 140, "#ffe14d", 66, -1);
  tortuga(g, t, 690, 420, 1.3, 0);
  tortuga(g, t, 1330, 230, 0.55, 2);
  tortuga(g, t, 270, 230, 0.36, 4);
  fondo(g, t, 800, ["#f0d59a", "#d9b274"], 24);
  arrecifeBase(g, t, 780, 26);
  K.bubbles(g, t, 27, 36);
};

const pulpo = (g, t) => {
  K.sky(g, ["#3fb6d8", "#2767a8", "#2a2a6e", "#1c1446"]);
  rayos(g, t, 0.14);
  K.hills(g, 640, 210, "#27407c", 31); K.hills(g, 730, 140, "#2a2c66", 32);
  banco(g, t, 33, 24, 80, 200, "#7ff0d0", 56);
  fondo(g, t, 820, ["#d9a878", "#a9785e"], 34);
  arrecifeBase(g, t, 760, 36);
  const b = sin(t * 1.3) * 10;
  for (let i = 0; i < 8; i++) {
    const d = i < 4 ? -1 : 1, k = i % 4;
    let px = 800 + d * (30 + k * 45), py = 560 + b;
    for (let j = 1; j <= 24; j++) {
      const p = j / 24, a = PI / 2 - d * (0.25 + k * 0.36 + p * p * (0.4 + k * 0.5)) + sin(t * 1.6 + i + p * 5) * 0.28 * p;
      const nx = px + cos(a) * 19, ny = py + sin(a) * 19;
      K.line(g, k % 2 ? "#c8407a" : "#e2528a", 66 * (1 - p * 0.86), [px, py, nx, ny]);
      if (j % 3 === 0) K.disc(g, nx, ny + 6, 13 * (1 - p * 0.75), "#ffc2d6");
      px = nx; py = ny;
    }
  }
  K.ball(g, 800, 400 + b, 230, 215, "#ffa8c4", "#ee5f93", "#a92c68");
  K.scatter(38, 22, 640, 210, 320, 150, (x, y, R) => K.alpha(g, 0.5, () => K.disc(g, x, y + b, 6 + R() * 18, "#ffc2d6")));
  for (const d of [-1, 1]) { K.ball(g, 800 + d * 86, 455 + b, 72, 82, "#ffffff", "#ffffff", "#dfe8ff"); K.eye(g, 800 + d * 76, 465 + b, 45, t, 1); K.curve(g, "#8a1f55", 10, 800 + d * 40, 352 + b, 800 + d * 90, 335 + b, 800 + d * 140, 358 + b); }
  K.smile(g, 800, 540 + b, 40, "#7a1a48", 9); K.cheeks(g, 800, 540 + b, 160, 34);
  for (const [dx, dy, r] of [[-20, 10, -0.3], [20, -5, 0.3]]) K.at(g, 800 + dx, 210 + b + dy, 1, () => K.el(g, 0, 0, 36, 20, "#ffd24a"), r);
  K.disc(g, 800, 205 + b, 16, "#ff9a3d");
  K.fish(g, 330 + sin(t) * 30, 500, 1.2, "#ff9a3d", "#fff3e0", t, 1, 1); K.fish(g, 1290 + sin(t * 0.8) * 40, 420, 1.45, "#ffd84a", "#2a4a9a", t, -1, 3);
  K.bubbles(g, t, 39, 50);
};

const medusa = (g, t, x, y, s, c, light, ph) => {
  const pulso = sin(t * 2.2 + ph), sube = y - sin(t * 2.2 + ph - 1) * 18 + sin(t * 0.4 + ph) * 26, rx = 100 * s * (1 - pulso * 0.1), ry = 82 * s * (1 + pulso * 0.08);
  K.glow(g, x, sube, 270 * s, c, 0.55);
  for (let i = -3; i <= 3; i++) {
    g.strokeStyle = i % 2 ? light : c; g.lineWidth = (i % 2 ? 9 : 5) * s; g.lineCap = "round"; g.beginPath(); g.moveTo(x + i * rx * 0.26, sube);
    for (let j = 1; j <= 8; j++) g.lineTo(x + i * rx * 0.26 + sin(t * 2.4 + ph + j * 0.9 + i) * 14 * s * (j / 4), sube + j * 30 * s);
    g.stroke();
  }
  K.alpha(g, 0.92, () => {
    g.fillStyle = K.rg(g, x, sube - ry * 0.55, 4, rx * 1.2, light, c);
    g.beginPath(); g.ellipse(x, sube, rx, ry, 0, PI, TAU);
    for (let k = 3; k >= -3; k--) g.quadraticCurveTo(x + (k + 0.0) * (rx / 3.5) , sube + 26 * s, x + (k - 0.5) * (rx / 3.5), sube);
    g.fill();
  });
  K.alpha(g, 0.6, () => K.el(g, x - rx * 0.35, sube - ry * 0.6, rx * 0.22, ry * 0.14, "#ffffff", -0.5));
  for (const d of [-1, 1]) K.eye(g, x + d * rx * 0.3, sube - ry * 0.26, 9 * s, t, ph, "#2a1650");
  K.smile(g, x, sube - ry * 0.12, 13 * s, "#2a1650", 4 * s); K.cheeks(g, x, sube - ry * 0.13, rx * 0.5, 11 * s);
};
const medusas = (g, t) => {
  K.sky(g, ["#16307a", "#1a1658", "#0c0830"]);
  rayos(g, t, 0.07);
  K.scatter(41, 260, 0, 0, W, H, (x, y, R, i) => K.glow(g, x + sin(t * 0.5 + i) * 14, K.loop(y - t * 14, H), 4 + R() * 10, ["#7ff0ff", "#ff9ae8", "#c9a8ff"][i % 3], 0.4 + 0.5 * sin(t + i)));
  K.hills(g, 830, 190, "#140f45", 42); K.hills(g, 920, 90, "#0d0a30", 43);
  for (let i = 0; i < 26; i++) alga(g, (i * 71 + 10) % W, H + 10, 100 + (i % 5) * 44, ["#1f6a78", "#2a4a8a", "#4a2a7a"][i % 3], t, 14);
  K.scatter(44, 16, 0, 900, W, 80, (x, y, R, i) => { const c = ["#4ff0d0", "#ff6fd0", "#8f8bff"][i % 3]; coral(g, x, y + 20, 80 + R() * 80, c, i + 45, t); K.glow(g, x, y - 40, 90, c, 0.35 + 0.2 * sin(t * 2 + i)); });
  medusa(g, t, 520, 320, 1.55, "#ff5fc8", "#ffd0f0", 0); medusa(g, t, 1080, 430, 1.85, "#8a6bff", "#e2d6ff", 1.7); medusa(g, t, 230, 620, 0.95, "#38d8f0", "#d6fbff", 3);
  medusa(g, t, 1420, 210, 0.9, "#38f0b0", "#dcfff0", 4.4); medusa(g, t, 790, 130, 0.62, "#ffb84a", "#fff0cc", 2.3); medusa(g, t, 760, 700, 0.75, "#ff6f91", "#ffe0e8", 5.2);
  medusa(g, t, 1450, 640, 0.6, "#c25fff", "#f0d6ff", 0.9); medusa(g, t, 130, 180, 0.55, "#5f8bff", "#dce6ff", 3.9);
  K.bubbles(g, t, 46, 30, 0, W, 10);
};

const hipocampo = (g, t, x, y, s, c, ph, flip = 1) => K.at(g, x, y + sin(t * 1.5 + ph) * 16, s, () => {
  const [a, b, d] = c;
  for (let k = 0; k < 4; k++) K.sp(g, ["M-55-70C-120-85-135-40-110-20C-95-35-75-40-55-35Z", "M-60-30C-125-30-130 10-105 30C-90 12-75 10-50 10Z", "M-50 15C-105 25-100 65-75 75C-65 55-50 50-30 50Z", "M20-200C-30-235-70-205-65-165C-45-180-20-180 10-165Z"][k], d);
  g.lineCap = "round";
  const tail = [[0, -40, 110], [-8, 35, 96], [0, 100, 78], [30, 150, 60], [75, 165, 46], [100, 135, 34], [80, 110, 24], [58, 126, 16]];
  for (let i = 1; i < tail.length; i++) K.line(g, b, tail[i][2], [tail[i - 1][0], tail[i - 1][1], tail[i][0], tail[i][1]]);
  for (let i = 0; i < 8; i++) K.curve(g, a, 9, -8 + (i > 5 ? 20 : 0), -60 + i * 22, 24, -48 + i * 22, 44 - (i > 5 ? 10 : 0), -62 + i * 22);
  K.line(g, b, 74, [0, -40, 22, -130]);
  K.ball(g, 32, -160, 72, 62, a, b, d);
  K.line(g, b, 40, [70, -148, 150, -128]); K.el(g, 155, -127, 18, 24, a, -0.2);
  for (const [px, py] of [[5, -225], [40, -232], [70, -215]]) K.disc(g, px, py, 14, d);
  K.disc(g, 52, -172, 25, "#fff"); K.eye(g, 55, -170, 17, t, ph); K.cheeks(g, 75, -130, 22, 14);
}, sin(t * 2 + ph) * 0.05, flip);
const caballitos = (g, t) => {
  K.sky(g, ["#ffd6c8", "#f59ab8", "#8a6ac8", "#38417e"]);
  rayos(g, t, 0.18);
  K.hills(g, 700, 200, "#5a4a92", 51); K.hills(g, 790, 120, "#463a7a", 52);
  for (let i = 0; i < 16; i++) alga(g, (i * 113 + 20) % W, 960, 320 + (i % 5) * 90, ["#2f8f7a", "#3fae8a", "#5a6aa8"][i % 3], t, 26);
  banco(g, t, 53, 20, 100, 220, "#fff0a8", 46);
  hipocampo(g, t, 500, 500, 1.45, ["#ffe38a", "#ffac3a", "#e07a1f"], 0);
  hipocampo(g, t, 1110, 470, 1.6, ["#ffb3d0", "#f25a94", "#c02c70"], 2, -1);
  hipocampo(g, t, 810, 690, 0.75, ["#b8f4e8", "#38c6b8", "#1f8a8a"], 4);
  hipocampo(g, t, 1430, 640, 0.6, ["#dcc8ff", "#9a7ae8", "#6a4ac0"], 1, -1);
  hipocampo(g, t, 190, 330, 0.55, ["#c8e8ff", "#5aa8e8", "#2f6ab8"], 3);
  fondo(g, t, 860, ["#f4c8a0", "#d99a86"], 54);
  arrecifeBase(g, t, 830, 56);
  K.bubbles(g, t, 57, 44);
};

const delfin = (g, t, x, y, s, rot, ph, flip = 1) => K.at(g, x, y, s, () => {
  K.at(g, 185, 10, 1, () => K.sp(g, "M-10-28C40-25 70-10 90-20C110-70 160-80 185-70C165-45 165-25 135 0C165 20 180 55 185 80C150 80 105 55 85 20C50 30 20 30-10 25Z", "#4a7ab8"), sin(t * 4 + ph) * 0.22);
  K.sp(g, "M-260 25C-215 15-200-5-180-30C-120-105 60-110 210-10C120 75-90 105-200 45C-225 45-250 40-260 25Z", "#5a92cc");
  K.sp(g, "M-258 30C-220 40-200 42-180 45C-90 100 90 80 195 0C90 40-70 45-180 20C-205 28-235 30-258 30Z", "#dcecfa");
  K.sp(g, "M-40-78C-10-150 45-165 80-160C50-135 50-100 65-72Z", "#4a7ab8");
  K.at(g, -60, 40, 1, () => K.sp(g, "M0-10C40 10 75 70 70 100C30 90-15 50-25 5Z", "#4a7ab8"), sin(t * 3 + ph) * 0.2);
  K.disc(g, -158, -20, 17, "#fff"); K.eye(g, -156, -19, 12, t, ph); K.curve(g, "#27507c", 5, -255, 28, -200, 42, -165, 22); K.cheeks(g, -150, 8, 20, 14);
  K.curve(g, "#9cc4ea", 9, -150, -65, 0, -92, 140, -40);
}, rot, flip);
const delfines = (g, t) => {
  K.sky(g, ["#5a3aa0", "#e0608a", "#ff9a5a", "#ffe08a"], 0, 620);
  K.stars(g, t, 61, 60, 0, 0, W, 150);
  K.glow(g, 800, 560, 540, "#fff0a0", 0.9); K.disc(g, 800, 600, 190, "#ffe070");
  K.clouds(g, t, 62, 8, 60, 300, "#ffb0a8", "#c8608c", 9); K.flock(g, t, 63, 12, 110, 260, "#4a2458");
  K.poly(g, "#6a3a78", [40, 620, 180, 500, 260, 560, 330, 520, 480, 620]); K.poly(g, "#6a3a78", [1220, 620, 1360, 540, 1440, 580, 1520, 530, 1600, 620]);
  K.water(g, t, 620, H, ["#f08a70", "#6a4aa0", "#1c2a6a"], ["#ffd880", "#fff0c0", "#8ac8e8"], 64, 300);
  for (let i = 0; i < 16; i++) { const y = 630 + i * 24; K.alpha(g, 0.55, () => K.el(g, 800 + sin(t * 2 + i) * 24, y, 150 - i * 6 + sin(t + i * 2) * 20, 5, "#fff0a0")); }
  const salto = (x0, s, ph, dir) => {
    const p = t ? (t * 0.28 + ph) % 1 : ph === 0 ? 0.5 : ph, ang = PI * p;
    const x = x0 - cos(ang) * 230 * dir, y = 760 - sin(ang) * 430 * s;
    for (const [q, wx] of [[0, x0 - 230 * dir], [1, x0 + 230 * dir]]) { const near = max(0, 1 - abs(p - q) * 6); if (near) for (let k = 0; k < 14; k++) K.disc(g, wx + (k - 7) * 15 * s, 750 - abs(sin(k * 1.7)) * 110 * near * s, 8 * near, "#eaf8ff"); if (near) K.alpha(g, near, () => K.el(g, wx, 752, 100 * s, 16 * s, "#cfeeff")); }
    delfin(g, t, x, y, s, (p - 0.5) * 1.5, ph * 9, dir === 1 ? 1 : -1);
  };
  salto(470, 1, 0, 1); salto(1130, 0.82, 0.3, -1); salto(1000, 0.45, 0.72, 1);
  K.scatter(65, 16, 0, 930, W, 60, (x, y, R, i) => K.el(g, x, y + sin(t * 2 + i) * 6, 70 + R() * 60, 8, "#2a2a70"));
  K.sparkles(g, t, 66, 46, 0, 640, W, 340, "#fff6c8", 16);
};

const tesoro = (g, t) => {
  K.sky(g, ["#4ac0c8", "#1c6a8a", "#123a5e", "#0a1c38"]);
  rayos(g, t, 0.18);
  K.hills(g, 700, 190, "#165070", 71);
  banco(g, t, 72, 30, 80, 260, "#a8e8ff", 40);
  K.at(g, 450, 640, 1, () => {
    K.sp(g, "M-330-90C-300 90-150 170 60 170C230 160 330 50 360-130C250-70 130-90 70-60L20-110C-90-60-220-80-330-90Z", "#6a4030");
    for (let k = 0; k < 5; k++) K.curve(g, "#4a2a22", 7, -310 + k * 14, -50 + k * 44, 0, -10 + k * 46, 340 - k * 34, -80 + k * 44);
    for (const x of [-200, -90, 20, 150]) { K.disc(g, x, 30, 30, "#3a201a"); K.disc(g, x, 30, 20, "#0f2a40"); K.glow(g, x, 30, 40, "#ffe27a", 0.25 + 0.2 * sin(t * 1.5 + x)); }
    K.line(g, "#5a362a", 34, [-60, -80, -130, -440]); K.line(g, "#5a362a", 20, [-210, -340, -30, -370]); K.line(g, "#5a362a", 24, [180, -90, 230, -310]);
    g.fillStyle = "#cfd8c8"; g.beginPath(); g.moveTo(-205, -335); g.quadraticCurveTo(-130 + sin(t) * 30, -250, -40, -365); g.lineTo(-55, -230); g.lineTo(-90, -250); g.lineTo(-105, -200); g.lineTo(-150, -245); g.lineTo(-195, -205); g.fill();
    K.poly(g, "#3a2a3a", [-130, -440, -130, -385, -50 + sin(t * 3) * 12, -415]);
  }, -0.12);
  fondo(g, t, 830, ["#d9c088", "#b0905e"], 73);
  for (let i = 0; i < 10; i++) alga(g, [40, 110, 190, 760, 830, 1500, 1560, 1440, 700, 1330][i], 1000, 160 + (i % 4) * 70, ["#2f8f6a", "#3fae72"][i % 2], t);
  K.at(g, 1110, 800, 1.2, () => {
    K.glow(g, 0, -60, 330, "#ffe27a", 0.6 + 0.2 * sin(t * 2));
    K.sp(g, "M-160-70C-180-190-100-240 0-240C100-240 180-190 160-70L140-85C150-160 90-200 0-200C-90-200-150-160-140-85Z", "#8a4a28", "#f2b84b", 8);
    K.scatter(74, 130, -150, -120, 300, 70, (x, y, R) => { if (abs(x) / 150 + (-y - 50) / 80 < 1.2) { K.el(g, x, y, 17, 12, "#f2b84b"); K.el(g, x - 2, y - 3, 11, 7, "#ffe27a"); } });
    for (const [x, y, c] of [[-70, -120, "#ff5d8f"], [20, -140, "#5ad8ff"], [80, -110, "#8aff9a"], [-20, -100, "#c98bff"]]) { K.poly(g, c, [x - 22, y, x - 10, y - 18, x + 10, y - 18, x + 22, y, x, y + 24]); K.poly(g, "rgba(255,255,255,.55)", [x - 10, y - 18, x + 10, y - 18, x, y - 2]); }
    for (let k = 0; k < 12; k++) K.disc(g, -110 + k * 20, -70 + sin((k / 11) * PI) * 40, 10, "#fdf6ff");
    K.rr(g, -165, -70, 330, 160, 18, "#9a5630"); for (const x of [-165, -70, 40, 135]) K.box(g, x, -70, 30, 160, "#f2b84b");
    K.box(g, -165, -70, 330, 18, "#ffd86a"); K.rr(g, -30, -60, 60, 66, 10, "#ffd86a"); K.disc(g, 0, -36, 11, "#5a3018"); K.box(g, -5, -36, 10, 26, "#5a3018");
    K.sparkles(g, t + 1, 75, 26, -180, -200, 360, 180, "#fffbe0", 22);
  });
  K.scatter(76, 60, 880, 890, 480, 90, (x, y) => { K.el(g, x, y, 18, 9, "#f2b84b"); K.el(g, x - 3, y - 2, 9, 4, "#ffe891"); });
  K.at(g, 1430, 900, 0.9, () => { for (const d of [-1, 1]) { for (let k = 0; k < 3; k++) K.curve(g, "#d9442c", 14, d * 50, 10 + k * 14, d * (110 + k * 6), -10 + k * 26 + sin(t * 4 + k) * 6, d * (125 + k * 4), 40 + k * 26); K.line(g, "#e8553a", 22, [d * 55, -10, d * 115, -60 + sin(t * 2.4) * 10]); K.at(g, d * 122, -90 + sin(t * 2.4) * 10, 1, () => { K.ball(g, 0, 0, 36, 32, "#ff9a7a", "#e8553a", "#b0301f"); K.poly(g, "#165070", [-6, -34, 0, 0, 10, -34]); }, d * 0.3); K.line(g, "#e8553a", 9, [d * 22, -30, d * 28, -72]); K.disc(g, d * 28, -78, 18, "#fff"); K.eye(g, d * 28, -76, 12, t, d); } K.ball(g, 0, 10, 82, 55, "#ff9a7a", "#e8553a", "#b0301f"); K.smile(g, 0, 14, 24, "#5a1408", 6); });
  K.fish(g, 800 + sin(t * 0.7) * 60, 330, 1.3, "#ff9a3d", "#fff3e0", t, 1); K.fish(g, 1300 - sin(t * 0.6) * 50, 450, 1, "#b06bff", "#ffd84a", t, -1, 2);
  K.bubbles(g, t, 77, 42);
};

const anemona = (g, t, x, y, n, len, c, tip, seed) => {
  K.el(g, x, y + 6, n * 7, 36, "#7a2a6a");
  K.scatter(seed, n, -n * 6, -20, n * 12, 40, (dx, dy, R, i) => {
    const h = len * (0.6 + R() * 0.55), s = sin(t * 1.8 + i * 0.7) * 26 + dx * 0.55;
    K.curve(g, c, 24, x + dx, y + dy, x + dx + s * 0.2, y + dy - h * 0.6, x + dx + s, y + dy - h);
    K.disc(g, x + dx + s, y + dy - h, 17, tip);
  });
};
const payaso = (g, t, x, y, s, dir, ph) => K.at(g, x + sin(t * 1.1 + ph) * 30 * dir, y + sin(t * 1.9 + ph) * 16, s, () => {
  const cola = sin(t * 7 + ph) * 14;
  K.sp(g, `M-95 0C-130 ${-60 + cola}-170 ${-55 + cola}-165 0C-170 ${55 + cola}-130 ${60 + cola}-95 0Z`, "#ff7a1f", "#1a1020", 7);
  K.sp(g, "M-60-55C-40-115 40-120 60-62Z", "#ff7a1f", "#1a1020", 7); K.sp(g, "M-40 55C-30 105 25 100 30 60Z", "#ff7a1f", "#1a1020", 7);
  K.ball(g, 0, 0, 125, 80, "#ffb45a", "#ff7a1f", "#d95a0a");
  g.save(); g.beginPath(); g.ellipse(0, 0, 125, 80, 0, 0, TAU); g.clip();
  for (const [bx, w] of [[-70, 26], [-4, 34], [66, 22]]) { g.fillStyle = "#fff"; g.strokeStyle = "#1a1020"; g.lineWidth = 8; g.beginPath(); g.moveTo(bx - w / 2, -90); g.quadraticCurveTo(bx + w, 0, bx - w / 2, 90); g.lineTo(bx + w / 2, 90); g.quadraticCurveTo(bx + w * 2, 0, bx + w / 2, -90); g.closePath(); g.stroke(); g.fill(); }
  g.restore();
  K.at(g, 20, 20, 1, () => K.sp(g, "M0 0C-30 25-60 35-70 15C-55-10-25-15 0 0Z", "#ff9a3d", "#1a1020", 5), sin(t * 9 + ph) * 0.3);
  K.disc(g, 86, -20, 23, "#fff"); K.eye(g, 90, -18, 16, t, ph); K.smile(g, 104, 16, 14, "#1a1020", 5);
}, sin(t * 2 + ph) * 0.06, dir);
const payasos = (g, t) => {
  K.sky(g, ["#7ae0f0", "#2a8ac8", "#1c4a94", "#16245a"]);
  rayos(g, t, 0.2);
  K.hills(g, 680, 220, "#1f5590", 81); K.hills(g, 780, 130, "#1c3f78", 82);
  banco(g, t, 83, 24, 60, 190, "#ffd45c", 52);
  fondo(g, t, 830, ["#e8c090", "#c0906a"], 84);
  anemona(g, t, 330, 880, 46, 250, "#c95ac8", "#ffc2f0", 85);
  anemona(g, t, 1220, 890, 52, 290, "#ff6f91", "#ffe0a8", 86);
  anemona(g, t, 800, 960, 40, 190, "#4ac8b8", "#e0fff0", 87);
  arrecifeBase(g, t, 880, 88);
  payaso(g, t, 620, 450, 1.45, 1, 0); payaso(g, t, 1110, 330, 1.1, -1, 2); payaso(g, t, 320, 560, 0.7, 1, 4); payaso(g, t, 1260, 610, 0.62, -1, 1); payaso(g, t, 850, 700, 0.5, 1, 3);
  for (const [x, ph] of [[190, 0], [1470, 3]]) K.fish(g, x, 300 + sin(t + ph) * 20, 0.9, "#8f7bff", "#3a2a8a", t, x < 800 ? 1 : -1, ph);
  K.bubbles(g, t, 89, 48);
};

export default { ballena, tortugas, pulpo, medusas, caballitos, delfines, tesoro, payasos };
