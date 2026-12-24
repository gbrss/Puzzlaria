import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

const sabores = ["#ff7aa8", "#ffd24a", "#6ad8b8", "#8a9af8", "#ff9a5a", "#c98af0"];
const granas = (g, seed, n, x, y, w, h, s = 1) => K.scatter(seed, n, x, y, w, h, (px, py, R, i) => K.line(g, ["#ff5d8f", "#ffd24a", "#5ad8ff", "#8aff9a", "#c98aff", "#ffffff"][i % 6], 6 * s, [px, py, px + cos(R() * 6) * 15 * s, py + sin(R() * 6) * 15 * s]));
const carita = (g, t, x, y, s, ph) => { for (const d of [-1, 1]) K.eye(g, x + d * 26 * s, y, 10 * s, t, ph); K.smile(g, x, y + 16 * s, 13 * s, "#4a1a30", 4.5 * s); K.cheeks(g, x, y + 16 * s, 46 * s, 12 * s); };
const cereza = (g, x, y, r) => { K.curve(g, "#3a7a3a", r * 0.2, x, y - r * 0.6, x + r * 0.2, y - r * 1.9, x + r * 1.1, y - r * 2.2); K.ball(g, x, y, r, r * 0.95, "#ff9aa8", "#e5283c", "#8a1228"); K.disc(g, x - r * 0.35, y - r * 0.35, r * 0.18, "rgba(255,255,255,.85)"); };
const paredDulce = (g, t, c1, c2, seed) => { K.sky(g, [c1, c2]); K.scatter(seed, 70, 0, 0, W, H * 0.8, (x, y, R, i) => K.alpha(g, 0.28, () => (i % 2 ? K.disc(g, x, y + sin(t + i) * 6, 8 + R() * 30, sabores[i % 6]) : K.sparkle(g, x, y, 12 + R() * 22, "#ffffff")))); };
const banderines = (g, t, y, seed = 0) => { K.curve(g, "#8a5a6a", 5, -20, y, 800, y + 150, 1620, y); for (let k = 0; k < 17; k++) { const p = (k + 0.5) / 17, x = -20 + p * 1640, by = y + 300 * p * (1 - p), v = sin(t * 3 + k) * 7; K.poly(g, sabores[(k + seed) % 6], [x - 38, by - 2, x + 38, by + 2, x + v, by + 82]); K.disc(g, x, by + 24, 8, "rgba(255,255,255,.75)"); } };
const mesa = (g, y, c, borde) => { K.box(g, 0, y, W, H - y, c); K.box(g, 0, y, W, 16, "rgba(255,255,255,.4)"); for (let x = 0; x < W; x += 100) K.disc(g, x + 50, y + 16, 50, borde); K.box(g, 0, y, W, 24, borde); };
const vela = (g, t, x, y, c, k) => { K.rr(g, x - 10, y - 70, 20, 74, 6, c); for (let j = 0; j < 3; j++) K.line(g, "rgba(255,255,255,.8)", 5, [x - 9, y - 58 + j * 22, x + 9, y - 70 + j * 22]); K.glow(g, x, y - 92, 62, "#ffd06a", 0.75); K.el(g, x + sin(t * 9 + k) * 3, y - 90, 10 + sin(t * 13 + k) * 2, 21 + sin(t * 11 + k) * 4, "#ffb02a"); K.el(g, x + sin(t * 9 + k) * 2, y - 85, 5, 10, "#fff4a0"); };
const globoFiesta = (g, t, x, y, c, ph) => { const s = sin(t * 1.2 + ph) * 18; K.curve(g, "rgba(120,80,100,.6)", 3, x + s, y + 80, x - 30 + s, y + 180, x, y + 290); K.ball(g, x + s, y, 66, 82, "#ffffff", c, c); K.poly(g, c, [x + s - 13, y + 92, x + s, y + 76, x + s + 13, y + 92]); };

