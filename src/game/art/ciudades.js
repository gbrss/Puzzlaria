import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

/** Fila de edificios con techos variados y ventanas encendidas. */
const manzana = (g, t, seed, base, hmin, hmax, colors, { roof = "plano", w0 = 70, w1 = 80, roofColor = "#4a3a5a", on = "#ffe28a", off = "#2b335c", x0 = -30, x1 = W } = {}) => {
  const R = K.rng(seed);
  for (let x = x0, i = 0; x < x1; i++) {
    const w = w0 + R() * w1, h = hmin + R() * (hmax - hmin), c = colors[floor(R() * colors.length)];
    K.box(g, x, base - h, w, h, c);
    K.box(g, x + w * 0.78, base - h, w * 0.22, h, "rgba(0,0,0,.16)");
    if (roof === "pico") K.poly(g, roofColor, [x - 6, base - h, x + w / 2, base - h - 30 - R() * 40, x + w + 6, base - h]);
    else if (roof === "mansarda") { K.poly(g, roofColor, [x - 4, base - h, x + 14, base - h - 40, x + w - 14, base - h - 40, x + w + 4, base - h]); K.box(g, x + w * 0.3, base - h - 62, 14, 24, "#c87a5a"); K.disc(g, x + w * 0.65, base - h - 18, 8, on); }
    else K.box(g, x - 4, base - h - 10, w + 8, 12, roofColor);
    K.windows(g, x + 12, base - h + 16, max(1, floor((w - 14) / 28)), max(1, floor((h - 30) / 40)), 14, 22, 14, 18, t, seed * 37 + i, on, off);
    x += w + 6;
  }
};
const farola = (g, t, x, y, s = 1) => { K.line(g, "#2a2438", 10 * s, [x, y, x, y - 170 * s]); K.glow(g, x, y - 185 * s, 90 * s, "#ffe08a", 0.75 + 0.1 * sin(t * 3 + x)); K.rr(g, x - 16 * s, y - 202 * s, 32 * s, 36 * s, 8 * s, "#fff0b8"); K.poly(g, "#2a2438", [x - 24 * s, y - 200 * s, x, y - 222 * s, x + 24 * s, y - 200 * s]); };
const coche = (g, t, x, y, s, c, dir = 1) => K.at(g, x, y, s, () => {
  K.glow(g, 100, -14, 60, "#fff4b0", 0.7);
  K.sp(g, "M-95 0V-28Q-92-44-70-46L-44-76Q-36-84-20-84H26Q42-84 52-72L70-46Q95-42 96-24V0Z", c);
  K.sp(g, "M-38-70H-6V-48H-56Z", "#bfe8ff"); K.sp(g, "M4-70H30L52-48H4Z", "#bfe8ff");
  for (const d of [-55, 58]) { K.disc(g, d, 0, 22, "#221c30"); K.disc(g, d, 0, 9, "#c4cbe0"); K.line(g, "#221c30", 3, [d - cos(t * 8) * 8, -sin(t * 8) * 8, d + cos(t * 8) * 8, sin(t * 8) * 8]); }
}, 0, dir);
const transito = (g, t, y, seed, n, s, colors, v, dir) => K.scatter(seed, n, 0, 0, W + 300, 1, (x, _, R, i) => coche(g, t, K.loop(x + t * v * dir, W + 300) - 150, y, s, colors[i % colors.length], dir));
const gente = (g, t, seed, n, y, s, colors) => K.scatter(seed, n, 0, 0, W, 16, (x, dy, R, i) => { const px = x + sin(t * 0.4 + i) * 30, paso = sin(t * 5 + i) * 7; K.line(g, "#2a2438", 7 * s, [px - paso * s, y + dy, px, y + dy - 30 * s, px + paso * s, y + dy]); K.rr(g, px - 13 * s, y + dy - 68 * s, 26 * s, 44 * s, 12 * s, colors[i % colors.length]); K.disc(g, px, y + dy - 82 * s, 13 * s, ["#f0c8a0", "#c98a62", "#8a5a3a"][i % 3]); });

