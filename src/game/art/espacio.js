import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max } = K;

const fondo = (g, t, id, list, seed, nebulas) => {
  K.layer(g, id, (c) => {
    K.sky(c, list);
    K.scatter(seed, 26, 0, 0, W, H * 0.8, (x, y, R, i) => K.glow(c, x, y, 120 + R() * 260, nebulas[i % nebulas.length], 0.16 + R() * 0.16));
    K.stars(c, 0, seed + 1, 420);
  });
  K.stars(g, t, seed + 2, 90);
  const p = (t * 0.22 + 0.15) % 1, x = 200 + p * 1300, y = 60 + p * 380;
  K.alpha(g, sin(p * PI), () => { K.line(g, "rgba(255,255,255,.5)", 4, [x - 160, y - 47, x, y]); K.line(g, "#fff", 6, [x - 60, y - 17, x, y]); });
};
const planeta = (g, x, y, r, colors, seed, ring, t = 0) => {
  const aro = (from, to) => { for (const [k, c, w] of [[1.55, ring, 0.13], [1.8, "#ffffff", 0.035], [2, ring, 0.07]]) { g.strokeStyle = c; g.lineWidth = r * w; g.beginPath(); g.ellipse(x, y, r * k, r * k * 0.28, -0.3, from, to); g.stroke(); } };
  K.glow(g, x, y, r * 1.7, colors[0], 0.45);
  if (ring) aro(PI, TAU);
  g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
  K.box(g, x - r, y - r, r * 2, r * 2, colors[1]);
  K.scatter(seed, 14, x - r, y - r, r * 2, r * 2, (px, py, R, i) => K.el(g, K.loop(px - x + r + t * 8, r * 2.6) + x - r * 1.3, py, r * (0.3 + R() * 0.8), r * (0.06 + R() * 0.12), colors[i % 2 ? 0 : 2], 0.1));
  K.box(g, x - r, y - r, r * 2, r * 2, K.rg(g, x - r * 0.45, y - r * 0.45, r * 0.1, r * 1.65, "rgba(255,255,255,.35)", "rgba(255,255,255,0)", "rgba(8,4,40,.7)"));
  g.restore();
  if (ring) aro(0, PI);
};
const astro = (g, t, x, y, s, rot, visor = "#3a5ad0") => K.at(g, x, y, s, () => {
  const w = sin(t * 2.4) * 0.3;
  K.rr(g, -115, -40, 230, 170, 40, "#b8c0d8");
  for (const d of [-1, 1]) { K.line(g, "#dfe4f2", 62, [d * 45, 130, d * 70, 210, d * 78, 250]); K.rr(g, d * 82 - 48, 232, 96, 52, 22, "#8890ac"); }
  K.line(g, "#e8ecf8", 58, [-70, 20, -150, 60, -185, 0 + sin(t * 1.5) * 16]); K.disc(g, -188, -5 + sin(t * 1.5) * 16, 38, "#8890ac");
  K.line(g, "#e8ecf8", 58, [70, 10, 150, -10, 165 + w * 60, -105]); K.disc(g, 167 + w * 66, -116, 40, "#8890ac");
  K.ball(g, 0, 60, 105, 115, "#ffffff", "#e8ecf8", "#aab2cc");
  K.rr(g, -55, 30, 110, 80, 14, "#c4cbe0");
  ["#ff5d6c", "#ffd24a", "#4ad87a"].forEach((c, i) => { K.disc(g, -30 + i * 30, 52, 10, c); K.glow(g, -30 + i * 30, 52, 26, c, 0.4 + 0.4 * sin(t * 4 + i * 2)); });
  K.box(g, -38, 76, 76, 14, "#3a4468"); K.box(g, -38, 76, 30 + 40 * abs(sin(t)), 14, "#5ad8ff");
  K.ball(g, 0, -105, 130, 120, "#ffffff", "#e8ecf8", "#aab2cc");
  K.el(g, 0, -100, 100, 86, K.lg(g, -80, -180, 80, -20, "#8ad8ff", visor, "#1a1c58"));
  K.curve(g, "rgba(255,255,255,.75)", 16, -72, -112, -62, -168, -8, -172); K.disc(g, -72, -85, 9, "rgba(255,255,255,.8)");
  for (const d of [-1, 1]) K.eye(g, d * 34, -100, 15, t, 1, "#fff6e0"); K.smile(g, 0, -68, 18, "#fff6e0", 6); K.cheeks(g, 0, -72, 58, 15);
  K.line(g, "#8890ac", 8, [70, -205, 95, -255]); K.disc(g, 96, -260, 14, "#ff5d6c"); K.glow(g, 96, -260, 40, "#ff5d6c", 0.5 + 0.5 * sin(t * 5));
}, rot);
const nave = (g, t, x, y, s, rot = 0) => K.at(g, x, y, s, () => {
  const f = 1 + sin(t * 30) * 0.08 + sin(t * 17) * 0.06;
  K.glow(g, 0, 270, 240, "#ffb03a", 0.8);
  for (const [w, len, c] of [[82, 260, "#ff5d2a"], [56, 190, "#ffb03a"], [30, 115, "#fff6c0"]]) K.sp(g, `M${-w} 175Q0 ${175 + len * 2 * 0.99} ${w} 175Z`, c);
  g.save(); g.translate(0, 175); g.scale(1, f); K.poly(g, "rgba(255,240,170,.75)", [-24, 0, 24, 0, 0, 120]); g.restore();
  for (const d of [-1, 1]) K.sp(g, `M${d * 90} 20C${d * 200} 60 ${d * 205} 160 ${d * 190} 230L${d * 80} 150Z`, "#e5484d");
  K.sp(g, "M0-300C90-230 125-90 112 80L90 175H-90L-112 80C-125-90-90-230 0-300Z", K.lg(g, -110, 0, 110, 0, "#ffffff", "#e8ecf8", "#9aa4c4"));
  K.sp(g, "M0-300C45-265 75-220 90-175H-90C-75-220-45-265 0-300Z", "#e5484d");
  K.disc(g, 0, -60, 68, "#c0c8e0"); K.disc(g, 0, -60, 52, K.lg(g, -40, -100, 40, -20, "#a8e8ff", "#2a4ab0"));
  K.disc(g, -18, -80, 12, "rgba(255,255,255,.7)");
  K.box(g, -100, 85, 200, 22, "#3a6ad0"); K.box(g, -66, 150, 132, 34, "#5a6480");
  K.sp(g, "M-10 80C-14 150-14 190 0 235C14 190 14 150 10 80Z", "#c83a44");
  for (let k = -3; k <= 3; k++) K.disc(g, k * 26, 96, 4, "#fff");
}, rot);