const pastel = (g, t) => {
  paredDulce(g, t, "#ffd8ec", "#d8c8ff", 601);
  banderines(g, t, 60); banderines(g, t + 1, -30, 3);
  for (const [x, y, c, p] of [[140, 330, "#ff7aa8", 0], [280, 450, "#ffd24a", 2], [1330, 420, "#6ad8b8", 1], [1470, 300, "#8a9af8", 3]]) globoFiesta(g, t, x, y, c, p);
  mesa(g, 860, "#8ac8e8", "#ffffff");
  K.el(g, 800, 862, 440, 40, "#f4ecf8"); K.rr(g, 720, 862, 160, 70, 20, "#dcd0ea");
  const piso = (y, w, h, c, d, gl, seed) => { K.box(g, 800 - w / 2, y - h, w, h, K.lg(g, 800 - w / 2, 0, 800 + w / 2, 0, c, c, d)); K.el(g, 800, y, w / 2, 26, d); K.el(g, 800, y - h, w / 2, 30, gl);
    g.fillStyle = gl; g.beginPath(); g.moveTo(800 - w / 2, y - h); const n = floor(w / 66); for (let k = 0; k < n; k++) { const x = 800 - w / 2 + (k * w) / n, largo = 30 + ((k * 7 + seed) % 4) * 18; g.lineTo(x, y - h + 20); g.quadraticCurveTo(x + w / n / 2, y - h + 20 + largo * 2, x + w / n, y - h + 20); } g.lineTo(800 + w / 2, y - h); g.fill(); granas(g, seed, floor(w / 6), 800 - w / 2 + 20, y - h - 16, w - 40, 30, 0.8); };
  piso(850, 640, 190, "#ffb0c8", "#e5709a", "#fff6ea", 602); for (let k = 0; k < 8; k++) cereza(g, 520 + k * 80, 800, 22);
  piso(660, 470, 165, "#a8e8d8", "#5ab8a8", "#ffd0e4", 603); for (let k = 0; k < 7; k++) flor(g, 620 + k * 60, 610, sabores[k % 6]);
  piso(495, 300, 145, "#ffe0a0", "#e8b060", "#8a4a38", 604);
  carita(g, t, 800, 578, 1.4, 0);
  for (let k = 0; k < 6; k++) vela(g, t, 690 + k * 44, 348 + (k % 2) * 10, sabores[k], k);
  for (const [x, c, d] of [[190, "#ff7aa8", "#c8407a"], [350, "#8a9af8", "#5a6ac8"], [1260, "#ffd24a", "#d89a1a"], [1430, "#6ad8b8", "#38a888"]]) { const y = 860; K.rr(g, x - 65, y - 110, 130, 112, 14, c); K.box(g, x - 12, y - 110, 24, 112, d); K.box(g, x - 74, y - 134, 148, 32, c); K.box(g, x - 12, y - 134, 24, 32, d); for (const s of [-1, 1]) K.el(g, x + s * 27, y - 152, 30, 18, d, s * 0.4); K.disc(g, x, y - 140, 13, c); }
  K.confetti(g, t, 605, 120, sabores, 60);
  K.sparkles(g, t, 606, 30, 380, 180, 840, 600, "#ffffff", 16);
};
const flor = (g, x, y, c) => K.flower(g, x, y, 14, c, "#fff6c0");

