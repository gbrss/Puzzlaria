import * as K from "../kit.js";
import { persona } from "./chile.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

/** Araucaria: tronco escamado y ramas que se curvan hacia arriba, como un paraguas. */
const araucaria = (g, t, x, y, h, oscuro, claro, k = 0) => {
  K.poly(g, K.lg(g, x - h * 0.03, 0, x + h * 0.03, 0, "#8a6450", "#4a3028"), [x - h * 0.034, y, x - h * 0.018, y - h, x + h * 0.018, y - h, x + h * 0.034, y]);
  for (let i = 1; i < 16; i++) K.curve(g, "rgba(40,20,20,.35)", h * 0.006, x - h * 0.028, y - i * h * 0.05, x, y - i * h * 0.05 + h * 0.014, x + h * 0.028, y - i * h * 0.05);
  for (let i = 6; i >= 0; i--) {
    const yy = y - h * 0.985 + i * h * 0.074, w = h * (0.12 + i * 0.042), s = sin(t * 0.9 + k + i * 0.4) * h * 0.008;
    for (const [c, off, grosor] of [[oscuro, h * 0.012, 0.034], [claro, 0, 0.022]]) for (const d of [-1, 1]) {
      K.curve(g, c, h * grosor, x, yy + off, x + d * w * 0.7, yy + h * 0.075 + off, x + d * w + s, yy - h * 0.036 + off);
      for (let j = 0; j < 4; j++) { const p = 0.55 + j * 0.15, px = x + d * (2 * p * (1 - p) * w * 0.7 + p * p * w) + s * p, py = yy + 2 * p * (1 - p) * h * 0.075 - p * p * h * 0.036 + off; K.disc(g, px, py, h * grosor * (0.62 + j * 0.13), c); }
    }
  }
  K.el(g, x, y - h * 1.01, h * 0.075, h * 0.045, oscuro); K.el(g, x, y - h * 1.018, h * 0.058, h * 0.032, claro);
};
const helecho = (g, t, x, y, s, c, ph = 0) => { for (let k = -3; k <= 3; k++) { const a = -PI / 2 + k * 0.36 + sin(t * 1.2 + ph) * 0.03, ex = x + cos(a) * 92 * s, ey = y + sin(a) * 70 * s + abs(k) * 9 * s; K.curve(g, c, 4 * s, x, y, x + cos(a) * 40 * s, y + sin(a) * 66 * s, ex, ey); for (let j = 2; j < 8; j++) { const p = j / 8, px = x + (ex - x) * p, py = y + (ey - y) * p - 16 * s * sin(p * PI); K.el(g, px, py, (13 - j) * 1.5 * s, 4 * s, c, a + 0.9); K.el(g, px, py, (13 - j) * 1.5 * s, 4 * s, c, a - 0.9); } } };
const araucarias = (g, t) => {
  K.sky(g, ["#ffc88a", "#ffe6b8", "#cfe6c0", "#7ab8a0"], 0, 760);
  K.glow(g, 1090, 210, 430, "#fff2c0", 0.95); K.disc(g, 1090, 210, 86, "#fffbe4");
  K.clouds(g, t, 85, 5, 50, 130, "#fff4dc", "#f8d8b0", 9);
  K.layer(g, "araucarias", (c) => {
    K.peaks(c, 640, [[250, 260, 330], [640, 200, 380], [1340, 280, 380]], "#a8c4b4", "#94b4a6", "#f8fbf4");
    K.hills(c, 520, 90, "#8ab49c", 81, 260); for (let i = 0; i < 22; i++) araucaria(c, 0, 20 + i * 76, 580 + (i * 31) % 30, 120 + (i * 47) % 50, "#6a9c86", "#7cae96");
    K.hills(c, 600, 60, "#6a9e84", 83, 240); for (let i = 0; i < 15; i++) araucaria(c, 0, 50 + i * 112, 670 + (i * 29) % 30, 190 + (i * 53) % 70, "#417a64", "#549478");
  });
  K.alpha(g, 0.4, () => { for (let i = 0; i < 6; i++) K.el(g, K.loop(i * 330 + t * 16, 2100) - 250, 600 + (i % 3) * 34, 260, 24, "#fffaf0"); });
  // Cascada entre rocas
  K.poly(g, "#4a7a68", [560, 560, 700, 520, 900, 520, 1040, 570, 1090, 800, 520, 800]); K.poly(g, "#5e6e78", [600, 580, 720, 545, 740, 790, 560, 790]); K.poly(g, "#4c5a66", [860, 545, 1000, 580, 1050, 790, 850, 790]); K.poly(g, "#72848c", [600, 580, 720, 545, 712, 640, 620, 650]);
  K.poly(g, K.lg(g, 0, 540, 0, 790, "#d8f6fa", "#8ad4e0"), [722, 545, 868, 545, 884, 790, 704, 790]);
  K.scatter(86, 54, 716, 0, 156, 1, (x, _, R) => { const p = (R() + t * (0.5 + R() * 0.4)) % 1; K.alpha(g, 0.8, () => K.line(g, "#ffffff", 3 + R() * 5, [x, 548 + p * 200, x + (R() - 0.5) * 8, 548 + p * 200 + 30 + R() * 30])); });
  K.poly(g, K.lg(g, 0, 770, 0, H, "#8ad8e0", "#3a94aa"), [640, 780, 950, 780, 1010, 850, 960, 920, 1080, H, 470, H, 610, 910, 580, 850]);
  K.scatter(87, 60, 0, 0, 1, 1, (a, b, R) => { const p = (b + t * 0.09) % 1, y = 800 + p * 200, w = 160 + p * 130; K.alpha(g, 0.7, () => K.line(g, "#e8fdff", 2 + p * 4, [790 + (a - 0.5) * w * 1.7, y, 790 + (a - 0.5) * w * 1.7 + 24 + R() * 40, y])); });
  for (let i = 0; i < 16; i++) { const p = (t * 0.5 + i / 16) % 1; K.alpha(g, (1 - p) * 0.8, () => K.disc(g, 794 + sin(i * 9) * 110, 786 - p * 46, 14 + p * 22, "#f4feff")); }
  K.alpha(g, 0.5 + 0.12 * sin(t), () => { for (const [i, c] of ["#ff8a8a", "#ffd07a", "#fff59a", "#9ae8a8", "#8ac8ff"].entries()) { g.strokeStyle = c; g.lineWidth = 8; g.beginPath(); g.arc(900, 800, 190 - i * 8, PI * 1.08, PI * 1.62); g.stroke(); } });
  K.poly(g, "#3f8a5c", [0, 740, 260, 716, 560, 772, 640, 830, 600, 910, 470, H, 0, H]); K.poly(g, "#377c54", [W, 730, 1300, 712, 1020, 770, 990, 850, 1080, H, W, H]);
  for (const [x, y, s] of [[600, 806, 1], [990, 822, 1.2], [560, 930, 1.35], [1070, 940, 1.1], [850, 960, 0.9]]) { K.ball(g, x, y, 44 * s, 28 * s, "#a8b8bc", "#76878e", "#526068"); K.el(g, x - 10 * s, y - 20 * s, 28 * s, 9 * s, "#6cb46a"); }
  for (const x of [0, 1, 2, 3]) K.alpha(g, 0.13 + 0.04 * sin(t * 0.8 + x), () => K.poly(g, "#fff8cc", [1090 - x * 30, 230, 1130 - x * 30, 230, 760 - x * 230, H, 600 - x * 230, H]));
  araucaria(g, t, 1290, 850, 520, "#1f6248", "#35865e", 2); araucaria(g, t, 420, 830, 440, "#256a4e", "#3d9068", 1);
  araucaria(g, t, 130, 960, 800, "#174f3c", "#2c7a54", 0); araucaria(g, t, 1500, 980, 860, "#174f3c", "#2c7a54", 3);
  // Carpintero negro
  K.at(g, 176, 560, 1.2, () => { const pica = max(0, sin(t * 14)) * (sin(t * 0.9) > 0 ? 1 : 0) * 12; K.poly(g, "#16161f", [10, 40, -4, 96, 24, 78]); K.ball(g, 16, 8, 25, 42, "#4a4a60", "#22222e", "#14141c", 0.15); K.line(g, "#ffffff", 5, [26, -6, 30, 34]); K.disc(g, 12 - pica, -44, 21, "#e5383d"); K.sp(g, `M${8 - pica}-60Q${20 - pica}-92 ${44 - pica}-78Q${28 - pica}-70 ${28 - pica}-50Z`, "#e5383d"); K.poly(g, "#d8d8e0", [-6 - pica, -50, -36 - pica, -42, -6 - pica, -37]); K.eye(g, 7 - pica, -48, 4.6, t, 1); });
  // Pudú con su cría
  const pudu = (x, y, s, ph, f) => K.at(g, x, y, s, () => { K.el(g, 0, 3, 74, 10, "rgba(20,50,30,.3)"); for (const px of [-36, -20, 26, 42]) { K.line(g, "#7a4428", 13, [px, -46, px, -4]); K.rr(g, px - 7, -8, 14, 9, 3, "#3a2420"); } K.ball(g, 0, -68, 66, 38, "#d89060", "#b46c40", "#8c4e2c"); K.el(g, 58, -84, 13, 9, "#fff0dc", -0.5); for (const [a, b] of [[-6, -84], [16, -88], [30, -72], [6, -68], [-20, -76]]) K.disc(g, a, b, 4.5, "#f4d0a4"); K.line(g, "#b46c40", 34, [-46, -78, -64, -122]); K.ball(g, -72, -138, 33, 29, "#dc9a6c", "#bc7648", "#98582f"); K.el(g, -98, -126, 22, 16, "#ecc49c"); K.el(g, -115, -130, 8, 7, "#2a1a1a"); for (const d of [-1, 1]) K.at(g, -62 + d * 22, -164, 1, () => { K.el(g, 0, -8, 11, 21, "#a8643c"); K.el(g, 0, -6, 6, 14, "#f4c8b0"); }, d * 0.55 + sin(t * 3 + ph) * 0.06); K.eye(g, -84, -144, 9, t, ph); K.cheeks(g, -80, -124, 14, 7); K.curve(g, "#5a2c1c", 3, -112, -118, -103, -112, -94, -117); }, 0, f);
  pudu(360, 936, 1.1, 0, -1); pudu(238, 952, 0.62, 1.6, -1);
  for (const [x, y, s, c, ph] of [[60, 990, 1.3, "#5cb464", 0], [470, 990, 0.9, "#6cc070", 1], [1180, 980, 1.2, "#5cb464", 2], [1390, 990, 1, "#6cc070", 3], [1560, 996, 1.1, "#4aa058", 4]]) helecho(g, t, x, y, s, c, ph);
  for (const [x, y, s] of [[1250, 962, 0.62], [1306, 972, 0.44], [1216, 976, 0.36], [530, 972, 0.4]]) K.mushroom(g, x, y, s);
  K.scatter(88, 60, 0, 780, W, 210, (x, y, R, i) => { if (x > 520 && x < 1070) return; const s = 0.4 + (y - 780) / 260; K.flower(g, x, y, 8 * s, ["#ffcf6b", "#ff8d9b", "#fff8e8", "#c89aff"][i % 4]); });
  for (const [x, y, c] of [[660, 700, "#ffb03a"], [980, 690, "#7ad0ff"], [1160, 800, "#ff9ac8"]]) K.butterfly(g, x, y, 1, c, t, x);
  K.flock(g, t, 89, 7, 90, 130, "#5a6a58", 36);
  K.fall(g, t, 90, 34, 12, 40, (x, y, i) => K.glow(g, x, y, 11, "#fff2a8", 0.6 + 0.4 * sin(t * 2 + i)));
};