const astronauta = (g, t) => {
  fondo(g, t, "astronauta", ["#0a0a34", "#241458", "#4a1e6e"], 101, ["#ff5fc8", "#5f7bff", "#38d8f0"]);
  planeta(g, 250, 250, 130, ["#ffb86a", "#e0704a", "#8a3a6a"], 102, "#ffd9a0", t);
  g.save(); g.beginPath(); g.arc(800, 1900, 1150, 0, TAU); g.clip();
  K.box(g, 0, 700, W, 300, K.lg(g, 0, 750, 0, H, "#4ab0f0", "#1c5ab0"));
  K.scatter(103, 22, -100, 770, W + 200, 230, (x, y, R) => K.cloud(g, K.loop(x + t * 14, W + 300) - 150, y, 0.5 + R(), "#4ac878"));
  K.scatter(104, 26, -100, 750, W + 200, 260, (x, y, R) => K.alpha(g, 0.75, () => K.cloud(g, K.loop(x + t * 26, W + 300) - 150, y, 0.35 + R() * 0.5, "#ffffff")));
  g.restore();
  g.strokeStyle = "rgba(150,220,255,.6)"; g.lineWidth = 18; g.beginPath(); g.arc(800, 1900, 1158, PI, TAU); g.stroke();
  K.scatter(105, 9, 0, 0, W, 700, (px, py, R, i) => K.at(g, px + sin(t * 0.4 + i) * 20, py + cos(t * 0.5 + i) * 20, 0.4 + R() * 0.8, () => { K.ball(g, 0, 0, 34, 27, "#cdb8c8", "#8a7090", "#4a3a5a"); K.disc(g, -8, -5, 8, "#5a4668"); K.disc(g, 12, 8, 5, "#5a4668"); }, t * 0.3 + i));
  const y = 430 + sin(t * 0.9) * 26, x = 820 + sin(t * 0.5) * 30;
  K.curve(g, "#d0d6ea", 16, x - 40, y + 130, 420, 780 + sin(t) * 30, 160, 640);
  astro(g, t, x, y, 1.3, sin(t * 0.6) * 0.09 - 0.12);
  K.at(g, 1300, 330 + sin(t * 1.2) * 20, 1, () => { for (const d of [-1, 1]) { K.box(g, d > 0 ? 40 : -160, -36, 120, 72, "#2a4ab0"); for (let k = 0; k < 4; k++) K.line(g, "#8ab0ff", 3, [(d > 0 ? 40 : -160) + k * 40, -36, (d > 0 ? 40 : -160) + k * 40, 36]); } K.rr(g, -42, -52, 84, 104, 18, "#f2c65a"); K.disc(g, 0, -68, 24, "#dfe4f2"); K.disc(g, 0, 0, 16, "#1a1c58"); K.glow(g, 0, -92, 30, "#ff5d6c", 0.5 + 0.5 * sin(t * 6)); }, 0.25 + sin(t * 0.4) * 0.1);
  K.sparkles(g, t, 106, 20, 0, 0, W, 650);
};