const bola = (g, t, x, y, r, c, d, seed) => { K.ball(g, x, y, r, r * 0.86, "#ffffff", c, d); for (let k = -3; k <= 3; k++) K.disc(g, x + k * r * 0.27, y + r * 0.66 - abs(k) * r * 0.05, r * 0.2, c); K.scatter(seed, 14, x - r * 0.65, y - r * 0.55, r * 1.3, r * 0.6, (px, py, R) => K.alpha(g, 0.55, () => K.disc(g, px, py, 3 + R() * 6, d))); };
const helado = (g, t, x, y, s, bolas, ph, cara) => K.at(g, x, y + sin(t * 1.6 + ph) * 10, s, () => {
  K.poly(g, K.lg(g, -100, 0, 100, 0, "#f4c478", "#e0a050", "#b87428"), [-105, 0, 105, 0, 0, 280]);
  for (let k = 1; k < 7; k++) { const p = k / 7; K.line(g, "rgba(140,80,20,.5)", 6, [-105 + p * 105, p * 280, 105 - p * 30, p * 80]); K.line(g, "rgba(140,80,20,.5)", 6, [105 - p * 105, p * 280, -105 + p * 30, p * 80]); }
  K.rr(g, -116, -14, 232, 34, 14, "#e8b060");
  bolas.forEach(([c, d], i) => bola(g, t, (i % 2) * 14 - 7, -75 - i * 108, 118 - i * 9, c, d, ph + i + 611));
  const top = -75 - (bolas.length - 1) * 108;
  K.sp(g, `M-80 ${top - 40}Q0 ${top - 130} 80 ${top - 40}Q60 ${top - 5} 45 ${top - 30}Q30 ${top + 20} 8 ${top - 34}Q-20 ${top} -38 ${top - 38}Q-60 ${top - 8}-80 ${top - 40}Z`, "#6a3020");
  granas(g, ph + 615, 22, -55, top - 82, 110, 40); cereza(g, 0, top - 100, 27);
  if (cara) carita(g, t, 0, -80, 1.3, ph);
});
const helados = (g, t) => {
  paredDulce(g, t, "#b8f0f8", "#ffe0f0", 612);
  K.glow(g, 800, 300, 560, "#ffffff", 0.6);
  for (let k = 0; k < 17; k++) { K.box(g, k * 96, 0, 96, 130, k % 2 ? "#ffffff" : "#ff7aa8"); K.disc(g, k * 96 + 48, 130 + sin(t * 2 + k) * 4, 48, k % 2 ? "#ffffff" : "#ff7aa8"); }
  mesa(g, 830, "#c89ae8", "#fff6ea");
  const rosa = ["#ff9ac0", "#d8508a"], menta = ["#8ae8c8", "#38a888"], vain = ["#fff0b8", "#d8b060"], choco = ["#b87a58", "#6a3a28"], uva = ["#c8a0f8", "#7a50c0"], mango = ["#ffc05a", "#d87a1a"], cielo = ["#9ad0ff", "#4a80d0"];
  helado(g, t, 250, 640, 0.95, [menta, choco], 1, true);
  helado(g, t, 800, 640, 1.2, [rosa, vain, cielo], 0, true);
  helado(g, t, 1340, 640, 0.95, [mango, uva], 3, true);
  helado(g, t, 525, 750, 0.55, [uva, rosa], 2, true); helado(g, t, 1075, 750, 0.55, [vain, menta], 4, true);
  for (const [x, c] of [[90, "#ff7aa8"], [650, "#6ad8b8"], [950, "#ffd24a"], [1500, "#8a9af8"]]) { K.poly(g, c, [x - 62, 850, x + 62, 850, x + 46, 960, x - 46, 960]); for (const d of [-24, 24]) K.poly(g, "#fff", [x + d - 7, 850, x + d + 7, 850, x + d + 5, 960, x + d - 5, 960]); bola(g, t, x, 836, 62, "#fff6ea", "#e8c8d8", x); cereza(g, x, 776, 19); }
  K.scatter(613, 14, 0, 900, W, 110, (x, y, R, i) => cereza(g, x, y, 10 + R() * 8));
  K.petals(g, t, 614, 40, sabores, 36); K.sparkles(g, t, 616, 34, 0, 160, W, 640, "#ffffff", 18);
};

const dona = (g, t, x, y, r, gl, seed, ph, cara = true) => K.at(g, x, y + sin(t * 1.5 + ph) * 12, 1, () => {
  K.el(g, 6, r * 0.14, r, r * 0.96, "rgba(90,40,60,.22)");
  K.ball(g, 0, 0, r, r * 0.95, "#ffe0a8", "#e8aa5a", "#a86a28");
  g.fillStyle = K.rg(g, -r * 0.35, -r * 0.4, r * 0.05, r * 1.3, "#ffffff", gl, gl); g.beginPath(); for (let k = 0; k <= 40; k++) { const a = (k / 40) * TAU, rr = r * (0.82 + 0.07 * sin(a * 7 + seed)); k ? g.lineTo(cos(a) * rr, sin(a) * rr * 0.93 - r * 0.03) : g.moveTo(rr, -r * 0.03); } g.fill();
  K.scatter(seed, floor(r / 3.4), -r, -r, r * 2, r * 2, (px, py, R, i) => { const d = Math.hypot(px, py); if (d > r * 0.34 && d < r * 0.72 && !(cara && py > r * 0.2)) K.line(g, sabores[i % 6] === gl ? "#ffffff" : sabores[i % 6], r * 0.045, [px, py, px + cos(i) * r * 0.11, py + sin(i) * r * 0.11]); });
  K.disc(g, 0, 0, r * 0.27, "#a86a28"); K.disc(g, 0, r * 0.035, r * 0.23, "#fff0dc");
  if (cara) carita(g, t, 0, r * 0.42, r / 150, ph);
}, sin(t * 0.8 + ph) * 0.08);
const donas = (g, t) => {
  paredDulce(g, t, "#ffe8b8", "#ffc0d0", 621);
  for (let i = 0; i < 18; i++) { g.strokeStyle = i % 2 ? "rgba(255,255,255,.3)" : "rgba(255,150,180,.18)"; g.lineWidth = 46; g.beginPath(); g.moveTo(i * 110 - 300, 0); g.lineTo(i * 110 + 200, H); g.stroke(); }
  [[190, 190, 160, "#ff7aa8"], [560, 150, 135, "#8a9af8"], [940, 180, 150, "#6ad8b8"], [1350, 170, 165, "#c98af0"], [340, 490, 185, "#8a4a38"], [790, 470, 215, "#ffd24a"], [1260, 480, 180, "#ff9a5a"], [150, 820, 160, "#6ad8b8"], [560, 810, 170, "#c98af0"], [1010, 830, 165, "#ff7aa8"], [1430, 800, 170, "#8a9af8"]].forEach(([x, y, r, c], i) => dona(g, t, x, y, r, c, 622 + i, i * 1.3));
  for (const [x, y, r, c, i] of [[760, 140, 48, "#ff9a5a", 1], [90, 470, 60, "#ffd24a", 2], [1530, 420, 66, "#6ad8b8", 3], [780, 950, 74, "#8a4a38", 4], [1180, 670, 52, "#8a4a38", 5], [590, 620, 46, "#ff7aa8", 6]]) dona(g, t, x, y, r, c, 640 + i, i, false);
  K.confetti(g, t, 650, 80, sabores, 45); K.sparkles(g, t, 651, 30, 0, 0, W, H, "#ffffff", 20);
};