const torreEiffel = (g, t, x, base, s) => K.at(g, x, base, s, () => {
  const hierro = "#6a3f4a";
  K.sp(g, "M-230 0C-150-90-105-190-85-250H-112V-282H-72C-52-360-34-470-26-540H-44V-566H-20L-12-700H-22V-718H-6L-2-800H2L6-718H22V-700H12L20-566H44V-540H26C34-470 52-360 72-282H112V-250H85C105-190 150-90 230 0H140C100-105 55-150 0-150C-55-150-100-105-140 0Z", hierro);
  g.strokeStyle = "rgba(255,200,140,.55)"; g.lineWidth = 3;
  for (let y = -30; y > -240; y -= 34) { const w = 215 + y * 0.56; K.line(g, "rgba(255,200,140,.5)", 3, [-w, y, -w + 70, y - 34]); K.line(g, "rgba(255,200,140,.5)", 3, [w, y, w - 70, y - 34]); }
  for (let y = -290; y > -530; y -= 40) { const w = 70 + (y + 282) * 0.17; K.line(g, "rgba(255,200,140,.55)", 3, [-w, y, w * 0.85, y - 40]); K.line(g, "rgba(255,200,140,.55)", 3, [w, y, -w * 0.85, y - 40]); }
  for (let k = 0; k < 40; k++) { const R = K.rng(k + 3), y = -R() * 700, w = y > -250 ? 200 + y * 0.6 : 60 + (y + 250) * 0.11; const a = max(0, sin(t * 3 + k * 1.7)); if (a > 0.3) K.sparkle(g, (R() - 0.5) * 2 * max(8, w), y, 10 * a, "#fff6c8"); }
  K.glow(g, 0, -805, 60, "#fff0a0", 0.9);
  K.alpha(g, 0.25, () => K.poly(g, "#fff6c8", [0, -790, cos(t * 0.7) * 700, -790 + sin(t * 0.7) * 160 - 50, cos(t * 0.7) * 700, -790 + sin(t * 0.7) * 160 + 40]));
});
const paris = (g, t) => {
  K.sky(g, ["#40408a", "#a86aa8", "#f79a8a", "#ffd49a"]);
  K.stars(g, t, 201, 70, 0, 0, W, 220);
  K.clouds(g, t, 202, 7, 60, 300, "#ffc0b8", "#c87aa0", 9); K.flock(g, t, 203, 10, 120, 240, "#3a2a5a");
  manzana(g, t, 204, 700, 90, 180, ["#b88aa8", "#a87ea0", "#c99aa8"], { roof: "mansarda", roofColor: "#6a5a8a", off: "#8a6a90" });
  torreEiffel(g, t, 830, 790, 0.95);
  manzana(g, t, 205, 800, 130, 230, ["#f4dcc0", "#e8c4a8", "#f0d0b0", "#dcae98"], { roof: "mansarda", roofColor: "#4a4a78", x1: 520 });
  manzana(g, t, 206, 800, 130, 230, ["#f4dcc0", "#e8c4a8", "#f0d0b0", "#dcae98"], { roof: "mansarda", roofColor: "#4a4a78", x0: 1140 });
  for (let i = 0; i < 22; i++) if (i < 8 || i > 13) K.tree(g, i * 76 + 10, 830, 0.42, ["#8fd06a", "#4ea65a", "#2f7a4a"], t, i + 1);
  K.box(g, 0, 815, W, 40, "#c8a890");
  K.water(g, t, 850, H, ["#c8788a", "#5a4a8a", "#28285a"], ["#ffd49a", "#fff0c8", "#a890d0"], 207, 190);
  K.sp(g, "M140 850Q420 780 700 850V905H650Q560 830 480 905H360Q280 830 190 905H140Z", "#d9b8a0", "#8a6a68", 5);
  for (const x of [120, 320, 520, 720, 1010, 1230, 1470]) farola(g, t, x, 848, 0.6);
  const bx = K.loop(700 + t * 45, W + 500) - 250;
  K.at(g, bx, 950, 1.2, () => { K.poly(g, "#fff6ea", [-160, -20, 180, -20, 140, 24, -130, 24]); K.box(g, -130, -62, 230, 42, "#e5606a"); K.windows(g, -116, -54, 6, 1, 26, 26, 12, 0, t, 208, "#ffe28a", "#bfe8ff"); K.box(g, -140, -72, 252, 12, "#fff6ea"); });
  gente(g, t, 209, 12, 846, 0.55, ["#e5484d", "#3a6ad0", "#f2a84b", "#38a878", "#8a5ac8"]);
  K.petals(g, t, 210, 36, ["#ffb3c7", "#ffd9e4", "#fff0f4"]);
};

const nuevayork = (g, t) => {
  K.sky(g, ["#0e1246", "#2c2a78", "#8a4a9a", "#f2886a"]);
  K.stars(g, t, 211, 150, 0, 0, W, 360);
  K.disc(g, 1360, 160, 66, "#fff4d0"); K.glow(g, 1360, 160, 170, "#fff0c0", 0.6);
  manzana(g, t, 212, 720, 180, 420, ["#3a3470", "#332e66", "#43407e"], { on: "#c8b8ff", off: "#282458" });
  const torre = (x, w, h, c, aguja) => { K.box(g, x, 760 - h, w, h, c); K.box(g, x + w * 0.15, 760 - h - 60, w * 0.7, 60, c); K.box(g, x + w * 0.32, 760 - h - 120, w * 0.36, 60, c); K.line(g, "#dfe4f2", 7, [x + w / 2, 760 - h - 120, x + w / 2, 760 - h - 120 - aguja]); K.glow(g, x + w / 2, 760 - h - 122 - aguja, 34, "#ff5d6c", 0.5 + 0.5 * sin(t * 4 + x)); K.windows(g, x + 14, 760 - h + 16, floor((w - 16) / 26), floor((h - 20) / 34), 13, 20, 13, 14, t, x, "#ffe28a", "#1c1c4a"); };
  torre(660, 170, 470, "#5a5a98", 110); torre(980, 130, 380, "#6a4a88", 70); torre(400, 140, 340, "#4a5a98", 50);
  manzana(g, t, 213, 780, 150, 320, ["#24306a", "#2a2458", "#302a5e", "#1e2a5a"], { on: "#ffd87a", off: "#161c42" });
  K.box(g, 0, 775, W, 20, "#1a1c40");
  K.water(g, t, 795, H, ["#4a3a80", "#1c2460", "#0c1238"], ["#ffd87a", "#ff9ab0", "#8ad0ff"], 214, 280);
  const puente = (x) => { K.box(g, x - 44, 560, 24, 360, "#c87a68"); K.box(g, x + 20, 560, 24, 360, "#c87a68"); K.box(g, x - 52, 545, 104, 30, "#a85a50"); K.box(g, x - 44, 660, 88, 24, "#a85a50"); K.glow(g, x, 540, 44, "#ffe08a", 0.8); };
  for (const [x0, x1] of [[-320, 260], [260, 1340], [1340, 1920]]) { K.curve(g, "#e8c0a8", 8, x0, 560, (x0 + x1) / 2, 1080, x1, 560); for (let k = 1; k < 18; k++) { const p = k / 18, x = x0 + (x1 - x0) * p, y = 560 * (1 - p) ** 2 + 1080 * 2 * p * (1 - p) + 560 * p * p; if (y < 830) { K.line(g, "rgba(240,200,170,.7)", 3, [x, y, x, 835]); K.disc(g, x, y, 5, "#fff0b0"); } } }
  puente(260); puente(1340);
  K.box(g, 0, 832, W, 26, "#8a4a48");
  transito(g, t, 822, 215, 8, 0.5, ["#ffd24a", "#ffd24a", "#e5484d", "#38a8f0"], 90, 1);
  K.at(g, K.loop(500 + t * 40, W + 400) - 200, 950, 1, () => { K.poly(g, "#f4a83a", [-150, -26, 160, -26, 130, 24, -125, 24]); K.box(g, -100, -70, 190, 44, "#fff4e0"); K.windows(g, -88, -60, 5, 1, 24, 24, 12, 0, t, 216); K.box(g, -20, -100, 40, 32, "#c85a3a"); K.smoke(g, t, 0, -108, "#dcd4ee", 9, 90, -90, 5); });
  K.at(g, K.loop(1100 + t * 70, W + 300) - 150, 250 + sin(t) * 14, 1, () => { K.el(g, 0, 0, 54, 28, "#e5484d"); K.disc(g, 26, -4, 16, "#bfe8ff"); K.line(g, "#e5484d", 10, [-40, 0, -100, -8]); K.el(g, -102, -12, 6, 22 * abs(cos(t * 30)) + 3, "#dfe4f2"); K.el(g, 0, -40, 92 * abs(cos(t * 22)) + 12, 5, "#dfe4f2"); K.line(g, "#dfe4f2", 5, [-34, 40, 40, 40]); });
  K.fireworks(g, t + 0.6, 217, 4, 140, 90, 500, 200, ["#ff5d8f", "#ffd24a", "#5ad8ff", "#8aff9a"]);
};