const cohete = (g, t) => {
  K.sky(g, ["#141450", "#3a2a78", "#b85a8a", "#ff9a6a", "#ffd08a"]);
  K.stars(g, t, 111, 200, 0, 0, W, 460);
  planeta(g, 1350, 210, 92, ["#c8a8ff", "#8a6ae0", "#4a3a9a"], 112, "#ffd0f0", t);
  K.disc(g, 230, 190, 60, "#fff4d0"); K.disc(g, 206, 176, 52, "#2a2066");
  K.peaks(g, 830, [[180, 520, 300], [1420, 480, 340], [1050, 640, 240]], "#8a4a7a", "#6e3a6c");
  K.hills(g, 830, 40, "#5a2e5e", 113);
  const b = t ? sin(t * 40) * 3 : 0;
  for (let i = 0; i < 26; i++) { const p = (t * 0.4 + i / 26) % 1, d = i % 2 ? 1 : -1; K.alpha(g, 0.85 * (1 - p * 0.75), () => K.disc(g, 780 + d * p * (260 + (i % 5) * 70), 870 - (i % 4) * 36 - p * 90, 46 + p * 90, ["#fff0e0", "#f6c8b8", "#e0a8bc"][i % 3])); }
  for (let i = 0; i < 9; i++) K.disc(g, 780 + sin(i * 2) * 60, 660 + i * 30 + sin(t * 5 + i) * 8, 40 + i * 12, ["#fff0d0", "#ffd0a8"][i % 2]);
  nave(g, t, 780 + b, 370 + sin(t * 1.4) * 14, 1.25);
  K.box(g, 1010, 280, 26, 610, "#c2404a"); K.box(g, 1100, 280, 26, 610, "#c2404a");
  for (let y = 290; y < 870; y += 58) { K.line(g, "#e5606a", 8, [1023, y, 1113, y + 58]); K.line(g, "#e5606a", 8, [1113, y, 1023, y + 58]); K.box(g, 1010, y - 5, 116, 10, "#a8323e"); }
  K.box(g, 955, 420, 70, 20, "#8890ac"); K.box(g, 955, 600, 70, 20, "#8890ac");
  K.glow(g, 1068, 265, 60, "#ff5d6c", 0.5 + 0.5 * sin(t * 4)); K.disc(g, 1068, 270, 14, "#ffd0d0");
  K.box(g, 520, 880, 620, 40, "#4a4468"); for (let x = 540; x < 1120; x += 60) K.poly(g, "#ffd24a", [x, 880, x + 30, 880, x + 10, 920, x - 20, 920]);
  K.hills(g, 940, 30, "#3a2048", 114);
  K.rr(g, 120, 760, 250, 160, 16, "#e8e0f4"); K.poly(g, "#e5484d", [100, 770, 245, 700, 390, 770]);
  K.windows(g, 148, 800, 4, 2, 40, 38, 15, 18, t, 115, "#ffe28a", "#5a6aa8");
  K.line(g, "#dfe4f2", 10, [330, 720, 330, 640]); K.at(g, 330, 640, 1, () => { g.fillStyle = "#dfe4f2"; g.beginPath(); g.ellipse(0, 0, 70, 30, 0, 0, PI); g.fill(); K.line(g, "#8890ac", 6, [0, 10, 0, -30]); K.disc(g, 0, -34, 9, "#ff5d6c"); }, -0.5 + sin(t * 0.6) * 0.35);
  for (const [x, s] of [[470, 1], [1210, 0.9], [1290, 0.75]]) K.at(g, x, 920, s, () => { K.rr(g, -18, -60, 36, 62, 14, "#ffb03a"); K.disc(g, 0, -74, 20, "#fff"); K.disc(g, 0, -74, 13, "#3a5ad0"); K.line(g, "#ffb03a", 10, [14, -46, 40, -70 + sin(t * 6 + x) * 16]); });
  K.sparkles(g, t, 116, 36, 480, 700, 620, 200, "#fff2b0", 14);
};