const paleta = (g, t, x, y, r, cols, ph, cara) => {
  const s = sin(t * 1.3 + ph) * 0.05;
  K.at(g, x, y, 1, () => {
    K.rr(g, -r * 0.07, r * 0.7, r * 0.14, H, r * 0.07, "#fff6ea"); for (let k = 0; k < 14; k++) K.line(g, cols[0], r * 0.045, [-r * 0.07, r + k * 46, r * 0.07, r + k * 46 - 22]);
    K.disc(g, 0, 0, r, cols[0]);
    g.save(); g.rotate(t * 0.5 + ph);
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; g.fillStyle = cols[k % cols.length]; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(cos(a) * r * 0.7, sin(a) * r * 0.7, cos(a + 0.9) * r, sin(a + 0.9) * r); g.arc(0, 0, r, a + 0.9, a + 0.9 + TAU / 10); g.quadraticCurveTo(cos(a + 0.63) * r * 0.7, sin(a + 0.63) * r * 0.7, 0, 0); g.fill(); }
    g.restore();
    K.disc(g, 0, 0, r, K.rg(g, -r * 0.35, -r * 0.4, r * 0.05, r * 1.1, "rgba(255,255,255,.45)", "rgba(255,255,255,0)", "rgba(80,20,60,.25)"));
    if (cara) { K.disc(g, 0, 0, r * 0.52, "#fff6ea"); carita(g, t, 0, -r * 0.06, r / 120, ph); }
    for (const d of [-1, 1]) K.el(g, d * r * 0.24, r * 1.08, r * 0.27, r * 0.14, cols[1], d * 0.4); K.disc(g, 0, r * 1.06, r * 0.11, cols[0]);
  }, s);
};
const paletas = (g, t) => {
  K.sky(g, ["#5ac8f8", "#c8f0ff", "#fff0d8"]);
  K.glow(g, 800, 200, 420, "#fff8c0"); K.clouds(g, t, 661, 9, 60, 360, "#ffffff", "#ffd8ec", 12);
  ["#ff7aa8", "#ffb04a", "#ffe06a", "#8ae88a", "#7ac8f8", "#b89af8"].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 34; g.beginPath(); g.arc(800, 900, 760 - i * 34, PI, TAU); g.stroke(); });
  K.hills(g, 720, 110, "#ffc8e0", 662);
  paleta(g, t, 420, 640, 68, ["#ff9a5a", "#fff0d0"], 5); paleta(g, t, 1190, 650, 74, ["#6ad8b8", "#ffffff"], 6);
  paleta(g, t, 200, 420, 150, ["#8a9af8", "#ffffff"], 1, true); paleta(g, t, 1400, 430, 160, ["#c98af0", "#ffd24a"], 3, true);
  paleta(g, t, 800, 360, 230, ["#ff5d8f", "#ffffff", "#ffd24a", "#ffffff", "#6ad8b8"], 0, true);
  paleta(g, t, 510, 520, 112, ["#ff5d5d", "#ffffff"], 2); paleta(g, t, 1100, 540, 105, ["#38c8c0", "#fff0a0"], 4);
  K.hills(g, 850, 70, "#c8f0b8", 663); K.hills(g, 940, 50, "#a8e0d0", 664);
  K.scatter(665, 90, 0, 850, W, 140, (x, y, R, i) => { const c = sabores[i % 6], r = 16 + R() * 28; K.el(g, x, y + r * 0.5, r, r * 0.3, "rgba(60,90,80,.25)"); K.ball(g, x, y - abs(sin(t * 2 + i)) * 4, r, r * 0.82, "#ffffff", c, c); if (i % 7 === 0) carita(g, t, x, y - 4, r / 60, i); });
  K.fall(g, t, 666, 40, 40, 30, (x, y, i) => { K.disc(g, x, y, 11, sabores[i % 6]); K.poly(g, sabores[i % 6], [x - 20, y - 8, x - 9, y, x - 20, y + 8]); K.poly(g, sabores[i % 6], [x + 20, y - 8, x + 9, y, x + 20, y + 8]); });
};