const fuji = (g) => { K.sp(g, "M250 740C500 560 690 340 750 230Q800 205 850 230C910 340 1100 560 1350 740Z", "#6a78b8"); K.sp(g, "M750 230Q800 205 850 230C875 275 908 330 945 385L900 360L875 410L835 355L800 400L762 350L730 405L700 362L655 385C692 330 725 275 750 230Z", "#f8f4ff"); };
const pagoda = (g, x, base, s, t) => K.at(g, x, base, s, () => {
  for (let k = 0; k < 5; k++) { const y = -k * 92, w = 150 - k * 18; K.box(g, -w * 0.62, y - 70, w * 1.24, 70, "#d9443a"); K.windows(g, -w * 0.45, y - 55, 3, 1, w * 0.18, 40, w * 0.18, 0, t, k + 3, "#ffe8a0", "#5a2430"); K.sp(g, `M${-w - 30} ${y - 62}Q${-w * 0.6} ${y - 74} ${-w * 0.55} ${y - 100}H${w * 0.55}Q${w * 0.6} ${y - 74} ${w + 30} ${y - 62}Z`, "#2e3458"); K.disc(g, -w - 22, y - 58, 7, "#f2c65a"); K.disc(g, w + 22, y - 58, 7, "#f2c65a"); }
  K.line(g, "#f2c65a", 9, [0, -468, 0, -560]); for (let k = 0; k < 4; k++) K.el(g, 0, -490 - k * 18, 20 - k * 3, 5, "#f2c65a");
});
const tokio = (g, t) => {
  K.sky(g, ["#7ab8f0", "#c8d8fa", "#ffd8e0", "#ffc0b8"]);
  K.glow(g, 300, 200, 300, "#fff0d0", 0.9); K.disc(g, 300, 200, 80, "#ff8a7a");
  K.clouds(g, t, 221, 6, 70, 220, "#ffffff", "#f0d0e0", 10);
  fuji(g); K.flock(g, t, 222, 9, 160, 200, "#4a4a7a");
  manzana(g, t, 223, 740, 70, 170, ["#c8a8c8", "#b8a0c8", "#d8b8c8"], { on: "#fff0c0", off: "#8878a8" });
  manzana(g, t, 224, 800, 80, 220, ["#5a6a9a", "#8a5a8a", "#4a7a9a", "#e8d0d8"], { x1: 520 });
  for (const [x, y, c] of [[60, 600, "#ff5d8f"], [200, 650, "#38c6d6"], [390, 610, "#ffb03a"]]) { K.glow(g, x + 26, y + 70, 110, c, 0.45 + 0.2 * sin(t * 4 + x)); K.rr(g, x, y, 52, 150, 10, c); for (let k = 0; k < 4; k++) { K.box(g, x + 12, y + 14 + k * 33, 28, 5, "#fff"); K.box(g, x + 23, y + 10 + k * 33, 6, 26, "#fff"); K.box(g, x + 14, y + 28 + k * 33, 24, 4, "#fff"); } }
  K.hills(g, 830, 50, "#8fc08a", 225);
  pagoda(g, 1280, 830, 1, t);
  K.water(g, t, 870, H, ["#a8c8ee", "#7a8ac8", "#4a5a98"], ["#ffffff", "#ffd8e0"], 226, 130);
  K.sp(g, "M400 900Q620 760 840 900H800Q620 800 440 900Z", "#d9443a"); for (let k = 0; k <= 10; k++) { const p = k / 10, x = 410 + p * 420, y = 882 * (1 - p) ** 2 + 2 * p * (1 - p) * 740 + 882 * p * p; K.line(g, "#d9443a", 8, [x, y, x, y - 36]); } K.curve(g, "#a82a28", 9, 410, 846, 620, 706, 830, 846);
  const arbol = (x, y, s, seed) => K.tree(g, x, y, s, ["#ffd6e4", "#ff9ec0", "#f2709c"], t, seed, "#6a3a3a");
  arbol(120, 960, 1.7, 3); arbol(1520, 940, 1.55, 7); arbol(960, 890, 0.6, 9); arbol(330, 870, 0.5, 5);
  for (const [x, c] of [[880, "#e5484d"], [1000, "#e5484d"], [1120, "#ffb03a"]]) { const s = sin(t * 2 + x) * 8; K.line(g, "#4a2a30", 4, [x, 640, x + s, 690]); K.glow(g, x + s, 718, 60, c, 0.6); K.el(g, x + s, 718, 30, 36, c); for (const d of [-10, 10]) K.curve(g, "rgba(255,255,255,.45)", 3, x + s + d, 685, x + s + d * 2.4, 718, x + s + d, 751); K.box(g, x + s - 14, 678, 28, 9, "#3a2028"); K.box(g, x + s - 14, 750, 28, 9, "#3a2028"); }
  K.line(g, "#4a2a30", 6, [830, 640, 1180, 640]);
  const tx = K.loop(t * 260 + 700, W + 1400) - 700;
  K.at(g, tx, 786, 1, () => { K.sp(g, "M-330-40H260Q340-36 370 0H-330Z", "#f8f8ff"); K.box(g, -330, -14, 660, 8, "#3a6ad0"); K.windows(g, -310, -34, 12, 1, 30, 16, 18, 0, t, 227, "#5a7ab8", "#38508a"); K.poly(g, "#38508a", [280, -32, 330, -22, 344, -10, 290, -14]); });
  K.box(g, 0, 784, W, 9, "#6a6a98");
  K.petals(g, t, 228, 90, ["#ffb3c7", "#ff9ec0", "#fff0f4"], 55);
};