const sistemasolar = (g, t) => {
  fondo(g, t, "sistemasolar", ["#070726", "#141048", "#26104e"], 121, ["#5f7bff", "#a85fff", "#ff5fa8"]);
  const cx = 800, cy = 500;
  const orbits = [[190, "#c9b8b0", 24, 0.55, 0.6], [268, "#f2c068", 38, 0.42, 2.4], [350, "#4ab0f0", 46, 0.34, 3.9], [430, "#e5684a", 34, 0.28, 0.2], [540, "#e8b888", 82, 0.17, 5.2], [650, "#f2d488", 64, 0.13, 1.9], [736, "#8ae0e0", 48, 0.09, 4.6], [800, "#5a7af0", 46, 0.07, 3.1]];
  for (const [r] of orbits) { g.strokeStyle = "rgba(190,200,255,.22)"; g.lineWidth = 3; g.setLineDash([12, 12]); g.beginPath(); g.ellipse(cx, cy, r, r * 0.6, 0, 0, TAU); g.stroke(); }
  g.setLineDash([]);
  K.glow(g, cx, cy, 330, "#ffb03a", 0.9);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + t * 0.12, l = 175 + sin(t * 2 + i * 3) * 18 + (i % 2) * 24; K.poly(g, i % 2 ? "#ff8a2a" : "#ffb03a", [cx + cos(a - 0.12) * 108, cy + sin(a - 0.12) * 108, cx + cos(a) * l, cy + sin(a) * l, cx + cos(a + 0.12) * 108, cy + sin(a + 0.12) * 108]); }
  K.ball(g, cx, cy, 118, 118, "#fff6c0", "#ffc43a", "#ff8a1f");
  for (const d of [-1, 1]) K.eye(g, cx + d * 40, cy - 14, 17, t, 0); K.smile(g, cx, cy + 24, 30, "#8a3a10", 8); K.cheeks(g, cx, cy + 24, 68, 20);
  orbits.map(([r, c, size, v, ph], i) => ({ i, c, size, x: cx + cos(ph + t * v) * r, y: cy + sin(ph + t * v) * r * 0.6 })).sort((a, b) => a.y - b.y).forEach((p) => {
    planeta(g, p.x, p.y, p.size, [c2(p.c), p.c, "#5a3a6a"], 122 + p.i, p.i === 5 ? "#e8d0a0" : null, t);
    if (p.i === 2) { K.disc(g, p.x - 7, p.y - 8, 11, "#4ac878"); K.disc(g, p.x + 9, p.y + 9, 8, "#4ac878"); K.disc(g, p.x + cos(t * 2) * 50, p.y + sin(t * 2) * 20, 9, "#e8e8f0"); }
    if (p.i !== 5) { for (const d of [-1, 1]) K.eye(g, p.x + d * p.size * 0.32, p.y - p.size * 0.05, max(3.5, p.size * 0.13), t, p.i); K.smile(g, p.x, p.y + p.size * 0.28, p.size * 0.2, "#2a1a2e", max(2.5, p.size * 0.07)); }
  });
  K.scatter(123, 130, 0, 0, W, H, (x, y, R, i) => { const a = (i / 130) * TAU + t * 0.1; K.disc(g, cx + cos(a) * (484 + R() * 26), cy + sin(a) * (290 + R() * 16), 2 + R() * 4, "#a898b8"); });
  K.at(g, 160 + ((t * 40) % 300), 870 - ((t * 14) % 100), 0.3, (c) => nave(c, t, 0, 0, 1), 1.1);
  K.sparkles(g, t, 124, 18, 0, 0, W, H);
};
const c2 = (c) => (c === "#4ab0f0" ? "#a8e0ff" : "#fff0d0");

const cupula = (g, t, x, y, r, seed) => {
  g.fillStyle = K.rg(g, x - r * 0.3, y - r * 0.5, r * 0.1, r * 1.2, "rgba(230,250,255,.55)", "rgba(90,180,255,.3)", "rgba(60,90,200,.55)");
  g.beginPath(); g.ellipse(x, y, r, r * 0.9, 0, PI, TAU); g.fill();
  K.scatter(seed, floor(r / 20), x - r * 0.65, y - r * 0.28, r * 1.3, r * 0.2, (px, py, R, i) => K.ball(g, px, py + sin(t + i) * 2, 22 + R() * 16, 26 + R() * 14, "#b8f08a", "#4ab860", "#2a7a4a"));
  g.strokeStyle = "#dfe8ff"; g.lineWidth = 6; for (const k of [0.33, 0.7, 1]) { g.beginPath(); g.ellipse(x, y, r * k, r * 0.9, 0, PI, TAU); g.stroke(); }
  g.beginPath(); g.ellipse(x, y - r * 0.45, r * 0.87, r * 0.12, 0, 0, PI); g.stroke();
  K.curve(g, "rgba(255,255,255,.8)", 10, x - r * 0.75, y - r * 0.25, x - r * 0.68, y - r * 0.68, x - r * 0.28, y - r * 0.76);
  K.rr(g, x - r - 14, y - 10, r * 2 + 28, 40, 16, "#b8c0d8"); K.windows(g, x - r + 14, y + 2, floor((r * 2) / 44), 1, 22, 14, 22, 0, t, seed + 1, "#8ae8ff", "#ffe28a");
};
const suelo = (g, seed, y, a, b, hole, light) => {
  K.hills(g, y, 70, a, seed); K.hills(g, y + 110, 46, b, seed + 1);
  K.scatter(seed + 2, 26, 0, y + 10, W, H - y - 20, (x, py, R) => { const r = 14 + R() * R() * 60; K.el(g, x, py, r, r * 0.34, light); K.el(g, x, py + r * 0.06, r * 0.86, r * 0.27, hole); });
  K.pebbles(g, seed + 3, 110, 0, y + 20, W, H - y - 20, [light, hole], 9);
};
const baselunar = (g, t) => {
  fondo(g, t, "baselunar", ["#04041c", "#0e0c36", "#1c1a52"], 131, ["#3f5bd0", "#6a3fb0"]);
  K.glow(g, 1300, 220, 300, "#5ab8ff", 0.7);
  planeta(g, 1300, 220, 150, ["#4ac878", "#2a7ae0", "#ffffff"], 132, null, t);
  K.peaks(g, 700, [[150, 470, 280], [620, 540, 260], [1120, 500, 320], [1530, 560, 220]], "#6a6a92", "#4c4c74");
  suelo(g, 133, 700, "#9a9ab8", "#7c7c9e", "#66668a", "#c4c4dc");
  K.line(g, "#b8c0d8", 40, [430, 720, 680, 740, 1000, 720]);
  cupula(g, t, 390, 710, 215, 134); cupula(g, t, 1040, 700, 170, 136); cupula(g, t, 720, 735, 108, 138);
  K.line(g, "#c4cbe0", 12, [180, 700, 180, 430]); for (let y = 450; y < 700; y += 40) K.line(g, "#c4cbe0", 4, [160, y + 30, 200, y]);
  K.glow(g, 180, 420, 70, "#ff5d6c", 0.5 + 0.5 * sin(t * 4)); K.disc(g, 180, 420, 16, "#ff8a94");
  for (let k = 0; k < 3; k++) { const p = (t * 0.5 + k / 3) % 1; g.strokeStyle = `rgba(255,120,140,${1 - p})`; g.lineWidth = 5; g.beginPath(); g.arc(180, 420, 24 + p * 100, -PI * 0.85, -PI * 0.15); g.stroke(); }
  for (const [x, y] of [[1330, 720], [1470, 735]]) { K.box(g, x - 6, y - 60, 12, 90, "#8890ac"); K.at(g, x, y - 80, 1, () => { K.box(g, -62, -34, 124, 68, "#2a4ab0"); for (let k = 1; k < 4; k++) K.box(g, -62 + k * 31, -34, 4, 68, "#8ab0ff"); K.box(g, -62, -2, 124, 4, "#8ab0ff"); }, -0.35 + sin(t * 0.3) * 0.08); }
  const salto = (ph, a = 90) => abs(sin(t * 1.3 + ph)) * a;
  K.el(g, 560, 912, 90, 14, "rgba(20,20,50,.35)"); astro(g, t, 560, 800 - salto(0), 0.4, sin(t) * 0.1);
  astro(g, t + 2, 880, 850 - salto(1.4, 60), 0.3, -0.05, "#e07a3a");
  const rx = 1180 + sin(t * 0.4) * 120;
  K.at(g, rx, 880, 1, () => { K.rr(g, -110, -70, 220, 62, 20, "#f2c65a"); K.rr(g, -40, -130, 100, 66, 30, "rgba(150,220,255,.8)"); K.disc(g, 10, -96, 20, "#fff"); K.line(g, "#8890ac", 6, [-80, -70, -95, -150]); K.disc(g, -96, -154, 10, "#ff5d6c"); for (const x of [-80, 0, 80]) { K.disc(g, x, 8, 34, "#3a3a58"); K.disc(g, x, 8, 15, "#c4cbe0"); K.line(g, "#c4cbe0", 4, [x - cos(t * 3) * 26, 8 - sin(t * 3) * 26, x + cos(t * 3) * 26, 8 + sin(t * 3) * 26]); } K.glow(g, 130, -44, 60, "#fff4b0", 0.8); });
  K.at(g, 300, 870, 1, () => { K.line(g, "#e8ecf8", 8, [0, 40, 0, -170]); g.fillStyle = "#e5484d"; g.beginPath(); g.moveTo(4, -170); for (let k = 1; k <= 8; k++) g.lineTo(4 + k * 17, -170 + sin(t * 4 + k * 0.8) * 9); for (let k = 8; k >= 0; k--) g.lineTo(4 + k * 17, -88 + sin(t * 4 + k * 0.8) * 9); g.fill(); K.sparkle(g, 66, -130 + sin(t * 4 + 4) * 9, 30, "#fff"); });
};