const cupcake = (g, t, x, y, s, crema, base, ph, adorno) => K.at(g, x, y - abs(sin(t * 2 + ph)) * 18, s, () => {
  K.poly(g, base, [-110, 0, 110, 0, 80, 140, -80, 140]); for (let k = -3; k <= 3; k++) K.line(g, "rgba(255,255,255,.55)", 9, [k * 31, 6, k * 23, 134]);
  for (const [dy, w, h] of [[-15, 130, 48], [-65, 100, 44], [-110, 68, 40], [-145, 36, 30]]) { K.ball(g, 0, dy, w, h, "#ffffff", crema[0], crema[1]); }
  K.sp(g, "M-14-168Q0-215 26-196Q10-188 16-166Z", crema[0]);
  granas(g, ph + 671, 30, -90, -120, 180, 100);
  if (adorno === 0) cereza(g, 4, -196, 30); else if (adorno === 1) { K.sparkle(g, 4, -205, 46, "#ffd24a"); K.glow(g, 4, -205, 80, "#fff0a0", 0.6); } else if (adorno === 2) vela(g, t, 4, -166, "#5ab8f8", ph); else { for (const d of [-1, 1]) K.disc(g, 4 + d * 18, -208, 24, "#ff5d8f"); K.poly(g, "#ff5d8f", [-38, -200, 46, -200, 4, -156]); }
  carita(g, t, 0, -30, 1.5, ph);
});
const cupcakes = (g, t) => {
  paredDulce(g, t, "#d8f8e8", "#fff0c8", 672);
  banderines(g, t, 20, 2);
  const repisa = (y) => { K.box(g, 60, y, 1480, 34, "#c8906a"); K.box(g, 60, y, 1480, 10, "#e8b888"); for (const x of [160, 800, 1420]) K.poly(g, "#a87050", [x - 40, y + 34, x + 40, y + 34, x - 40, y + 100]); };
  const cr = [["#ff9ac0", "#e05a90"], ["#fff0d8", "#e8c890"], ["#b8a0f8", "#7a60c8"], ["#8ae8d0", "#38b090"], ["#b88060", "#70402a"], ["#ffc870", "#e8902a"], ["#a8d8ff", "#5a98e0"]];
  const bases = ["#ff5d8f", "#5ab8f8", "#ffb03a", "#8a6ae0", "#38c8a0"];
  repisa(470); repisa(800);
  for (let k = 0; k < 5; k++) cupcake(g, t, 210 + k * 295, 330, 0.95, cr[k], bases[(k + 2) % 5], k, k % 4);
  for (let k = 0; k < 4; k++) cupcake(g, t, 340 + k * 307, 655, 1.05, cr[(k + 4) % 7], bases[k], k + 5, (k + 2) % 4);
  cupcake(g, t, 100, 700, 0.6, cr[3], bases[4], 9, 0); cupcake(g, t, 1510, 700, 0.6, cr[0], bases[3], 10, 1);
  mesa(g, 920, "#ffb0c8", "#ffffff");
  for (let k = 0; k < 13; k++) { const x = 70 + k * 122; K.disc(g, x, 965, 30, "#e8b060"); for (let j = 0; j < 5; j++) K.disc(g, x + cos(j * 1.3 + k) * 16, 965 + sin(j * 1.9 + k) * 15, 5, "#6a3a22"); }
  K.confetti(g, t, 673, 70, sabores, 45); K.sparkles(g, t, 674, 36, 0, 80, W, 780, "#ffffff", 16);
};