const casaV = (g, t, x, w, h, c, seed) => {
  const y = 760 - h;
  K.box(g, x, y, w, h + 40, c); K.box(g, x, y - 14, w, 18, "#f4e0c0"); K.poly(g, "#c8643c", [x - 8, y - 12, x + 20, y - 46, x + w - 20, y - 46, x + w + 8, y - 12]);
  const R = K.rng(seed), cols = max(1, floor((w - 20) / 62));
  for (let r = 0; r < floor((h - 90) / 90); r++) for (let k = 0; k < cols; k++) {
    const wx = x + 18 + k * ((w - 36) / cols), wy = y + 34 + r * 90, lit = R() + 0.1 * sin(t * 0.7 + k + r) < 0.4;
    g.fillStyle = lit ? "#ffe28a" : "#3a4a70"; g.beginPath(); g.roundRect(wx, wy, 32, 52, [16, 16, 0, 0]); g.fill();
    K.box(g, wx - 13, wy + 12, 11, 40, "#3a7a68"); K.box(g, wx + 34, wy + 12, 11, 40, "#3a7a68");
    if (R() < 0.45) { K.box(g, wx - 6, wy + 54, 44, 10, "#8a4a38"); for (let j = 0; j < 4; j++) K.disc(g, wx + j * 11, wy + 52, 7, ["#ff5d8f", "#ff8a3a", "#c85ac8"][j % 3]); }
  }
  g.fillStyle = "#4a2a30"; g.beginPath(); g.roundRect(x + w / 2 - 24, 700, 48, 80, [24, 24, 0, 0]); g.fill();
};
const gondola = (g, t, x, y, s, dir) => K.at(g, x, y + sin(t * 1.6 + x) * 6, s, () => {
  K.alpha(g, 0.3, () => K.el(g, 0, 34, 220, 16, "#10304a"));
  K.sp(g, "M-240-55C-190-10-120 22 0 26C130 30 200 0 250-72C262-92 278-82 268-62C240 20 160 52 0 52C-150 52-220 10-240-55Z", "#1c1a2e");
  K.sp(g, "M-190-8C-100 26 120 28 205-18", null, "#f2c65a", 5); K.rr(g, -30, -18, 90, 36, 14, "#a82a38");
  const r = sin(t * 2 + x) * 0.16;
  K.line(g, "#2a2438", 13, [-160, 0, -150, -60]); K.line(g, "#2a2438", 13, [-130, 0, -138, -60]);
  K.rr(g, -172, -135, 56, 82, 18, "#ffffff"); for (let k = 0; k < 4; k++) K.box(g, -172, -122 + k * 19, 56, 9, "#e5484d");
  K.disc(g, -144, -158, 24, "#f0c8a0"); K.el(g, -144, -175, 36, 9, "#e8d08a"); K.rr(g, -162, -194, 36, 20, 8, "#e8d08a"); K.box(g, -162, -182, 36, 6, "#e5484d");
  K.at(g, -130, -92, 1, () => { K.line(g, "#8a5a3a", 9, [-40, -50, 90, 170]); K.line(g, "#ffffff", 13, [-20, -20, 8, 4]); }, r);
  for (const [px, c] of [[10, "#3a6ad0"], [55, "#f2a84b"]]) { K.rr(g, px - 18, -62, 36, 50, 14, c); K.disc(g, px, -78, 19, "#f0c8a0"); K.smile(g, px, -76, 8, "#5a2a2a", 3); }
}, 0, dir);
const venecia = (g, t) => {
  K.sky(g, ["#5a9ae0", "#a8d8f8", "#ffe8c0"]);
  K.glow(g, 1300, 150, 320, "#fff0b0", 0.9); K.disc(g, 1300, 150, 70, "#fff0a0");
  K.clouds(g, t, 231, 6, 60, 200, "#ffffff", "#dceaf8", 10); K.flock(g, t, 232, 12, 120, 200, "#ffffff");
  K.box(g, 700, 200, 96, 560, "#c8644c"); K.box(g, 690, 250, 116, 70, "#f4e0c0"); K.windows(g, 706, 262, 3, 1, 20, 46, 12, 0, 0, 1, "#5a3a40", "#5a3a40"); K.poly(g, "#4a9a8a", [690, 200, 748, 90, 806, 200]); K.disc(g, 748, 88, 12, "#f2c65a");
  g.fillStyle = "#e8d8c8"; g.beginPath(); g.ellipse(930, 480, 120, 110, 0, PI, TAU); g.fill(); K.box(g, 810, 480, 240, 280, "#f4e8d8"); K.line(g, "#f2c65a", 9, [930, 372, 930, 330]); K.windows(g, 840, 510, 4, 2, 30, 60, 24, 30, t, 233, "#5a7ab0", "#3a4a70");
  let x = -20; for (const [w, h, c, s] of [[180, 390, "#f29a6a", 1], [150, 300, "#f4d07a", 2], [200, 440, "#e86a6a", 3], [170, 330, "#e8b0c8", 4]]) { casaV(g, t, x, w, h, c, s); x += w + 6; }
  x = 1060; for (const [w, h, c, s] of [[170, 340, "#f4c05a", 5], [190, 440, "#e8806a", 6], [200, 320, "#8ac8b8", 7]]) { casaV(g, t, x, w, h, c, s); x += w + 6; }
  K.box(g, 0, 752, W, 26, "#c8b098");
  K.water(g, t, 776, H, ["#68c8c0", "#2a8a9a", "#165070"], ["#f29a6a", "#f4d07a", "#e8b0c8", "#d8fff4"], 234, 320);
  K.sp(g, "M560 778Q800 610 1040 778H970Q800 660 630 778Z", "#f4e8d8", "#b09880", 5); K.curve(g, "#d8c0a8", 12, 570, 735, 800, 575, 1030, 735); for (let k = 0; k <= 12; k++) { const p = k / 12, px = 570 + p * 460, py = 735 * (1 - p) ** 2 + 2 * p * (1 - p) * 575 + 735 * p * p; K.line(g, "#d8c0a8", 8, [px, py, px, py + 30]); }
  for (const [px, ph] of [[90, 0], [140, 1], [1440, 2], [1500, 3]]) { K.line(g, "#8a5a3a", 18, [px, 760, px, 890]); for (let k = 0; k < 4; k++) K.line(g, ["#e5484d", "#3a6ad0"][floor(ph / 2)], 12, [px - 9, 772 + k * 28, px + 9, 760 + k * 28]); K.disc(g, px, 754, 13, "#f2c65a"); }
  gondola(g, t, K.loop(560 + t * 36, W + 600) - 300, 920, 1.15, 1);
  gondola(g, t, K.loop(1300 - t * 26, W + 600) - 300, 830, 0.6, -1);
  gente(g, t, 235, 10, 752, 0.55, ["#e5484d", "#3a6ad0", "#f2a84b", "#38a878"]);
};