const marte = (g, t) => {
  K.sky(g, ["#3a1a4a", "#a8486a", "#f29a6a", "#ffd0a0"], 0, 700);
  K.stars(g, t, 141, 110, 0, 0, W, 260);
  K.glow(g, 1220, 320, 260, "#fff0d8", 0.9); K.disc(g, 1220, 320, 52, "#fff6e8");
  K.disc(g, 300 + sin(t * 0.2) * 40, 160, 30, "#e8c0b0"); K.disc(g, 520, 250, 17, "#d8a8a0");
  K.clouds(g, t, 142, 5, 120, 240, "rgba(255,200,180,.45)", undefined, 6);
  K.peaks(g, 700, [[300, 330, 520], [1150, 470, 380]], "#b8605a", "#984a52", "#f4c0a0");
  for (const [x, w, y] of [[40, 200, 520], [640, 150, 560], [1380, 240, 500]]) { K.poly(g, "#a04a48", [x - 30, 720, x, y, x + w, y, x + w + 40, 720]); K.box(g, x, y, w, 18, "#d0786a"); for (let k = 1; k < 5; k++) K.line(g, "#8a3a42", 7, [x - 8, y + k * 40, x + w + 10, y + k * 40 + 8]); }
  K.hills(g, 700, 40, "#c8643a", 143); K.hills(g, 800, 50, "#b5532f", 144); K.hills(g, 920, 40, "#94401f", 145);
  K.scatter(146, 46, 0, 720, W, 280, (x, y, R, i) => { const r = 8 + R() * R() * 52; K.el(g, x, y + r * 0.4, r * 1.1, r * 0.3, "rgba(70,20,10,.3)"); K.ball(g, x, y, r, r * 0.7, "#e8956a", "#a84a30", "#6e2a1c"); });
  const x = 720 + sin(t * 0.3) * 150, salta = (k) => sin(t * 6 + k) * (t ? 4 : 0);
  for (let i = 0; i < 12; i++) { const p = (t * 0.8 + i / 12) % 1; K.alpha(g, 0.6 * (1 - p), () => K.disc(g, x - 260 - p * 200, 880 - p * 60 + (i % 3) * 12, 16 + p * 40, "#e8a078")); }
  K.at(g, x, 790, 1.25, () => {
    for (const [a, k] of [[-170, 0], [-10, 2], [160, 4]]) K.line(g, "#5a5470", 18, [0, -20, a * 0.7, 10, a, 60 + salta(k)]);
    for (const [a, k] of [[-175, 0], [-10, 2], [165, 4]]) { K.disc(g, a, 68 + salta(k), 58, "#342a3e"); K.disc(g, a, 68 + salta(k), 34, "#8890ac"); for (let j = 0; j < 6; j++) K.line(g, "#dfe4f2", 6, [a, 68 + salta(k), a + cos(t * 3 + j) * 30, 68 + salta(k) + sin(t * 3 + j) * 30]); }
    K.rr(g, -190, -100, 370, 90, 22, "#f4f0e8"); K.box(g, -190, -50, 370, 18, "#e07a3a"); K.rr(g, -200, -128, 260, 30, 8, "#2a4ab0"); for (let j = 0; j < 8; j++) K.box(g, -192 + j * 32, -124, 4, 22, "#8ab0ff");
    K.line(g, "#c4cbe0", 16, [105, -100, 120, -230]); K.at(g, 125, -255, 1, () => { K.rr(g, -55, -38, 110, 76, 20, "#f4f0e8"); K.disc(g, 8, 0, 27, "#2a2a4a"); K.eye(g, 14, 0, 18, t, 2, "#3a8ae0"); K.disc(g, -34, -16, 8, "#ff5d6c"); }, sin(t * 0.9) * 0.16);
    K.line(g, "#8890ac", 14, [180, -60, 250, -100 + sin(t * 1.5) * 20, 300, -30 + sin(t * 1.5) * 30]); K.disc(g, 302, -28 + sin(t * 1.5) * 30, 22, "#5a5470");
    K.line(g, "#c4cbe0", 6, [-150, -128, -180, -210]); K.at(g, -184, -218, 1, () => K.el(g, 0, 0, 38, 18, "#dfe4f2"), -0.5 + sin(t) * 0.3);
  });
  K.at(g, 1320, 270 + sin(t * 2) * 24, 1, () => { K.line(g, "#e8e4f0", 9, [-95, -30, 95, -30]); for (const d of [-95, 95]) K.el(g, d, -38, 70 * abs(cos(t * 26)) + 12, 8, "rgba(255,255,255,.8)"); K.rr(g, -42, -28, 84, 56, 14, "#e07a3a"); K.disc(g, 0, 2, 15, "#2a2a4a"); for (const d of [-30, 30]) K.line(g, "#e8e4f0", 6, [d, 26, d * 1.5, 56]); });
  K.fall(g, t, 147, 60, 8, 40, (px, py, i) => K.disc(g, px, py, 2 + (i % 3), "rgba(255,210,180,.7)"), 0, 400, W, 600);
};