const tableta = (g, x, y, cols, rows, s, rot, c = "#7a4028") => K.at(g, x, y, s, () => {
  K.rr(g, 0, 0, cols * 90 + 16, rows * 74 + 16, 16, c);
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const px = 14 + k * 90, py = 14 + r * 74; K.rr(g, px, py, 78, 62, 9, "#9a5838"); K.poly(g, "rgba(255,220,190,.3)", [px, py, px + 78, py, px + 66, py + 11, px + 11, py + 11]); K.poly(g, "rgba(30,10,0,.3)", [px, py + 62, px + 78, py + 62, px + 66, py + 51, px + 11, py + 51]); }
}, rot);
const fresa = (g, x, y, s) => K.at(g, x, y, s, () => { K.sp(g, "M0 60C-60 30-60-35-25-40Q0-45 25-40C60-35 60 30 0 60Z", "#e5344a"); K.sp(g, "M-25-10C-20 20 0 40 0 60C-60 30-60-35-25-40Z", "rgba(255,255,255,.18)"); for (const [a, b] of [[-18, -8], [14, -14], [0, 12], [-26, 14], [26, 8], [8, 34]]) K.el(g, a, b, 3.5, 5, "#ffe27a"); for (let k = -2; k <= 2; k++) K.el(g, k * 15, -42 + abs(k) * 3, 18, 8, "#3a9a48", k * 0.5); });
const chocolate = (g, t) => {
  K.sky(g, ["#f8d8a8", "#c8885a", "#6a3420"]);
  K.glow(g, 800, 240, 620, "#fff0d0", 0.7);
  K.scatter(681, 40, 0, 0, W, 420, (x, y, R, i) => K.alpha(g, 0.4, () => K.disc(g, x, y + sin(t + i) * 8, 8 + R() * 30, ["#fff0d8", "#ffc890", "#ff9aa8"][i % 3])));
  for (const [x, y, c, r, ph] of [[100, 120, 4, 3, 0], [1190, 80, 4, 4, 2]]) tableta(g, x, y + sin(t + ph) * 12, c, r, 0.8, x < 800 ? -0.22 : 0.18);
  K.box(g, 650, 0, 300, 90, "#8a5a48"); K.rr(g, 620, 80, 360, 60, 20, "#a87260");
  g.fillStyle = K.lg(g, 690, 0, 910, 0, "#6a3018", "#a86038", "#5a2812"); g.beginPath(); g.moveTo(690, 135); for (let y = 135; y <= 790; y += 40) g.lineTo(690 + sin(y * 0.02 - t * 5) * 16 - (y > 700 ? (y - 700) * 0.7 : 0), y); for (let y = 790; y >= 135; y -= 40) g.lineTo(910 + sin(y * 0.02 - t * 5 + 2) * 16 + (y > 700 ? (y - 700) * 0.7 : 0), y); g.fill();
  for (let k = 0; k < 3; k++) K.line(g, "rgba(255,210,170,.4)", 10, [735 + k * 55, K.loop(t * 420 + k * 210, 560) + 140, 735 + k * 55, K.loop(t * 420 + k * 210, 560) + 220]);
  g.fillStyle = K.lg(g, 0, 780, 0, H, "#8a4a28", "#4a2010"); g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 32) g.lineTo(x, 800 + sin(x * 0.018 + t * 2.4) * 15 + sin(x * 0.051 - t * 3) * 7); g.lineTo(W, H); g.fill();
  for (let i = 0; i < 4; i++) { const p = (t * 0.6 + i / 4) % 1; g.strokeStyle = `rgba(255,210,170,${0.6 * (1 - p)})`; g.lineWidth = 8; g.beginPath(); g.ellipse(800, 830, 90 + p * 500, 14 + p * 70, 0, 0, TAU); g.stroke(); }
  for (let i = 0; i < 20; i++) { const p = (t * 1.2 + i * 0.173) % 1, d = i % 2 ? 1 : -1; K.disc(g, 800 + d * (100 + p * (80 + (i % 5) * 40)), 800 - sin(p * PI) * (80 + (i % 4) * 40), 9 + (i % 3) * 5, "#8a4a28"); }
  const bombon = (x, y, s, tipo, ph) => K.at(g, x, y + sin(t * 1.6 + ph) * 12, s, () => { const c = tipo === 1 ? "#f4e0c0" : tipo === 2 ? "#5a2a18" : "#9a5838"; K.ball(g, 0, 0, 105, 88, "#ffe8d0", c, "#4a2010"); for (let k = -2; k <= 2; k++) K.curve(g, tipo === 1 ? "#8a4a28" : "#fff0d8", 9, k * 38 - 18, -62 + abs(k) * 8, k * 38 + 4, -38, k * 38 + 22, -60 + abs(k) * 8); carita(g, t, 0, 8, 1.35, ph); });
  bombon(330, 560, 1.25, 0, 1); bombon(1270, 540, 1.35, 1, 3); bombon(150, 830, 0.85, 2, 2); bombon(1450, 820, 0.95, 0, 4); bombon(470, 850, 0.7, 1, 5); bombon(1130, 860, 0.75, 2, 6);
  for (const [x, y, s] of [[180, 470, 1], [500, 330, 0.8], [1090, 340, 0.9], [1420, 390, 1.1], [590, 690, 0.7], [1030, 690, 0.75], [300, 960, 1], [1330, 960, 0.9]]) fresa(g, x, y + sin(t * 1.4 + x) * 14, s);
  K.scatter(682, 26, 0, 900, W, 90, (x, y, R, i) => { K.rr(g, x, y + sin(t * 2 + i) * 5, 40 + R() * 20, 36, 9, i % 2 ? "#fff6ea" : "#ffc0d0"); });
  K.sparkles(g, t, 683, 40, 0, 100, W, 700, "#fff4d8", 17);
};