const londres = (g, t) => {
  K.sky(g, ["#283a6a", "#6a7aa8", "#c8a8b8", "#f4c8a0"]);
  K.clouds(g, t, 241, 11, 40, 320, "#d8d0e4", "#9a94b8", 14); K.flock(g, t, 242, 10, 150, 220, "#2a2a4a");
  manzana(g, t, 243, 700, 80, 180, ["#7a7098", "#6a6488", "#8a7aa0"], { roof: "pico", roofColor: "#5a5078", on: "#ffe8b0", off: "#4a4468" });
  const rx = 420, ry = 500, giro = t * 0.12;
  K.line(g, "#dfe4f2", 16, [rx - 120, 780, rx, ry, rx + 120, 780]);
  for (let i = 0; i < 20; i++) { const a = giro + (i / 20) * TAU; K.line(g, "rgba(235,240,255,.7)", 4, [rx, ry, rx + cos(a) * 270, ry + sin(a) * 270]); }
  g.strokeStyle = "#f4f6ff"; g.lineWidth = 12; g.beginPath(); g.arc(rx, ry, 270, 0, TAU); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(rx, ry, 248, 0, TAU); g.stroke();
  for (let i = 0; i < 20; i++) { const a = giro + (i / 20) * TAU, px = rx + cos(a) * 292, py = ry + sin(a) * 292, c = ["#ff5d6c", "#ffd24a", "#5ad8ff", "#8aff9a"][i % 4]; K.glow(g, px, py, 36, c, 0.6); K.rr(g, px - 17, py - 13, 34, 27, 12, c); K.box(g, px - 10, py - 7, 20, 9, "#fff6e0"); }
  K.disc(g, rx, ry, 26, "#f2c65a");
  const bx = 1140;
  K.box(g, bx, 190, 170, 600, "#d9a860"); for (let k = 0; k < 5; k++) K.box(g, bx + 14 + k * 34, 430, 10, 340, "#b8864a");
  K.box(g, bx - 14, 250, 198, 180, "#e8c078"); K.disc(g, bx + 85, 340, 74, "#8a5a30"); K.disc(g, bx + 85, 340, 63, "#fff6e0"); K.glow(g, bx + 85, 340, 110, "#fff0b0", 0.5);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; K.line(g, "#4a3020", 4, [bx + 85 + cos(a) * 49, 340 + sin(a) * 49, bx + 85 + cos(a) * 58, 340 + sin(a) * 58]); }
  for (const [len, w, a] of [[34, 9, -PI * 0.83 + t * 0.05], [52, 6, -PI * 0.17 + t * 0.6]]) K.line(g, "#2a1c14", w, [bx + 85, 340, bx + 85 + cos(a) * len, 340 + sin(a) * len]);
  K.poly(g, "#4a5a68", [bx - 20, 252, bx + 30, 160, bx + 140, 160, bx + 190, 252]); K.box(g, bx + 40, 100, 90, 62, "#e8c078"); K.windows(g, bx + 50, 112, 3, 1, 18, 38, 12, 0, t, 244, "#ffe28a", "#5a3a20"); K.poly(g, "#4a5a68", [bx + 30, 102, bx + 85, 10, bx + 140, 102]); K.disc(g, bx + 85, 12, 10, "#f2c65a");
  manzana(g, t, 245, 790, 130, 200, ["#c89a68", "#b88a5a", "#d8aa74"], { roof: "pico", roofColor: "#5a5068", x0: 1310 });
  manzana(g, t, 246, 790, 90, 150, ["#c8705a", "#a85a52", "#d88a68"], { roof: "pico", roofColor: "#4a4058", x0: 640, x1: 1100, on: "#ffe28a" });
  K.water(g, t, 850, H, ["#7a7a9a", "#3a4a72", "#1c2848"], ["#f4c8a0", "#ffe8b0", "#a8b8e0"], 247, 220);
  K.box(g, 0, 782, W, 44, "#8a4a40"); for (let x = 0; x < W; x += 210) { K.box(g, x, 826, 34, 110, "#6a362e"); K.curve(g, "#6a362e", 16, x + 34, 870, x + 122, 790, x + 210, 870); }
  const bus = (x, dir) => K.at(g, x, 772, 0.85, () => { K.rr(g, -120, -130, 240, 136, 22, "#e0303a"); K.windows(g, -105, -116, 5, 1, 34, 38, 9, 0, t, 248, "#ffe8a8", "#bfe8ff"); K.windows(g, -105, -58, 4, 1, 34, 36, 9, 0, t, 249, "#bfe8ff", "#bfe8ff"); K.box(g, -120, -72, 240, 9, "#f4e0c0"); K.rr(g, 74, -58, 32, 58, 4, "#3a2030"); for (const d of [-70, 68]) { K.disc(g, d, 8, 24, "#1c1828"); K.disc(g, d, 8, 10, "#c4cbe0"); } }, 0, dir);
  bus(K.loop(560 + t * 90, W + 400) - 200, 1);
  transito(g, t, 772, 250, 3, 0.55, ["#1c1828", "#3a6ad0", "#38a878"], 70, -1);
  for (const x of [80, 240, 760, 940, 1500]) farola(g, t, x, 782, 0.7);
  if (t) K.fall(g, t, 251, 110, 620, 4, (x, y) => K.line(g, "rgba(210,225,255,.4)", 2, [x, y, x - 5, y + 22]));
};