const estacion = (g, t) => {
  fondo(g, t, "estacion", ["#060620", "#14104a", "#2a1a62"], 151, ["#38a8f0", "#8a5fff", "#ff5fa8"]);
  g.save(); g.beginPath(); g.arc(1500, 1450, 850, 0, TAU); g.clip();
  K.box(g, 600, 560, 1000, 460, K.lg(g, 700, 600, 1500, 1000, "#5ac0f8", "#1c4aa0"));
  K.scatter(152, 24, 650, 660, 950, 320, (x, y, R) => K.cloud(g, x + sin(t * 0.1) * 40, y, 0.5 + R(), "#48b870"));
  K.scatter(153, 22, 600, 620, 1000, 360, (x, y, R) => K.alpha(g, 0.7, () => K.cloud(g, x + sin(t * 0.2 + x) * 50, y, 0.3 + R() * 0.6, "#ffffff")));
  g.restore();
  K.disc(g, 180, 190, 74, "#dcdcf0"); for (const [a, b, r] of [[160, 170, 18], [210, 210, 13], [150, 230, 9]]) K.disc(g, a, b, r, "#b4b4d0");
  K.at(g, 760, 440 + sin(t * 0.6) * 16, 1.1, () => {
    K.box(g, -620, -14, 1240, 28, "#8890ac"); for (let x = -600; x < 600; x += 46) K.line(g, "#c4cbe0", 4, [x, -13, x + 40, 13]);
    for (const x of [-520, -370, 370, 520]) for (const d of [-1, 1]) { const y = d < 0 ? -270 : 40; K.box(g, x - 62, y, 124, 230, "#24408a"); for (let k = 0; k < 8; k++) K.box(g, x - 58, y + 6 + k * 28, 116, 22, K.lg(g, x - 58, 0, x + 58, 0, "#3a68c8", sin(t * 0.8 + x + k * 0.4) > 0.6 ? "#a8d8ff" : "#4a80e0", "#2a50a8")); K.box(g, x - 3, y, 6, 230, "#f2c65a"); K.box(g, x - 4, d < 0 ? -40 : 14, 8, 26, "#c4cbe0"); }
    for (const y of [-165, 165]) { K.rr(g, -64, y - 90, 128, 180, 56, "#dfe4f2"); K.box(g, -64, y - 30, 128, 14, "#f2a84b"); K.disc(g, 0, y + 26, 26, "#1a2a68"); K.disc(g, -7, y + 19, 8, "#a8e0ff"); }
    K.rr(g, -270, -78, 540, 156, 70, K.lg(g, 0, -78, 0, 78, "#ffffff", "#d8dcec", "#9aa4c4"));
    for (const x of [-180, -60, 60, 180]) { K.disc(g, x, 0, 38, "#8890ac"); K.disc(g, x, 0, 29, "#ffe28a"); }
    K.disc(g, -60, 8, 17, "#8a5a3a"); K.disc(g, -60, -6, 13, "#f0c8a0"); for (const d of [-5, 5]) K.disc(g, -60 + d, -7, 2.5, "#2a1a2e"); K.disc(g, 60, 10, 15, "#4ac878"); K.disc(g, 60, -5, 11, "#f0c8a0");
    for (const x of [-120, 0, 120]) K.box(g, x - 4, -78, 8, 156, "#aab2cc");
    K.glow(g, 0, -262, 40, "#ff5d6c", 0.5 + 0.5 * sin(t * 5)); K.glow(g, 0, 262, 40, "#5aff9a", 0.5 + 0.5 * cos(t * 5));
  }, -0.08);
  const y = 790 + sin(t * 0.8) * 24;
  K.curve(g, "#d0d6ea", 7, 700, 540, 420, 620, 420, y);
  astro(g, t, 420, y, 0.48, sin(t * 0.5) * 0.25 + 0.2);
  K.at(g, 1350 - sin(t * 0.3) * 90, 180 + sin(t * 0.7) * 14, 1, (c) => nave(c, t, 0, 0, 0.36), -1.9);
  K.sparkles(g, t, 154, 22, 0, 0, W, H);
};