const coralArbol = (c, x, y, len, a, w, col, d) => { const x2 = x + cos(a) * len, y2 = y + sin(a) * len; K.line(c, col, w, [x, y, x2, y2]); if (d) for (const k of [-0.52, 0.08, 0.6]) coralArbol(c, x2, y2, len * 0.72, a + k, w * 0.7, col, d - 1); else K.disc(c, x2, y2, w * 0.95, "#fff0e4"); };
const arrecife = (g, t) => {
  K.sky(g, ["#7af0ec", "#2cb8d8", "#1478b8", "#0a3a7c"]);
  K.glow(g, 800, -40, 620, "#eafff8", 0.75);
  for (let i = 0; i < 10; i++) { const x = i * 180 - 40 + sin(t * 0.5 + i) * 34; K.alpha(g, 0.1 + 0.05 * sin(t * 0.9 + i * 1.7), () => K.poly(g, "#f0fffa", [x, 0, x + 64, 0, x - 40 + (x - 800) * 0.4, 880, x - 190 + (x - 800) * 0.4, 880])); }
  K.layer(g, "arrecife", (c) => {
    K.hills(c, 720, 130, "#1a6aa4", 102, 240); K.hills(c, 800, 90, "#155488", 103, 200);
    K.poly(c, "#f4d8a0", [0, 880, 260, 846, 620, 896, 1020, 850, 1360, 888, W, 856, W, H, 0, H]); K.pebbles(c, 104, 120, 0, 900, W, 96, ["#e0bc80", "#fff0cc", "#d0a870", "#e8c890"], 10);
    // Rocas con corales
    for (const [x, y, w, h] of [[150, 930, 250, 170], [1430, 930, 270, 210], [820, 960, 170, 80]]) { K.ball(c, x, y, w, h, "#8a7ab8", "#5a4c8c", "#3c3268"); K.scatter(x, 24, x - w * 0.7, y - h * 0.8, w * 1.4, h * 0.8, (a, b, R) => K.disc(c, a, b, 5 + R() * 8, "rgba(255,255,255,.12)")); }
    for (const [x, y, l, w, col] of [[90, 800, 60, 24, "#ff5d8f"], [270, 850, 48, 19, "#ff9a3d"], [1340, 780, 62, 25, "#c070ff"], [1530, 790, 54, 21, "#ff6a5d"], [700, 940, 40, 16, "#ff7ab8"], [960, 930, 44, 17, "#ffb03a"]]) coralArbol(c, x, y, l, -PI / 2, w, col, 3);
    for (const [x, y, r, col, l] of [[200, 846, 60, "#f07ab0", "#ffc0dc"], [1448, 742, 66, "#ffc04a", "#ffe8a8"], [830, 890, 54, "#5ad8c4", "#b8fff0"], [1240, 950, 48, "#ff8a6a", "#ffd0c0"], [420, 960, 42, "#9a7aff", "#d8ccff"]]) { c.save(); c.beginPath(); c.ellipse(x, y, r, r * 0.86, 0, PI, TAU); c.clip(); K.ball(c, x, y, r, r * 0.86, l, col, col); for (let k = 0; k < 7; k++) { c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 4; c.beginPath(); for (let j = 0; j <= 20; j++) c.lineTo(x - r + j * r / 10, y - r * 0.8 + k * r * 0.17 + sin(j * 1.5 + k * 2) * 5); c.stroke(); } c.restore(); }
    for (const [x, y, s, col] of [[60, 950, 1, "#ffcf4a"], [1190, 900, 0.9, "#b86aff"], [560, 930, 0.8, "#ff6a7a"]]) for (const [dx, h] of [[0, 110], [30, 80], [-28, 70], [54, 50]]) { K.rr(c, x + dx * s - 13 * s, y - h * s, 26 * s, h * s, 12 * s, col); K.el(c, x + dx * s, y - h * s + 5 * s, 13 * s, 6 * s, "rgba(40,10,60,.55)"); }
  });
  for (const [x, h, c] of [[330, 260, "#38c07a"], [370, 190, "#5cdc8c"], [1100, 230, "#38c07a"], [1140, 300, "#2aa06c"], [1290, 170, "#5cdc8c"], [24, 210, "#2aa06c"], [630, 170, "#38c07a"], [1590, 240, "#5cdc8c"]]) { let px = x, py = 940; for (let k = 1; k <= 9; k++) { const nx = x + sin(t * 1.4 + x + k * 0.6) * k * 4.4, ny = 940 - (h * k) / 9; K.line(g, c, 11 - k * 0.7, [px, py, nx, ny]); K.el(g, nx + (k % 2 ? 15 : -15), ny + 6, 18, 7, c, k % 2 ? -0.5 : 0.5); px = nx; py = ny; } }
  // Anémona con peces payaso
  for (let k = -9; k <= 9; k++) { const a = -PI / 2 + k * 0.13, s = sin(t * 1.8 + k * 0.7) * 16; K.curve(g, k % 2 ? "#ff9ad0" : "#ffb8e0", 17, 520 + k * 9, 930, 520 + k * 14 + s * 0.4, 860, 520 + cos(a) * 150 + s, 930 + sin(a) * 120); K.disc(g, 520 + cos(a) * 150 + s, 930 + sin(a) * 120, 11, "#fff0fa"); }
  K.fish(g, 470 + sin(t * 1.1) * 18, 780 + cos(t * 1.4) * 9, 1.05, "#ff8a2a", "#fff6ea", t, 1, 0); K.fish(g, 612 + sin(t * 0.9 + 2) * 22, 836 + cos(t * 1.2) * 9, 0.72, "#ff8a2a", "#fff6ea", t, -1, 2);
  // Cardúmenes
  for (const [bx, by, c, c2, d, v, n] of [[230, 180, "#ffd43a", "#ff9a2a", 1, 34, 11], [1180, 470, "#ff6a8a", "#fff0f4", -1, 28, 9], [760, 610, "#6ae0ff", "#2a6ad0", 1, 22, 8]]) for (let i = 0; i < n; i++) K.fish(g, K.loop(bx + (i % 4) * 88 + floor(i / 4) * 40 + t * v * d + 120, 1840) - 120, by + floor(i / 4) * 52 + sin(i * 2.3) * 16 + sin(t * 1.4 + i) * 8, 0.46 + (i % 3) * 0.06, c, c2, t, d, i);
  // Tortuga
  const tx = K.loop(800 + t * 16 + 300, W + 600) - 300, ty = 330 + sin(t * 0.8) * 20, f = sin(t * 1.8);
  K.at(g, tx, ty, 1.32, () => {
    for (const [px, py, r, l] of [[-92, 38, 2.5, 60], [66, 66, 1.05, 96]]) K.at(g, px, py, 1, () => { K.ball(g, l * 0.55, 0, l * 0.66, 23, "#a8e08a", "#5cae66", "#3a8450"); K.scatter(7, 7, 10, -10, l, 20, (a, b) => K.el(g, a, b, 8, 5.6, "rgba(40,110,70,.5)")); }, r - 0.4 + f * 0.34);
    K.poly(g, "#5cae66", [-128, 18, -172, 34, -128, 40]);
    K.ball(g, 146, 0, 46, 38, "#c4f0a0", "#74c470", "#4a9a5c"); K.line(g, "#74c470", 44, [96, 18, 134, 8]);
    K.sp(g, "M-142 30C-134-62-48-98 24-90C92-82 120-30 122 22C70 54-80 60-142 30Z", K.lg(g, 0, -96, 0, 50, "#b8864a", "#7a4e2c"));
    for (const [px, py, r] of [[-10, -40, 34], [-70, -14, 30], [52, -30, 30], [-34, 18, 24], [22, 14, 26], [80, 10, 20], [-100, 20, 16]]) { g.fillStyle = "#e4b468"; g.beginPath(); for (let k = 0; k < 6; k++) g.lineTo(px + cos(k * PI / 3 + 0.4) * r, py + sin(k * PI / 3 + 0.4) * r * 0.8); g.closePath(); g.fill(); K.el(g, px - r * 0.15, py - r * 0.2, r * 0.5, r * 0.34, "rgba(255,240,190,.5)"); }
    K.curve(g, "#f4e0a8", 13, -140, 32, -10, 66, 122, 24);
    K.eye(g, 158, -10, 11, t, 1); K.smile(g, 170, 10, 11, "#2a5a3c", 4); K.cheeks(g, 156, 13, 13, 9);
    K.at(g, 74, 50, 1, () => K.ball(g, 60, 0, 76, 25, "#c4f0a0", "#6cbc6c", "#469458"), 0.85 + f * 0.4);
  }, sin(t * 0.8) * 0.05);
  // Medusas
  for (const [x, y, s, c, ph] of [[180, 430, 1, "#ffb0e8", 0], [1420, 300, 0.8, "#c8b0ff", 2], [1530, 470, 0.5, "#a0f0ff", 4]]) K.at(g, x + sin(t * 0.5 + ph) * 16, y + sin(t * 1.1 + ph) * 22, s, () => { K.glow(g, 0, 0, 150, c, 0.5); for (let k = -3; k <= 3; k++) { g.strokeStyle = c; g.lineWidth = 5; g.lineCap = "round"; g.beginPath(); g.moveTo(k * 15, 6); for (let j = 1; j < 9; j++) g.lineTo(k * 15 + sin(t * 2 + j * 0.8 + k + ph) * j * 2.4, 6 + j * 15); g.stroke(); } const p = 1 + sin(t * 2.2 + ph) * 0.06; g.fillStyle = K.rg(g, -14, -34, 4, 74, "#ffffff", c); g.beginPath(); g.ellipse(0, 6, 60 * p, 60 / p, 0, PI, TAU); g.fill(); for (let k = -2; k <= 2; k++) K.disc(g, k * 24, 6, 13, c); for (const d of [-14, 14]) K.eye(g, d, -16, 5, t, ph, "#5a2a6a"); K.smile(g, 0, -7, 7, "#5a2a6a", 3); });
  // Estrella, cangrejo y burbujas
  K.at(g, 1010, 966, 1, () => { g.fillStyle = "#ff8a4a"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, r = k % 2 ? 17 : 40; g.lineTo(cos(a) * r, sin(a) * r * 0.86); } g.closePath(); g.lineJoin = "round"; g.lineWidth = 13; g.strokeStyle = "#ff8a4a"; g.stroke(); g.fill(); for (let k = 0; k < 5; k++) K.disc(g, cos(-PI / 2 + k * TAU / 5) * 24, sin(-PI / 2 + k * TAU / 5) * 21, 4, "#ffd8b0"); for (const d of [-8, 8]) K.eye(g, d, -5, 4, t, 2); K.smile(g, 0, 3, 6, "#7a2a1a", 3); }, 0.2);
  K.at(g, 330 + sin(t * 0.9) * 20, 962, 1, () => { for (const d of [-1, 1]) { for (let k = 0; k < 3; k++) K.curve(g, "#d8403a", 6, d * 24, 2 + k * 5, d * 52, -8 + k * 9, d * (54 - k * 3), 18 + sin(t * 10 + k) * 3); K.line(g, "#d8403a", 8, [d * 28, -8, d * 50, -30]); K.at(g, d * 54, -40, 1, () => { K.disc(g, 0, 0, 14, "#f0584c"); K.poly(g, "#f4d8a0", [-5, -18, 5, -18, 0, -2]); }, sin(t * 4 + d) * 0.3); K.line(g, "#d8403a", 4, [d * 10, -16, d * 11, -32]); K.eye(g, d * 11, -35, 6, t, 1.2); } K.ball(g, 0, 0, 40, 25, "#ff8a7a", "#f0584c", "#b83430"); K.smile(g, 0, 0, 9, "#6a1a1a", 3); });
  K.bubbles(g, t, 105, 46);
};