const rio = (g, t) => {
  K.sky(g, ["#2a8ae0", "#7ad0f0", "#fff0b8"], 0, 700);
  K.glow(g, 230, 170, 340, "#fff4a0"); K.disc(g, 230, 170, 84, "#ffe050");
  K.clouds(g, t, 261, 6, 60, 220, "#ffffff", "#d0ecfa", 11); K.flock(g, t, 262, 12, 150, 220, "#1c4a70");
  K.sp(g, "M760 720C820 560 880 420 950 300C990 240 1040 250 1060 310C1090 420 1150 560 1300 720Z", "#3f8a68");
  K.sp(g, "M1140 720C1230 640 1280 520 1350 500C1440 490 1500 640 1600 720Z", "#4a9a70");
  K.sp(g, "M980 265C990 250 1020 245 1040 260L1050 290L975 295Z", "#8a9a90");
  K.line(g, "#f4f0e8", 13, [1012, 260, 1012, 170]); K.line(g, "#f4f0e8", 9, [962, 196, 1062, 196]); K.disc(g, 1012, 160, 13, "#f4f0e8"); K.glow(g, 1012, 195, 90, "#fffbe0", 0.6);
  K.curve(g, "#3a5a58", 4, 1012, 300, 1180, 470, 1350, 505);
  const p = (sin(t * 0.35) + 1) / 2, cx = 1030 + p * 290, cy = 325 * (1 - p) ** 2 + 2 * p * (1 - p) * 465 + 505 * p * p;
  K.line(g, "#3a5a58", 4, [cx, cy, cx, cy + 16]); K.rr(g, cx - 26, cy + 14, 52, 38, 12, "#e5484d"); K.box(g, cx - 18, cy + 21, 36, 14, "#fff6e0");
  K.hills(g, 700, 90, "#4a9a62", 263);
  manzana(g, t, 264, 720, 60, 220, ["#ffffff", "#ffe0c0", "#c8e8f0", "#ffd0d8", "#f4f0d0"], { w0: 56, w1: 44, on: "#ffd87a", off: "#5a8ab8", x1: 820 });
  K.water(g, t, 710, 860, ["#58d0e0", "#1a9ac8"], ["#ffffff", "#d0fff8"], 265, 130);
  for (const [x, v, c] of [[300, 26, "#ff5d6c"], [900, -18, "#ffb03a"], [1300, 14, "#8a5ae0"]]) { const px = K.loop(x + t * v, W + 200) - 100, y = 770 + sin(t * 2 + x) * 5; K.poly(g, "#fff", [px, y - 100, px, y - 8, px + 58, y - 8]); K.poly(g, c, [px - 6, y - 90, px - 6, y - 8, px - 48, y - 8]); K.poly(g, c, [px - 58, y, px + 66, y, px + 44, y + 22, px - 38, y + 22]); }
  K.sp(g, "M0 850C300 800 650 880 1000 840C1250 815 1450 830 1600 850V1000H0Z", "#ffe0a0");
  K.pebbles(g, 266, 130, 0, 870, W, 130, ["#fff0c8", "#e8c07a"], 7);
  for (let x = -20; x < W; x += 84) K.curve(g, "#5a4a58", 16, x, 978, x + 21, 946, x + 42, 978), K.curve(g, "#5a4a58", 16, x + 42, 978, x + 63, 1010, x + 84, 978);
  for (const [x, c] of [[220, "#e5484d"], [520, "#3a8ae0"], [860, "#38a878"], [1180, "#f26aa0"]]) { K.line(g, "#8a5a3a", 8, [x, 930, x + 20, 830]); for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? "#fff" : c; g.beginPath(); g.moveTo(x + 20, 822); g.arc(x + 20, 868, 92, PI * 1.13 + (k * PI * 0.74) / 6, PI * 1.13 + ((k + 1) * PI * 0.74) / 6); g.fill(); } K.rr(g, x + 50, 918, 100, 30, 8, ["#ffd24a", "#8a5ae0"][floor(x / 500) % 2]); }
  palm(g, t, 70, 960); K.palm(g, 1500, 940, 1.5, t, -40); K.palm(g, 1400, 900, 0.9, t, 30);
  const bx = 690 + sin(t * 1.3) * 90, by = 850 - abs(sin(t * 2.6)) * 120;
  K.disc(g, bx, by, 34, "#fff"); for (let k = 0; k < 3; k++) { g.fillStyle = ["#e5484d", "#ffd24a", "#3a8ae0"][k]; g.beginPath(); g.moveTo(bx, by); g.arc(bx, by, 34, t * 3 + (k * TAU) / 3, t * 3 + (k * TAU) / 3 + 1); g.fill(); }
  gente(g, t, 267, 9, 930, 0.9, ["#ffd24a", "#e5484d", "#38c6d6", "#8a5ae0"]);
  K.confetti(g, t, 268, 50, ["#ff5d8f", "#ffd24a", "#38d8a0", "#5a8aff"], 45);
};
const palm = (g, t, x, y) => K.palm(g, x, y, 1.6, t, 50);