const platillo = (g, t) => {
  fondo(g, t, "platillo", ["#0a1440", "#1c2a70", "#3a5a8a"], 161, ["#38f0b0", "#5f7bff", "#a85fff"]);
  K.disc(g, 1330, 170, 80, "#f4f0d0"); K.disc(g, 1300, 150, 16, "#d8d4b0"); K.disc(g, 1350, 200, 24, "#d8d4b0");
  K.peaks(g, 780, [[250, 500, 350], [900, 580, 300], [1420, 520, 300]], "#2a3a6e", "#202c58");
  K.hills(g, 780, 60, "#234a5a", 162); K.scatter(163, 46, 0, 730, W, 110, (x, y, R) => K.pine(g, x, y, 60 + R() * 90, "#163848", t));
  K.hills(g, 880, 40, "#2a6a4a", 164);
  const x = 800 + sin(t * 0.6) * 90, y = 290 + sin(t * 1.3) * 22;
  K.poly(g, K.lg(g, 0, y, 0, 880, "rgba(160,255,200,.65)", "rgba(160,255,200,.08)"), [x - 90, y + 50, x + 90, y + 50, x + 300, 890, x - 300, 890]);
  for (let i = 0; i < 6; i++) { const p = (t * 0.4 + i / 6) % 1; g.strokeStyle = `rgba(220,255,230,${0.7 * p})`; g.lineWidth = 5; g.beginPath(); g.ellipse(x, 880 - p * 530, 290 - p * 200, 36 - p * 24, 0, 0, TAU); g.stroke(); }
  K.el(g, x, 890, 300, 46, "rgba(170,255,200,.45)");
  const vaca = 700 - ((sin(t * 0.7) + 1) / 2) * 190;
  K.at(g, x, vaca, 0.85, () => { for (const d of [-55, -20, 30, 62]) K.line(g, "#f4f0ea", 20, [d, 20, d + sin(t * 3 + d) * 10, 86]); K.ball(g, 0, 0, 100, 62, "#ffffff", "#f4f0ea", "#c8c0c8"); K.el(g, -30, -14, 32, 24, "#3a2a3a"); K.el(g, 40, 14, 26, 18, "#3a2a3a"); K.el(g, 110, -34, 46, 40, "#f4f0ea"); K.el(g, 122, -16, 32, 20, "#ffb0b8"); for (const d of [-1, 1]) { K.el(g, 108 + d * 44, -54, 20, 9, "#c8a090", d * 0.4); K.line(g, "#e8d0a0", 8, [108 + d * 16, -68, 108 + d * 24, -88]); K.eye(g, 108 + d * 14, -44, 7, t, 1); } K.disc(g, 114, -14, 4, "#a8606a"); K.disc(g, 132, -14, 4, "#a8606a"); K.curve(g, "#f4f0ea", 8, -96, -20, -140, -10, -128, 40 + sin(t * 4) * 14); }, sin(t * 0.9) * 0.14);
  K.at(g, x, y, 1.15, () => {
    g.fillStyle = "rgba(170,240,255,.55)"; g.beginPath(); g.ellipse(0, -40, 130, 120, 0, PI, TAU); g.fill();
    K.ball(g, 0, -60, 56, 62, "#d0ffb0", "#7ae05a", "#3a9a4a");
    for (const d of [-1, 1]) { K.el(g, d * 24, -68, 18, 25, "#1a1a3a", d * 0.3); K.disc(g, d * 20, -76, 6, "#fff"); K.line(g, "#7ae05a", 7, [d * 24, -112, d * 44, -150 + sin(t * 4 + d) * 6]); K.disc(g, d * 45, -154 + sin(t * 4 + d) * 6, 11, "#ff6fb0"); }
    K.smile(g, 0, -36, 18, "#1a5a2a", 5);
    K.curve(g, "rgba(255,255,255,.8)", 9, -105, -70, -85, -135, -20, -152);
    K.ball(g, 0, 0, 290, 78, "#f0f4ff", "#a8b4d8", "#56609a");
    K.el(g, 0, -34, 140, 22, "#8890c0"); K.el(g, 0, 50, 110, 24, "#56609a");
    for (let i = 0; i < 9; i++) { const c = ["#ff5d6c", "#ffd24a", "#5aff9a", "#5ad8ff"][(i + floor(t * 3)) % 4], px = -230 + i * 57.5, py = 14 + sin((i / 8) * PI) * 22; K.glow(g, px, py, 34, c, 0.8); K.disc(g, px, py, 14, c); }
  }, sin(t * 1.1) * 0.05);
  K.at(g, 300, 820, 1, () => { K.box(g, -110, -90, 220, 130, "#a84a4a"); K.poly(g, "#5a2a3a", [-130, -85, 0, -180, 130, -85]); for (const d of [-70, 30]) K.box(g, d, -50, 40, 44, "#ffe28a"); K.box(g, -18, -30, 36, 70, "#4a2a20"); });
  for (let k = 0; k < 12; k++) { K.line(g, "#c8a070", 10, [430 + k * 40, 940, 430 + k * 40, 880]); } K.line(g, "#c8a070", 8, [420, 900, 890, 900]);
  K.meadow(g, t, 165, 240, 890, 1000, ["#3a8a52", "#5ab86a"], ["#fff6d5", "#c9a8ff"]);
  K.scatter(166, 24, 0, 560, W, 360, (px, py, R, i) => K.glow(g, px + sin(t + i) * 20, py + cos(t * 1.2 + i) * 14, 18, "#e8ff8a", 0.5 + 0.5 * sin(t * 2 + i)));
};