const pinguino = (g, t, x, y, s, ph, { bufanda, cria, gira = 0 } = {}) => K.at(g, x, y, s, () => {
  const lomo = cria ? "#8a94b0" : "#28304e", ala = 0.32 + sin(t * 4 + ph) * 0.18;
  K.el(g, 0, 5, 50, 10, "rgba(40,70,130,.25)"); for (const d of [-1, 1]) { K.el(g, d * 18, 0, 20, 9, "#ff9a3a"); }
  for (const d of [-1, 1]) K.at(g, d * 38, -98, 1, () => K.el(g, d * 4, 32, 12, 40, cria ? "#76809c" : "#1c2340"), -d * ala);
  K.ball(g, 0, -72, 47, 70, cria ? "#b4bcd0" : "#4a5680", lomo, cria ? "#76809c" : "#1a2038"); K.el(g, 0, -60, 34, 55, "#ffffff"); K.el(g, 10, -52, 22, 45, "#eef3fc");
  K.disc(g, 0, -136, 35, lomo); if (cria) K.el(g, 0, -132, 27, 23, "#ffffff"); else for (const d of [-1, 1]) K.el(g, d * 13, -133, 15, 19, "#ffffff");
  for (const d of [-1, 1]) { if (!cria) K.el(g, d * 27, -122, 7, 13, "#ffb84a", d * 0.3); K.eye(g, d * 12, -138, 6.4, t, ph); }
  K.cheeks(g, 0, -124, 19, 7); K.poly(g, "#ff9a3a", [-10, -130, 10, -130, 0, -114]); K.poly(g, "#e07a24", [-7, -124, 7, -124, 0, -114]);
  if (bufanda) { K.rr(g, -36, -112, 72, 17, 8, bufanda); K.line(g, bufanda, 14, [22, -104, 32 + sin(t * 3 + ph) * 6, -66]); for (let k = -2; k <= 2; k++) K.line(g, "rgba(255,255,255,.6)", 4, [k * 14, -110, k * 14 - 3, -98]); }
}, sin(t * 2.4 + ph) * 0.05 + gira);
const tempano = (g, t, x, y, w, h = 44) => { const b = sin(t * 1.2 + x) * 5; K.poly(g, "#9cc4ee", [x - w, y + b, x + w, y + b, x + w * 0.82, y + h + b, x + w * 0.3, y + h * 1.4 + b, x - w * 0.35, y + h * 1.15 + b, x - w * 0.8, y + h * 0.9 + b]); K.poly(g, "#7eace0", [x + w * 0.1, y + b, x + w, y + b, x + w * 0.82, y + h + b, x + w * 0.3, y + h * 1.4 + b]); K.poly(g, "#ffffff", [x - w, y + b, x - w * 0.72, y - 34 + b, x - w * 0.1, y - 42 + b, x + w * 0.68, y - 32 + b, x + w, y + b, x + w * 0.4, y + 12 + b, x - w * 0.3, y + 7 + b]); return b; };
const antartica = (g, t) => {
  K.sky(g, ["#3a5cb4", "#8aa8e4", "#ffc4c8", "#ffe8c4"], 0, 590);
  K.glow(g, 360, 420, 380, "#fff0c4", 0.95); K.disc(g, 360, 420, 82, "#fff8dc");
  K.clouds(g, t, 112, 7, 50, 190, "#ffe8f0", "#dcb8d8", 9);
  K.layer(g, "antartica", (c) => {
    for (const [x, top, w] of [[90, 380, 260], [640, 350, 220], [1240, 230, 360], [1560, 360, 220], [900, 420, 200]]) { K.poly(c, "#e8f2ff", [x - w, 592, x - w * 0.62, top + 110, x - w * 0.3, top + 76, x, top, x + w * 0.26, top + 70, x + w * 0.55, top + 90, x + w, 592]); K.poly(c, "#b4ccf0", [x, top, x + w * 0.26, top + 70, x + w * 0.55, top + 90, x + w, 592, x + w * 0.24, 592, x + w * 0.06, top + 130]); K.poly(c, "#ccdff8", [x - w * 0.3, top + 76, x - w * 0.12, top + 170, x - w * 0.3, 592, x - w * 0.5, 592]); K.line(c, "rgba(255,190,190,.5)", 5, [x - w * 0.62, top + 110, x - w * 0.3, top + 76, x, top]); }
  });
  K.water(g, t, 586, H, ["#f0b4c0", "#5a9cd0", "#2464a4", "#123c74"], ["#ffe4d8", "#c4ecff", "#ffffff"], 113, 250);
  for (let i = 0; i < 9; i++) K.alpha(g, 0.6 - i * 0.05, () => K.line(g, "#fff4d0", 6, [320 + sin(t * 2 + i) * 12, 602 + i * 16, 400 + sin(t * 2 + i) * 12, 602 + i * 16]));
  // Arco de hielo
  const ab = sin(t * 0.9) * 4; g.fillStyle = K.lg(g, 0, 440, 0, 690, "#ffffff", "#a8ccf4"); g.beginPath(); g.moveTo(560, 684 + ab); g.lineTo(590, 540 + ab); g.lineTo(650, 480 + ab); g.lineTo(760, 456 + ab); g.lineTo(850, 510 + ab); g.lineTo(890, 684 + ab); g.lineTo(816, 684 + ab); g.quadraticCurveTo(806, 552 + ab, 726, 552 + ab); g.quadraticCurveTo(650, 552 + ab, 640, 684 + ab); g.fill(); K.poly(g, "rgba(90,140,210,.4)", [760, 456 + ab, 850, 510 + ab, 890, 684 + ab, 816, 684 + ab, 800, 590 + ab]);
  // Cola de ballena
  g.save(); g.beginPath(); g.rect(0, 0, W, 768); g.clip(); K.at(g, 1160, 730 + sin(t * 0.9) * 16, 1.1, () => { K.sp(g, "M-26 40C-22-20-26-50-60-72C-110-100-150-96-168-120C-110-150-40-130 0-92C40-130 110-150 168-120C150-96 110-100 60-72C26-50 22-20 26 40Z", K.lg(g, 0, -130, 0, 40, "#5a7ab8", "#2a3f74")); K.curve(g, "rgba(220,235,255,.6)", 5, -140, -120, -60, -116, -8, -78); }, sin(t * 0.9) * 0.06);
  g.restore(); K.el(g, 1160, 770, 74, 8, "rgba(235,248,255,.75)"); for (let i = 0; i < 16; i++) { const p = (t * 0.6 + i / 16) % 1; K.alpha(g, 1 - p, () => K.disc(g, 1160 + (i - 8) * 15 * (0.6 + p), 764 - sin(p * PI) * (40 + (i % 4) * 14), 7 - p * 4, "#ffffff")); }
  let b = tempano(g, t, 380, 830, 350, 60);
  pinguino(g, t, 190, 824 + b, 1.15, 0, { bufanda: "#e5484d" }); pinguino(g, t, 520, 826 + b, 1.35, 2, {}); pinguino(g, t, 348, 834 + b, 0.72, 1, { cria: true, bufanda: "#ffd24a" }); pinguino(g, t, 416, 836 + b, 0.6, 3, { cria: true }); pinguino(g, t, 640, 818 + b, 0.95, 4, { bufanda: "#38a878" });
  b = tempano(g, t, 1330, 890, 260, 52);
  K.at(g, 1280, 872 + b, 1.2, () => { K.el(g, 0, 8, 150, 12, "rgba(60,100,160,.25)"); K.sp(g, "M-138 4C-150-30-110-60-60-66C0-74 70-60 118-20L160-34 150-6 164 16 116 6C60 14-90 14-138 4Z", "#9aa8c4"); K.el(g, -20, -18, 80, 20, "#c4cee0"); K.scatter(8, 10, -60, -56, 120, 30, (x, y) => K.el(g, x, y, 8, 5, "rgba(80,95,130,.4)")); K.at(g, -40, -10, 1, () => K.el(g, 0, 10, 14, 34, "#7c8cac"), 0.8 + sin(t * 2) * 0.12); K.disc(g, -118, -44, 34, "#a8b6d0"); K.el(g, -136, -32, 23, 17, "#dfe6f2"); K.el(g, -148, -42, 8, 6, "#2a2a3a"); K.eye(g, -122, -54, 8, t, 2); K.smile(g, -138, -30, 8, "#4a4a62", 3); for (const w of [-5, 2, 9]) K.line(g, "#ffffff", 2, [-136, -30 + w * 0.4, -168, -30 + w]); });
  pinguino(g, t, 1480, 872 + b, 1.05, 5, { bufanda: "#5a8cff" });
  // Pingüino de panza al agua
  const s = (t * 0.22 + 0.42) % 1; K.at(g, 760 + s * 160, 880 - sin(s * PI) * 120, 0.9, () => pinguino(g, t, 0, 60, 1, 6), 1.2 + s * 1.1); if (s > 0.86) for (let i = 0; i < 9; i++) K.disc(g, 920 + (i - 4) * 13, 890 - sin((s - 0.86) * 20 + i) * 30, 6, "#e8f8ff");
  tempano(g, t, 850, 956, 150, 34);
  K.sparkles(g, t, 114, 24, 60, 780, 1480, 200, "#ffffff", 13); K.snow(g, t, 115, 130, 5);
};