const chicle = (g, x, y, r, c) => { K.disc(g, x, y, r, c); K.disc(g, x - r * 0.18, y - r * 0.2, r * 0.66, "rgba(255,255,255,.22)"); K.disc(g, x - r * 0.35, y - r * 0.38, r * 0.18, "rgba(255,255,255,.85)"); };
const maquina = (g, t, x, y, s, c, d, seed, ph) => K.at(g, x, y, s, () => {
  K.sp(g, "M-110 130L-160 390H160L110 130Z", K.lg(g, -160, 0, 160, 0, c, c, d)); K.rr(g, -185, 385, 370, 44, 18, d);
  K.rr(g, -55, 200, 110, 92, 20, "#f4ecf8"); K.disc(g, 0, 232, 24, d); K.line(g, "#f4ecf8", 10, [-20 * cos(t * 2 + ph), 232 - 20 * sin(t * 2 + ph), 20 * cos(t * 2 + ph), 232 + 20 * sin(t * 2 + ph)]);
  K.rr(g, -48, 315, 96, 52, 16, "#4a2a48");
  K.disc(g, 0, -60, 205, "rgba(220,245,255,.5)");
  g.save(); g.beginPath(); g.arc(0, -60, 196, 0, TAU); g.clip();
  K.scatter(seed, 150, -200, -110, 400, 240, (px, py, R, i) => chicle(g, px + sin(t * 2 + i) * 3, py + sin(t * 3 + i) * 3, 27, sabores[floor(R() * 6)]));
  g.restore();
  g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 10; g.beginPath(); g.arc(0, -60, 205, 0, TAU); g.stroke(); K.curve(g, "rgba(255,255,255,.9)", 18, -168, -100, -140, -215, -30, -240);
  K.rr(g, -120, 105, 240, 46, 18, c); K.rr(g, -90, -292, 180, 46, 20, c); K.disc(g, 0, -305, 30, d);
  carita(g, t, 0, 168, 1.1, ph);
});
const chicles = (g, t) => {
  paredDulce(g, t, "#b8e8ff", "#f8d0ff", 691);
  for (let x = 0; x < W; x += 160) K.box(g, x, 0, 80, 820, "rgba(255,255,255,.22)");
  banderines(g, t, 30, 4);
  for (let x = 0; x < W; x += 100) for (let k = 0; k < 2; k++) K.box(g, x, 820 + k * 90, 100, 90, (x / 100 + k) % 2 ? "#ff9ac0" : "#fff0f6");
  maquina(g, t, 300, 480, 0.95, "#38c8c0", "#1a8890", 692, 1); maquina(g, t, 800, 450, 1.1, "#ff5d6c", "#b82a48", 693, 0); maquina(g, t, 1300, 480, 0.95, "#a87af0", "#6a48b8", 694, 3);
  for (let k = 0; k < 3; k++) { const x = 800 + (k - 1) * 500, p = t ? (t * 0.5 + k * 0.33) % 1 : 0.72 + k * 0.1; chicle(g, x + p * (k - 1) * 90 + p * 40, 830 + min(120, p * p * 320) - (p > 0.65 ? abs(sin((p - 0.65) * 18)) * 36 : 0), 28, sabores[k * 2]); }
  K.scatter(695, 46, 0, 930, W, 60, (x, y, R, i) => chicle(g, x + sin(t + i) * 6, y, 18 + R() * 12, sabores[i % 6]));
  const soplo = abs(sin(t * 1.4)) * 0.45 + 0.75; K.at(g, 1500, 300, 1, () => { K.disc(g, -20, -10, 74 * soplo, "rgba(255,120,180,.75)"); K.disc(g, -46, -38 * soplo, 16, "rgba(255,255,255,.8)"); });
  K.at(g, 110, 250 + sin(t * 1.7) * 14, 1, () => { K.disc(g, 0, 0, 68 * soplo, "rgba(110,216,184,.75)"); K.disc(g, -24, -28 * soplo, 14, "rgba(255,255,255,.8)"); });
  K.fall(g, t, 696, 26, 36, 24, (x, y, i) => chicle(g, x, y, 10 + (i % 3) * 3, sabores[i % 6]));
  K.sparkles(g, t, 697, 30, 0, 100, W, 700, "#ffffff", 16);
};