const agujero = (g, t) => {
  fondo(g, t, "agujero", ["#05021a", "#140838", "#2a0c4e"], 171, ["#ff5fa8", "#ff9a3a", "#5f5bff"]);
  const cx = 830, cy = 470;
  K.glow(g, cx, cy, 700, "#a83ad0", 0.45);
  const anillo = (from, to) => { for (let i = 0; i < 26; i++) { const r = 215 + i * 15, a = from + (((i * 0.7 + t * (1.4 - i * 0.04)) % 1) * 0.2); g.strokeStyle = ["#fff6d0", "#ffd05a", "#ff9a3a", "#ff5d6c", "#d84ac0", "#8a4ae0", "#4a6af0"][floor(i / 4) % 7]; g.lineWidth = 11; g.beginPath(); g.ellipse(cx, cy, r, r * 0.3, -0.22, a, to); g.stroke(); } };
  anillo(PI, TAU);
  K.glow(g, cx, cy, 310, "#ffc86a", 0.95);
  g.strokeStyle = "#fff0c0"; g.lineWidth = 26; g.beginPath(); g.arc(cx, cy, 188, 0, TAU); g.stroke();
  g.strokeStyle = "#ff9a3a"; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, 212, PI * 0.9, PI * 2.1); g.stroke();
  K.disc(g, cx, cy, 175, "#04010f");
  anillo(0, PI);
  for (let i = 0; i < 90; i++) { const p = (i * 0.091 + t * 0.07) % 1, r = 640 - p * 420, a = i * 2.4 + p * 6 + t * 0.2; K.alpha(g, sin(p * PI), () => K.disc(g, cx + cos(a) * r, cy + sin(a) * r * 0.45, 3 + (i % 4), ["#fff", "#ffd05a", "#ff8ac0", "#8ad0ff"][i % 4])); }
  planeta(g, 250, 230, 112, ["#8ae8d0", "#38a8a0", "#1c5a7a"], 172, "#c0fff0", t);
  planeta(g, 1380, 790, 140, ["#ffb0c8", "#e05a8a", "#7a2a6a"], 173, null, t);
  planeta(g, 190, 800, 62, ["#ffe0a0", "#f0a84a", "#a85a2a"], 174, "#fff0c0", t);
  planeta(g, 1430, 170, 48, ["#c8d8ff", "#6a8af0", "#3a4aa0"], 175, null, t);
  astro(g, t, 420 + sin(t * 0.5) * 40, 690 + cos(t * 0.7) * 24, 0.45, -0.6 + sin(t * 0.4) * 0.3);
  K.at(g, 1190 + sin(t * 0.4) * 40, 250 + cos(t * 0.6) * 20, 1, (c) => nave(c, t, 0, 0, 0.3), -2.1);
  K.sparkles(g, t, 176, 30, 0, 0, W, H);
};

export default { astronauta, cohete, sistemasolar, baselunar, marte, estacion, platillo, agujero };