const piramide = (g, x, base, h, w) => {
  K.poly(g, "#f2c272", [x - w, base, x, base - h, x + w * 0.25, base]); K.poly(g, "#c8894c", [x, base - h, x + w, base, x + w * 0.25, base]);
  for (let k = 1; k < 11; k++) { const p = k / 11, y = base - h + h * p; K.line(g, "rgba(120,70,30,.35)", 3, [x - w * p, y, x + w * 0.25 * p, y]); K.line(g, "rgba(90,50,20,.45)", 3, [x + w * 0.25 * p, y, x + w * p, y]); }
  K.poly(g, "#ffe8a8", [x - w * 0.09, base - h * 0.91, x, base - h, x + w * 0.09, base - h * 0.91]);
};
const camello = (g, t, x, y, s, ph, manta) => K.at(g, x, y, s, () => {
  const b = sin(t * 4 + ph) * 5;
  for (const [d, k, c] of [[-75, 0, "#a8703c"], [55, 2, "#a8703c"], [-45, 3.14, "#c98c50"], [85, 5.1, "#c98c50"]]) { const a = sin(t * 4 + ph + k) * 22; K.line(g, c, 22, [d, 0, d + a * 0.5, 58, d + a, 118 - max(0, cos(t * 4 + ph + k)) * 14]); }
  K.ball(g, 0, -10 + b, 118, 64, "#f0c080", "#c98c50", "#99642f"); K.ball(g, -5, -66 + b, 56, 50, "#f0c080", "#c98c50", "#99642f");
  K.line(g, "#c98c50", 34, [95, -20 + b, 140, -40 + b, 155, -105 + b]); K.ball(g, 175, -112 + b, 42, 27, "#f0c080", "#c98c50", "#99642f"); K.line(g, "#c98c50", 10, [155, -133 + b, 150, -154 + b]); K.eye(g, 180, -122 + b, 7, t, ph);
  K.line(g, "#a8703c", 8, [-112, -20 + b, -135, 30 + sin(t * 3 + ph) * 10]);
  K.sp(g, "M-60-105Q-5-135 45-105L60-30H-70Z", manta); K.line(g, "#ffd24a", 7, [-68, -38 + b * 0.3, 58, -38 + b * 0.3]);
  K.rr(g, -28, -168 + b, 46, 60, 18, "#f4f0e8"); K.disc(g, -5, -188 + b, 22, "#c98a62"); K.el(g, -5, -202 + b, 26, 15, manta);
}, 0, 1);
const egipto = (g, t) => {
  K.sky(g, ["#3a3a90", "#c86a8a", "#ff9a5a", "#ffd47a"], 0, 690);
  K.stars(g, t, 271, 70, 0, 0, W, 200);
  K.glow(g, 1210, 440, 420, "#ffe880", 0.95); K.disc(g, 1210, 450, 110, "#fff0a0");
  K.clouds(g, t, 272, 5, 90, 200, "#ffb8a0", "#c8708a", 8); K.flock(g, t, 273, 11, 150, 220, "#4a2a4a");
  K.hills(g, 700, 60, "#c87a50", 274);
  piramide(g, 380, 720, 430, 330); piramide(g, 850, 725, 330, 260); piramide(g, 1330, 715, 220, 180);
  K.hills(g, 750, 50, "#e8a858", 275);
  K.at(g, 1360, 770, 1, () => { K.rr(g, -150, -70, 300, 90, 30, "#d99a58"); K.box(g, -200, -20, 130, 44, "#d99a58"); K.sp(g, "M20-70L30-150Q80-200 130-150L142-60L108-72L104-140H56L52-70Z", "#c8894c"); K.ball(g, 80, -120, 36, 44, "#f4c890", "#d99a58", "#a86c38"); for (const d of [-13, 13]) K.disc(g, 80 + d, -130, 5, "#5a3418"); K.curve(g, "#5a3418", 4, 66, -103, 80, -96, 94, -103); });
  K.water(g, t, 800, 900, ["#3ab0b8", "#1c6a98"], ["#ffd47a", "#fff0c0", "#8ae0e0"], 276, 90);
  const bx = K.loop(520 + t * 26, W + 300) - 150; K.poly(g, "#fff4e0", [bx, 700, bx + 6, 842, bx + 100, 842]); K.sp(g, `M${bx - 90} 845Q${bx} 885 ${bx + 100} 845Z`, "#8a4a30"); K.line(g, "#8a4a30", 6, [bx, 845, bx, 692]);
  for (const [x, s] of [[80, 1], [190, 0.75], [1010, 0.7], [1500, 1.05], [760, 0.5]]) { K.palm(g, x, 815, s, t, x % 3 ? 40 : -30); for (let k = 0; k < 5; k++) K.tuft(g, x - 60 + k * 30, 822, 34, "#4a8a3a", sin(t * 2 + k) * 5); }
  K.hills(g, 940, 50, "#d9944a", 277);
  for (let i = 0; i < 26; i++) K.curve(g, "rgba(150,90,40,.4)", 4, (i * 131) % W, 915 + (i % 5) * 18, ((i * 131) % W) + 60, 900 + (i % 5) * 18, ((i * 131) % W) + 130, 917 + (i % 5) * 18);
  const cx = K.loop(t * 26, W + 500);
  for (const [dx, s, ph, c] of [[430, 1, 0, "#e5484d"], [800, 0.9, 1.6, "#3a6ad0"], [1140, 0.82, 3.1, "#38a878"]]) camello(g, t, K.loop(cx + dx, W + 500) - 250, 852, s, ph, c);
  K.pebbles(g, 278, 80, 0, 940, W, 60, ["#c8803c", "#f4c878"], 8);
};