const globo = (g, t, x, y, s, [a, b, c], k, gente) => K.at(g, x + sin(t * 0.4 + k) * 18, y + sin(t * 0.7 + k * 2) * 16, s, () => {
  const forma = () => { g.beginPath(); g.moveTo(-26, 104); g.bezierCurveTo(-60, 60, -122, 30, -122, -34); g.bezierCurveTo(-122, -100, -66, -142, 0, -142); g.bezierCurveTo(66, -142, 122, -100, 122, -34); g.bezierCurveTo(122, 30, 60, 60, 26, 104); g.closePath(); };
  g.save(); forma(); g.clip(); K.box(g, -130, -150, 260, 270, a);
  for (const [w, col] of [[96, b], [66, a], [34, b]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-26 * w / 122, 108); g.bezierCurveTo(-60 * w / 122, 60, -w, 30, -w, -34); g.bezierCurveTo(-w, -104, -w * 0.5, -142, 0, -142); g.bezierCurveTo(w * 0.5, -142, w, -104, w, -34); g.bezierCurveTo(w, 30, 60 * w / 122, 60, 26 * w / 122, 108); g.fill(); }
  g.fillStyle = c; g.beginPath(); g.moveTo(-130, -14); for (let i = 0; i <= 13; i++) g.lineTo(-130 + i * 20, i % 2 ? -44 : -14); for (let i = 13; i >= 0; i--) g.lineTo(-130 + i * 20, i % 2 ? -20 : 10); g.fill();
  K.box(g, -130, -150, 260, 270, K.rg(g, -44, -76, 10, 190, "#ffffff66", "#ffffff00", "#2a104055")); g.restore();
  for (const d of [-26, -9, 9, 26]) K.line(g, "#5a3c44", 2.6, [d, 102, d * 0.92, 142]);
  K.glow(g, 0, 116, 42 + sin(t * 9 + k) * 6, "#ffc04a", 0.95); K.el(g, 0, 116, 6, 13 + sin(t * 12 + k) * 3, "#fff4b0");
  if (gente) for (const [i, [px, skin, hair, shirt]] of gente.entries()) { K.disc(g, px, 128, 12, hair); K.disc(g, px, 131, 10.6, skin); for (const d of [-1, 1]) K.disc(g, px + d * 3.6, 130, 1.7, "#2a1a2e"); K.smile(g, px, 133, 3, "#5a2a2a", 1.6); K.rr(g, px - 10, 140, 20, 16, 5, shirt); const m = -0.9 + sin(t * 6 + i * 2 + k) * 0.4; K.line(g, shirt, 5, [px + (i ? 8 : -8), 144, px + (i ? 1 : -1) * (8 + cos(m) * 17), 144 + sin(m) * 17]); }
  K.rr(g, -30, 144, 60, 42, 8, "#a86a3c"); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) K.box(g, -28 + i * 10 + (r % 2) * 4, 152 + r * 8, 6, 4, "#8a5230"); K.rr(g, -34, 140, 68, 10, 5, "#c88a50");
});
const globos = (g, t) => {
  K.sky(g, ["#4a78dc", "#a8a4ec", "#ffb8b0", "#ffe4a8"], 0, 660);
  K.glow(g, 830, 560, 480, "#fff0b0", 0.9); K.disc(g, 830, 560, 104, "#fff6cc");
  K.clouds(g, t, 122, 8, 50, 330, "#fff0ec", "#e8b8cc", 9); K.flock(g, t, 123, 9, 300, 130, "#6a4a6a", 38);
  K.layer(g, "globos", (c) => {
    K.peaks(c, 690, [[180, 430, 280], [520, 470, 240], [1130, 400, 320], [1470, 440, 280]], "#a48cc4", "#8c74b0", "#fbeef4");
    K.hills(c, 660, 70, "#8aa88c", 124, 260); K.hills(c, 705, 50, "#78a468", 125, 300);
    const f = ["#a4d060", "#f0cc54", "#7cba52", "#e8a050", "#c4e07a", "#d88a54", "#8cc85c"], R = K.rng(126);
    // Campos en perspectiva, con surcos
    for (let r = 0; r < 6; r++) { const y0 = 712 + r * r * 8.2 + r * 8, y1 = 712 + (r + 1) ** 2 * 8.2 + (r + 1) * 8, k0 = 0.55 + r * 0.17, k1 = 0.55 + (r + 1) * 0.17; for (let i = -9; i < 9; i++) { const a = i * 190, col = f[floor(R() * 7)]; K.poly(c, col, [800 + a * k0, y0, 800 + (a + 190) * k0, y0, 800 + (a + 190) * k1, y1 + 1, 800 + a * k1, y1 + 1]); if (R() < 0.62) for (let j = 1; j < 9; j++) K.line(c, "rgba(70,90,30,.2)", 1.5 + r * 0.5, [800 + (a + j * 21) * k0, y0 + 2, 800 + (a + j * 21) * k1, y1 - 2]); } }
    // Río
    c.fillStyle = K.lg(c, 0, 700, 0, H, "#ffe0b8", "#6ac0e0", "#3a94c4"); c.beginPath(); c.moveTo(912, 708); c.bezierCurveTo(1010, 740, 800, 770, 940, 820); c.bezierCurveTo(1080, 868, 900, 920, 1060, H); c.lineTo(1290, H); c.bezierCurveTo(1090, 910, 1210, 850, 1040, 806); c.bezierCurveTo(910, 768, 1080, 736, 932, 708); c.fill();
    // Pueblito
    for (const [x, y, s, col] of [[300, 800, 0.9, "#fff4e0"], [370, 812, 1, "#ffe0b8"], [440, 798, 0.86, "#fff4e0"], [250, 818, 1, "#f8d0b0"], [330, 836, 1.1, "#fff8ec"]]) { K.box(c, x - 26 * s, y - 34 * s, 52 * s, 36 * s, col); K.box(c, x + 8 * s, y - 34 * s, 18 * s, 36 * s, "rgba(90,40,60,.12)"); K.poly(c, "#e0644c", [x - 32 * s, y - 32 * s, x, y - 62 * s, x + 32 * s, y - 32 * s]); K.box(c, x - 6 * s, y - 18 * s, 12 * s, 20 * s, "#7a4a3a"); K.box(c, x - 20 * s, y - 25 * s, 9 * s, 9 * s, "#6a9ac4"); }
    K.box(c, 398, 730, 24, 60, "#fff4e0"); K.poly(c, "#e0644c", [392, 732, 410, 690, 428, 732]);
    for (let i = 0; i < 64; i++) { const y = 726 + (i / 64) ** 1.3 * 250, s = 0.3 + (y - 720) / 330, x = R() * W; if ((x > 860 && x < 1240) || (x > 220 && x < 480 && y < 850)) continue; K.el(c, x, y + 20 * s, 26 * s, 6 * s, "rgba(40,60,20,.25)"); K.box(c, x - 3 * s, y, 6 * s, 22 * s, "#7a5038"); K.ball(c, x, y - 10 * s, 24 * s, 27 * s, "#a0dc70", "#58a44c", "#3c803c"); }
  });
  K.scatter(127, 26, 900, 730, 260, 250, (x, y, R, i) => K.alpha(g, 0.35 + 0.35 * sin(t * 2 + i * 2), () => K.line(g, "#ffffff", 3, [x, y, x + 16, y])));
  // Molino y vacas
  K.poly(g, "#fff4e4", [1370, 860, 1386, 730, 1434, 730, 1450, 860]); K.poly(g, "#e4d0bc", [1418, 730, 1434, 730, 1450, 860, 1424, 860]); K.poly(g, "#c8503f", [1376, 734, 1410, 690, 1444, 734]); K.rr(g, 1398, 818, 24, 42, 11, "#7a4a3a"); for (let k = 0; k < 4; k++) K.at(g, 1410, 736, 1, () => { K.line(g, "#7a4a3a", 5, [0, 0, 0, -92]); K.box(g, 3, -92, 21, 70, "#fffaf0"); for (let j = 0; j < 4; j++) K.box(g, 3, -84 + j * 18, 21, 2, "#c8a88c"); }, t * 0.8 + k * PI / 2 + 0.4); K.disc(g, 1410, 736, 8, "#5a3428");
  for (const [x, y, s, f] of [[620, 900, 0.9, 1], [720, 930, 1.05, -1], [1330, 940, 0.95, 1]]) K.at(g, x, y, s, () => { K.el(g, 0, 26, 48, 7, "rgba(40,60,20,.25)"); for (const a of [-26, -14, 16, 28]) K.box(g, a - 4, 4, 9, 22, "#fff8f0"); K.rr(g, -36, -24, 74, 38, 16, "#ffffff"); K.el(g, -14, -10, 15, 11, "#5a4040"); K.el(g, 18, -2, 12, 9, "#5a4040"); K.rr(g, 28, -38, 30, 28, 11, "#ffffff"); K.el(g, 52, -18, 12, 9, "#ffb8b8"); K.disc(g, 42, -28, 3, "#2a1a1a"); K.el(g, 28, -34, 9, 5, "#5a4040", -0.4); K.curve(g, "#5a4040", 3, -36, -14, -52, -6, -48, 10 + sin(t * 3 + x) * 5); }, 0, f);
  const P = ["#f0c4a0", "#c88e68", "#8a5a40"];
  globo(g, t, 1330, 270, 1.72, ["#f0584c", "#fff2dc", "#ffc84a"], 0, [[-13, P[0], "#8a4a2a", "#5a9aff"], [13, P[1], "#2a1c1c", "#ffd24a"]]);
  globo(g, t, 330, 250, 1.46, ["#2aa4c4", "#ffd85c", "#f0584c"], 1, [[-13, P[2], "#1c1414", "#ff8ab0"], [13, P[0], "#d8a050", "#5ac08a"]]);
  globo(g, t, 806, 190, 1.06, ["#9a62d4", "#ffb4cc", "#fff2dc"], 2, [[0, P[1], "#3a2420", "#ffd24a"]]);
  globo(g, t, 590, 470, 0.66, ["#ff9a3a", "#7a4aa4", "#ffe08a"], 3, [[0, P[0], "#4a2c22", "#e5484d"]]); globo(g, t, 1040, 440, 0.6, ["#3cb882", "#fff6dc", "#ff8a6a"], 4, [[0, P[2], "#1c1414", "#fff"]]); globo(g, t, 96, 540, 0.5, ["#ff7aa4", "#fff2dc", "#8a62d4"], 5); globo(g, t, 1530, 560, 0.42, ["#ffd24a", "#f0584c", "#fff"], 6);
  K.scatter(128, 70, 0, 940, W, 56, (x, y, R, i) => { const s = 0.8 + (y - 940) / 80; K.tuft(g, x, y + 10, 22 * s, "#5c9a40", sin(t * 1.6 + x) * 4); if (i % 2) K.flower(g, x, y - 12 * s, 6.5 * s, ["#ff6b8a", "#fff4e8", "#ffd24a", "#b48aff"][i % 4]); });
};
export default { araucarias, arrecife, antartica, globos };