const fabrica = (g, t) => {
  K.sky(g, ["#8a7af8", "#f8a8d8", "#ffe8c0"]);
  K.stars(g, t, 701, 60, 0, 0, W, 240);
  K.clouds(g, t, 702, 8, 40, 260, "#ffd0ec", "#e0a0d0", 10);
  K.hills(g, 720, 130, "#b8e8c8", 703);
  for (const [x, c] of [[90, "#ff7aa8"], [230, "#ffd24a"], [1390, "#8a9af8"], [1520, "#6ad8b8"]]) paleta(g, t, x, 600, 62, [c, "#ffffff"], x);
  const chimenea = (x, h, c) => { K.box(g, x, 500 - h, 90, h + 60, "#fff6ea"); for (let y = 510 - h; y < 500; y += 66) K.poly(g, c, [x, y, x + 90, y - 30, x + 90, y + 6, x, y + 36]); K.rr(g, x - 14, 474 - h, 118, 34, 12, c); K.smoke(g, t, x + 45, 470 - h, "#ffd8f0", 30, 230, 110, 8); };
  chimenea(450, 190, "#ff5d8f"); chimenea(610, 270, "#38c8c0"); chimenea(1050, 220, "#a87af0");
  K.rr(g, 360, 480, 880, 330, 26, "#ffb8d0"); K.box(g, 360, 480, 880, 44, "#fff6ea"); for (let k = 0; k < 13; k++) K.disc(g, 394 + k * 68, 524, 34, "#fff6ea");
  for (let k = 0; k < 5; k++) { const x = 420 + k * 165; g.fillStyle = "#7a3a6a"; g.beginPath(); g.roundRect(x, 570, 100, 110, [50, 50, 10, 10]); g.fill(); g.fillStyle = "#ffe28a"; g.beginPath(); g.roundRect(x + 10, 580, 80, 90, [40, 40, 6, 6]); g.fill(); K.glow(g, x + 50, 625, 100, "#ffe28a", 0.35 + 0.2 * sin(t * 2 + k)); K.box(g, x + 46, 580, 8, 90, "#7a3a6a"); }
  K.disc(g, 800, 440, 86, "#ffd24a"); K.disc(g, 800, 440, 66, "#fff6ea"); g.save(); g.translate(800, 440); g.rotate(t * 0.8); for (let k = 0; k < 8; k++) { g.rotate(TAU / 8); K.el(g, 34, 0, 30, 13, sabores[k % 6]); } g.restore(); K.disc(g, 800, 440, 17, "#ff5d8f");
  K.box(g, 0, 790, W, 210, "#c890e0");
  K.rr(g, -20, 850, W + 40, 76, 30, "#5a4a70"); for (let x = K.loop(t * 90, 120) - 120; x < W + 120; x += 120) rodillo(g, t, x, 888);
  for (let i = 0; i < 9; i++) { const x = K.loop(i * 200 + t * 90, 1800) - 100, c = sabores[i % 6]; if (i % 3 === 0) { K.disc(g, x, 828, 34, c); K.poly(g, c, [x - 58, 806, x - 26, 828, x - 58, 850]); K.poly(g, c, [x + 58, 806, x + 26, 828, x + 58, 850]); K.line(g, "#fff", 8, [x - 12, 804, x + 12, 852]); } else if (i % 3 === 1) dona(g, 0, x, 820, 46, c, 710 + i, 0, false); else { K.poly(g, "#e8a85a", [x - 34, 852, x + 34, 852, x + 46, 814, x - 46, 814]); K.ball(g, x, 800, 48, 34, "#ffffff", c, c); cereza(g, x, 766, 13); } }
  for (let k = 0; k < 6; k++) { const x = 100 + k * 280; K.rr(g, x - 60, 940, 120, 70, 14, sabores[k]); K.box(g, x - 60, 955, 120, 14, "#ffffff"); }
  K.confetti(g, t, 704, 90, sabores, 50); K.sparkles(g, t, 705, 36, 0, 0, W, 700, "#ffffff", 16);
};
const rodillo = (g, t, x, y) => { K.disc(g, x, y, 27, "#c4cbe0"); K.disc(g, x, y, 9, "#5a4a70"); for (let k = 0; k < 4; k++) { const a = t * 3 + (k * PI) / 2; K.line(g, "#5a4a70", 4, [x, y, x + cos(a) * 24, y + sin(a) * 24]); } };

export default { pastel, helados, donas, paletas, cupcakes, chocolate, chicles, fabrica };