const opera = (g, x, base, s) => K.at(g, x, base, s, () => {
  const vela = (px, w, h, dir) => { g.fillStyle = K.lg(g, px - w, -h, px + w, 0, "#ffffff", "#f4ecdc", "#cabfae"); g.beginPath(); g.moveTo(px - w * dir, 0); g.quadraticCurveTo(px - w * 0.5 * dir, -h * 0.95, px + w * 0.75 * dir, -h); g.quadraticCurveTo(px + w * 0.45 * dir, -h * 0.4, px + w * dir, 0); g.fill(); for (let k = 1; k < 5; k++) K.curve(g, "rgba(150,130,120,.4)", 3, px + w * (-1 + k * 0.4) * dir, -8, px + w * (-0.4 + k * 0.22) * dir, -h * 0.7, px + w * 0.72 * dir, -h + 6); };
  vela(-250, 105, 190, -1); vela(-130, 130, 270, -1); vela(10, 150, 330, -1); vela(120, 120, 250, 1); vela(235, 90, 175, 1);
  K.rr(g, -380, -6, 750, 44, 12, "#d8b0a0"); K.windows(g, -360, 6, 24, 1, 16, 22, 15, 0, 0, 281, "#ffe28a", "#8a6a70"); K.box(g, -400, 38, 790, 30, "#b8887c");
});
const sidney = (g, t) => {
  K.sky(g, ["#14184e", "#3a2c7a", "#9a4a94", "#ff8a7a"], 0, 740);
  K.stars(g, t, 282, 160, 0, 0, W, 400);
  K.fireworks(g, t + 1.1, 283, 8, 80, 60, 1440, 320, ["#ff5d8f", "#ffd24a", "#5ad8ff", "#8aff9a", "#c98bff", "#ff9a3a"]);
  manzana(g, t, 284, 730, 70, 250, ["#2e2a66", "#383478", "#262258"], { on: "#ffd88a", off: "#1c1a46", x1: 600 });
  const px = 1210;
  g.strokeStyle = "#8a86b8"; g.lineWidth = 26; g.beginPath(); g.moveTo(px - 430, 725); g.quadraticCurveTo(px, 250, px + 430, 725); g.stroke();
  g.lineWidth = 16; g.beginPath(); g.moveTo(px - 430, 725); g.quadraticCurveTo(px, 380, px + 430, 725); g.stroke();
  for (let k = 1; k < 16; k++) { const p = k / 16, x = px - 430 + 860 * p, y1 = 725 - 950 * p * (1 - p), y2 = 725 - 690 * p * (1 - p); K.line(g, "#8a86b8", 5, [x, y1, x, y2]); K.line(g, "#8a86b8", 4, [x, y2, x, 725]); K.disc(g, x, y1, 6, k % 2 ? "#ffe28a" : "#ff8ab0"); K.glow(g, x, y1, 26, "#ffe28a", 0.4 + 0.4 * sin(t * 4 + k)); }
  K.box(g, px - 450, 690, 900, 20, "#5a5688");
  for (const x of [px - 440, px + 390]) { K.box(g, x, 600, 50, 140, "#c8a890"); K.box(g, x - 8, 590, 66, 16, "#a8887a"); }
  K.water(g, t, 735, H, ["#6a4a90", "#243070", "#0c1440"], ["#ffd88a", "#ff8ab0", "#8ad0ff", "#8aff9a"], 285, 320);
  opera(g, 600, 760, 1.15);
  for (const [x, v, s] of [[300, 34, 1], [1200, -26, 0.75]]) K.at(g, K.loop(x + t * v, W + 300) - 150, 910 + (s < 1 ? -50 : 20), s, () => { K.poly(g, "#38a878", [-110, -14, 120, -14, 92, 26, -92, 26]); K.rr(g, -75, -56, 140, 44, 12, "#f4f0e0"); K.windows(g, -62, -46, 5, 1, 17, 22, 9, 0, t, 286); K.alpha(g, 0.5, () => K.el(g, 0, 32, 150, 9, "#cfeeff")); }, 0, v > 0 ? 1 : -1);
  K.palm(g, 70, 1000, 1.2, t, 30); K.palm(g, 1540, 1010, 1.35, t, -40);
  K.sparkles(g, t, 287, 40, 0, 780, W, 220, "#ffe8b0", 12);
};

export default { paris, nuevayork, tokio, venecia, londres, rio, egipto, sidney };
