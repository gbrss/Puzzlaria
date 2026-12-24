import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

const luces = ["#ff5d6c", "#ffd24a", "#5ad8ff", "#8aff9a", "#ff9ae0"];
const carita = (g, t, x, y, s, ph, c = "#3a1a24") => { for (const d of [-1, 1]) K.eye(g, x + d * 22 * s, y, 8.5 * s, t, ph); K.smile(g, x, y + 14 * s, 12 * s, c, 4 * s); K.cheeks(g, x, y + 14 * s, 38 * s, 11 * s); };
const bombillo = (g, t, x, y, i, r = 10) => { const c = luces[i % 5], p = 0.55 + 0.45 * sin(t * 3.4 + i * 2.1); K.glow(g, x, y, r * 4.6, c, 0.65 * p); K.disc(g, x, y, r, c); K.disc(g, x - r * 0.3, y - r * 0.3, r * 0.3, "rgba(255,255,255,.85)"); };
const guirnalda = (g, t, x0, y0, x1, y1, cuelga, n, seed = 0) => { K.curve(g, "#1f5a40", 14, x0, y0, (x0 + x1) / 2, (y0 + y1) / 2 + cuelga, x1, y1); for (let k = 0; k <= n; k++) { const p = k / n; bombillo(g, t, x0 + (x1 - x0) * p, y0 + (y1 - y0) * p + 2 * cuelga * p * (1 - p) + 12, k + seed, 9); } };
const bola = (g, x, y, r, c) => { K.box(g, x - r * 0.24, y - r * 1.3, r * 0.48, r * 0.42, "#f2c65a"); K.ball(g, x, y, r, r, "#ffffff", c, c); K.disc(g, x - r * 0.36, y - r * 0.38, r * 0.2, "rgba(255,255,255,.9)"); };
const regalo = (g, x, y, w, h, c, d) => { K.rr(g, x - w / 2, y - h, w, h, 10, c); K.box(g, x - w * 0.09, y - h, w * 0.18, h, d); K.box(g, x - w / 2 - 8, y - h - 18, w + 16, 30, c); K.box(g, x - w * 0.09, y - h - 18, w * 0.18, 30, d); for (const s of [-1, 1]) K.el(g, x + s * w * 0.18, y - h - 34, w * 0.19, w * 0.11, d, s * 0.45); K.disc(g, x, y - h - 24, w * 0.09, c); };
const estrella = (g, t, x, y, r) => { K.glow(g, x, y, r * 4, "#fff0a0", 0.6 + 0.3 * sin(t * 2.5)); g.fillStyle = "#ffd24a"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -PI / 2 + (k * PI) / 5, q = k % 2 ? r * 0.46 : r; g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.fill(); K.sparkle(g, x, y, r * 1.5 * abs(sin(t * 1.8)), "#fffbe0"); };
const calcetin = (g, t, x, y, c, ph) => K.at(g, x, y, 1, () => { K.sp(g, "M-34 0H34V96Q34 118 60 130Q88 146 70 168Q50 188 10 170Q-34 150-34 110Z", c); K.rr(g, -44, -12, 88, 36, 14, "#fff6ee"); K.el(g, 56, 154, 22, 17, "rgba(255,255,255,.7)", 0.5); for (let k = 0; k < 3; k++) K.sparkle(g, 0, 50 + k * 34, 11, "#fff6ee"); }, sin(t * 1.3 + ph) * 0.06);
const fuego = (g, t, x, y, w, h) => { K.glow(g, x, y - h * 0.4, w * 1.6, "#ff9a3a", 0.75 + 0.12 * sin(t * 11)); for (const [c, s] of [["#ff5a2a", 1], ["#ff9a2a", 0.72], ["#ffe06a", 0.42]]) for (let k = -2; k <= 2; k++) { const px = x + k * w * 0.16 * s, alto = h * s * (1 - abs(k) * 0.2) * (0.85 + 0.2 * sin(t * 8 + k * 2 + s * 5)), a = w * 0.13 * (0.5 + s * 0.5); K.sp(g, `M${px - a} ${y}Q${px - a * 1.2} ${y - alto * 0.5} ${px + sin(t * 6 + k) * a * 0.6} ${y - alto}Q${px + a * 1.2} ${y - alto * 0.5} ${px + a} ${y}Z`, c); } for (const d of [-1, 1]) K.line(g, "#6a3a22", h * 0.13, [x - d * w * 0.5, y + 8, x + d * w * 0.34, y - h * 0.1]); for (let i = 0; i < 10; i++) { const p = (t * 0.7 + i * 0.1) % 1; K.alpha(g, 1 - p, () => K.disc(g, x + sin(i * 7) * w * 0.4 + sin(t * 4 + i) * 10, y - p * h * 1.3, 4, "#ffd06a")); } };
const muro = (g, c, raya, y = 780) => { K.box(g, 0, 0, W, y, c); for (let x = 0; x < W; x += 80) K.box(g, x, 0, 34, y, raya); };
const piso = (g, y) => { K.box(g, 0, y, W, H - y, "#a86a42"); for (let k = 0; k < 4; k++) { K.box(g, 0, y + k * 62, W, 6, "#8a5030"); for (let x = (k % 2) * 160; x < W; x += 320) K.box(g, x, y + k * 62, 6, 62, "#8a5030"); } K.box(g, 0, y - 18, W, 22, "#f4e4d0"); };
const ventana = (g, t, x, y, w, h, seed) => { K.rr(g, x - 20, y - 20, w + 40, h + 40, 18, "#f4e4d0"); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); K.box(g, x, y, w, h, K.lg(g, 0, y, 0, y + h, "#16205a", "#4a5ab0")); K.disc(g, x + w * 0.75, y + h * 0.22, 34, "#fff4d0"); K.glow(g, x + w * 0.75, y + h * 0.22, 90, "#fff4d0", 0.5); K.el(g, x + w * 0.3, y + h + 20, w * 0.7, h * 0.24, "#e8f0ff"); for (const [px, s] of [[0.2, 0.42], [0.42, 0.3], [0.82, 0.36]]) K.pine(g, x + w * px, y + h - 20, h * s, "#1f5a52", t, true); K.fall(g, t, seed, 46, 36, 14, (px, py, i) => K.disc(g, px, py, 2 + (i % 3), "#fff"), x, y - 10, w, h + 20); g.restore(); K.box(g, x + w / 2 - 7, y, 14, h, "#f4e4d0"); K.box(g, x, y + h / 2 - 7, w, 14, "#f4e4d0"); K.rr(g, x - 30, y + h + 14, w + 60, 24, 8, "#e8d0b0"); };
const casita = (g, t, x, y, w, h, c, techo, seed) => { K.box(g, x, y - h, w, h, c); K.poly(g, techo, [x - 30, y - h + 6, x + w / 2, y - h - w * 0.52, x + w + 30, y - h + 6]); K.poly(g, "#ffffff", [x - 30, y - h + 6, x + w / 2, y - h - w * 0.52, x + w + 30, y - h + 6, x + w * 0.86, y - h - 4, x + w * 0.68, y - h - w * 0.26, x + w / 2, y - h - w * 0.2, x + w * 0.3, y - h - w * 0.28, x + w * 0.14, y - h - 4]); K.rr(g, x + w / 2 - 28, y - 92, 56, 92, 26, "#6a3a2a"); K.disc(g, x + w / 2 + 14, y - 44, 6, "#f2c65a"); K.disc(g, x + w / 2, y - 98, 24, "#2a6a48"); K.disc(g, x + w / 2, y - 98, 11, c); K.disc(g, x + w / 2, y - 76, 8, "#e5484d"); for (const d of [0.08, 0.7]) { const vx = x + w * d, vy = y - h * 0.72; K.glow(g, vx + w * 0.11, vy + 34, 90, "#ffd86a", 0.55 + 0.15 * sin(t * 2 + seed + d * 9)); K.rr(g, vx, vy, w * 0.22, 68, 8, "#ffe28a"); K.box(g, vx + w * 0.11 - 3, vy, 6, 68, "#8a5a3a"); K.box(g, vx, vy + 31, w * 0.22, 6, "#8a5a3a"); K.rr(g, vx - 8, vy + 66, w * 0.22 + 16, 13, 6, "#ffffff"); } for (let k = 0; k <= floor(w / 46); k++) bombillo(g, t, x + (k * w) / floor(w / 46), y - h + 18 + (k % 2) * 9, k + seed, 7); };
const muñequito = (g, t, x, y, s, ph) => K.at(g, x, y, s, () => { K.el(g, 0, 4, 110, 22, "rgba(70,90,150,.25)"); for (const [dy, r] of [[-85, 100], [-222, 74], [-336, 58]]) K.ball(g, 0, dy, r, r * 0.95, "#ffffff", "#f4f8ff", "#c4d4f4"); for (const d of [-1, 1]) K.line(g, "#6a3a22", 11, [d * 62, -240, d * 150, -290 + (d > 0 ? sin(t * 4 + ph) * 34 : 0), d * 176, -282 + (d > 0 ? sin(t * 4 + ph) * 44 : 0)]); K.rr(g, -60, -292, 120, 30, 14, "#e5484d"); K.sp(g, `M14-280L${62 + sin(t * 3) * 10}-180L${28 + sin(t * 3) * 10}-168L-8-270Z`, "#e5484d"); for (let k = 0; k < 3; k++) K.disc(g, 0, -238 + k * 36, 9, "#3a3450"); for (const d of [-20, 20]) K.eye(g, d, -350, 9, t, ph); K.poly(g, "#ff8a2a", [-4, -336, 58, -322, -4, -314]); K.smile(g, -2, -308, 20, "#3a3450", 5); K.cheeks(g, 0, -318, 40, 11); K.rr(g, -66, -394, 132, 18, 8, "#3a3450"); K.rr(g, -42, -466, 84, 78, 8, "#3a3450"); K.box(g, -42, -416, 84, 20, "#38a878"); });

const arbol = (g, t) => {
  muro(g, "#8a2a40", "rgba(255,255,255,.07)");
  ventana(g, t, 110, 130, 300, 420, 801);
  piso(g, 780);
  K.glow(g, 800, 420, 640, "#ffd890", 0.4);
  K.rr(g, 1100, 330, 450, 450, 18, "#c86a50"); for (let r = 0; r < 9; r++) for (let k = 0; k < 4; k++) K.rr(g, 1110 + k * 112 + (r % 2) * 40, 340 + r * 49, 100, 40, 5, "#d8806a");
  K.rr(g, 1070, 300, 510, 52, 12, "#f4e4d0"); K.rr(g, 1190, 500, 270, 280, 130, "#2a1420"); fuego(g, t, 1325, 762, 170, 190);
  guirnalda(g, t, 1075, 312, 1575, 312, 55, 9);
  calcetin(g, t, 1150, 380, "#38a878", 1); calcetin(g, t, 1500, 380, "#e5484d", 2);
  for (const [x, c] of [[1190, "#ffd24a"], [1300, "#5ab8f8"], [1430, "#38a878"]]) regalo(g, x, 302, 66, 56, c, "#e5484d");
  K.rr(g, 770, 750, 60, 70, 8, "#6a3a22"); K.poly(g, "#c8323a", [700, 800, 900, 800, 870, 880, 730, 880]); K.box(g, 692, 790, 216, 28, "#e5484d");
  for (let k = 0; k < 4; k++) { const y = 780 - k * 145, a = 300 - k * 55; g.fillStyle = K.lg(g, 800 - a, 0, 800 + a, 0, "#38a870", "#1f7a52", "#145a3c"); g.beginPath(); g.moveTo(800, y - 250 + k * 10); g.quadraticCurveTo(800 + a * 0.45, y - 80, 800 + a, y); for (let i = 1; i <= 6; i++) g.quadraticCurveTo(800 + a - (i - 0.5) * (a / 3), y + 46, 800 + a - i * (a / 3), y + (i === 6 ? 0 : 6)); g.quadraticCurveTo(800 - a * 0.45, y - 80, 800, y - 250 + k * 10); g.fill(); }
  for (let k = 0; k < 4; k++) { const y = 690 - k * 143, a = 240 - k * 50; K.curve(g, "#f2c65a", 8, 800 - a, y, 800, y + 80, 800 + a, y - 45); for (let i = 0; i <= 5 - k; i++) { const p = (i + 0.3) / (6 - k); bombillo(g, t, 800 - a + 2 * a * p, y + 2 * p * (1 - p) * 92 - p * 45 + 8, i + k * 2, 11); } }
  [[660, 735, 0], [930, 725, 1], [800, 615, 2], [690, 560, 3], [905, 545, 0], [740, 440, 1], [865, 420, 2], [800, 330, 3], [800, 730, 4]].forEach(([x, y, c]) => bola(g, x, y, 25, ["#e5484d", "#ffd24a", "#5a9aff", "#c86ae0", "#ff8a3a"][c]));
  estrella(g, t, 800, 160, 56);
  regalo(g, 500, 930, 170, 130, "#e5484d", "#ffd24a"); regalo(g, 660, 960, 130, 90, "#5ab8f8", "#ffffff"); regalo(g, 940, 950, 150, 120, "#8a6ae0", "#ff9ac0"); regalo(g, 1090, 920, 120, 160, "#38a878", "#e5484d"); regalo(g, 340, 900, 110, 90, "#ffd24a", "#38a878");
  K.at(g, 190, 900, 1, () => { K.el(g, 0, 0, 130, 62, "#e8a060"); K.el(g, -20, 12, 90, 36, "#f4c890"); K.disc(g, 90, -22, 56, "#e8a060"); for (const d of [-1, 1]) K.poly(g, "#e8a060", [90 + d * 48, -48, 90 + d * 40, -100, 90 + d * 6, -72]); for (const d of [-20, 20]) K.curve(g, "#5a2a1a", 5, 90 + d - 11, -28, 90 + d, -16, 90 + d + 11, -28); K.disc(g, 90, -8, 7, "#c8505a"); K.smile(g, 90, 2, 11, "#5a2a1a", 3); K.curve(g, "#d8884a", 30, -110, 10, -190, 40 + sin(t * 2) * 14, -80, 55); });
  for (let k = 0; k < 3; k++) { const p = (t * 0.35 + k / 3) % 1; K.alpha(g, t ? 1 - p : 0.8, () => { g.fillStyle = "#fff4e0"; g.font = `bold ${28 + k * 8}px sans-serif`; g.fillText("z", 290 + p * 70, 800 - p * 140); }); }
  K.sparkles(g, t, 802, 30, 500, 140, 600, 640, "#fff8d0", 15);
};

const reno = (g, t, x, y, s, ph, roja, corre = 1) => K.at(g, x, y, s, () => {
  const a = sin(t * 7 + ph) * corre;
  for (const [px, d] of [[-62, 1], [-30, -1], [42, -1], [72, 1]]) K.line(g, "#8a5030", 20, [px, 0, px + d * a * 30, 44, px + d * a * 52, 82]);
  K.el(g, 0, -8, 100, 54, "#b87040"); K.el(g, -20, 12, 66, 28, "#e8b888"); K.disc(g, -98, -30, 18, "#fff4e8");
  K.line(g, "#b87040", 48, [66, -20, 100, -84]); K.disc(g, 112, -106, 44, "#b87040"); K.el(g, 144, -90, 32, 25, "#e8b888");
  for (const d of [-1, 1]) { K.line(g, "#e8c890", 11, [106 + d * 14, -142, 96 + d * 36, -192, 112 + d * 52, -214]); K.line(g, "#e8c890", 9, [98 + d * 34, -188, 74 + d * 44, -204]); }
  K.el(g, 68, -132, 26, 13, "#a86034", 0.5);
  K.eye(g, 100, -116, 8, t, ph); K.eye(g, 130, -116, 8, t, ph);
  if (roja) K.glow(g, 172, -94, 70, "#ff4a4a", 0.7 + 0.3 * sin(t * 4));
  K.disc(g, 170, -94, 14, roja ? "#ff3a48" : "#4a2a22"); K.disc(g, 166, -98, 4, "rgba(255,255,255,.8)");
  K.curve(g, "#5a2a1a", 4, 138, -76, 150, -68, 162, -78);
  K.line(g, "#e5484d", 13, [74, -56, 108, -44]); K.disc(g, 94, -40, 11, "#f2c65a");
});
const santa = (g, t, x, y, s, ph = 0, mano = 1) => K.at(g, x, y, s, () => {
  K.ball(g, 0, -40, 62, 66, "#ff7a80", "#e0303c", "#981828"); K.box(g, -62, -34, 124, 18, "#2a2436"); K.rr(g, -16, -38, 32, 26, 6, "#f2c65a");
  K.disc(g, 0, -128, 46, "#f4c8a0");
  for (const [dx, dy, r] of [[0, -84, 30], [-30, -96, 22], [30, -96, 22], [-44, -116, 14], [44, -116, 14], [-16, -74, 20], [16, -74, 20]]) K.disc(g, dx, dy, r, "#ffffff");
  for (const d of [-17, 17]) K.eye(g, d, -138, 7, t, ph); K.disc(g, 0, -122, 11, "#f0a088"); for (const d of [-16, 16]) K.el(g, d, -106, 22, 11, "#ffffff", d / 60); K.cheeks(g, 0, -122, 32, 10);
  K.sp(g, "M-50-154Q-20-236 46-206Q76-190 78-160Q56-184 40-182L50-154Z", "#e0303c"); K.rr(g, -54, -166, 108, 24, 12, "#ffffff"); K.disc(g, 80, -154 + sin(t * 3) * 6, 17, "#ffffff");
  if (mano) { const m = sin(t * 5) * 22; K.line(g, "#e0303c", 30, [-44, -62, -96, -104 + m]); K.disc(g, -106, -114 + m, 19, "#2a6a48"); }
  K.line(g, "#e0303c", 28, [44, -62, 92, -52]); K.disc(g, 102, -50, 18, "#2a6a48");
});
const trineo = (g, t) => {
  K.sky(g, ["#0c1448", "#2a2a78", "#5a4a98", "#a86a98"]);
  K.stars(g, t, 811, 200, 0, 0, W, 720);
  K.disc(g, 1210, 250, 190, "#fff4d0"); K.glow(g, 1210, 250, 440, "#fff4d0", 0.55); for (const [dx, dy, r] of [[-70, -40, 34], [50, 60, 46], [80, -80, 22]]) K.disc(g, 1210 + dx, 250 + dy, r, "rgba(210,190,140,.4)");
  K.clouds(g, t, 812, 7, 420, 240, "rgba(160,150,220,.45)", undefined, 20);
  const y = sin(t * 1.1) * 30;
  K.at(g, 30, y + 20, 1, () => {
    K.curve(g, "#8a5030", 8, 420, 470, 760, 540, 1100, 380);
    for (let k = 0; k < 3; k++) reno(g, t, 690 + k * 230, 520 - k * 74 + sin(t * 2.4 + k * 1.4) * 18, 0.78, k * 2.1, k === 2);
    K.sp(g, "M120 470Q110 590 220 600H420Q480 590 490 520L520 440Q450 500 400 490H220Q180 470 180 420Q120 420 120 470Z", K.lg(g, 0, 420, 0, 600, "#ff6a70", "#d8323a", "#8a1a2a"));
    K.disc(g, 190, 436, 76, "#8a5a30"); K.line(g, "#f2c65a", 9, [150, 390, 230, 480]); regalo(g, 140, 430, 70, 60, "#38a878", "#ffffff"); regalo(g, 240, 396, 60, 72, "#8a6ae0", "#ffd24a");
    santa(g, t, 340, 520, 0.92, 1);
    K.sp(g, "M160 500H440Q470 500 476 526Q430 590 220 596Q130 592 124 500Q140 520 160 500Z", "#d8323a"); K.curve(g, "#f2c65a", 10, 140, 520, 300, 560, 468, 524);
    K.line(g, "#f2c65a", 14, [130, 650, 440, 650]); K.curve(g, "#f2c65a", 14, 440, 650, 520, 648, 505, 585); for (const x of [200, 380]) K.line(g, "#f2c65a", 11, [x, 596, x, 650]);
    K.glow(g, 476, 530, 70, "#fff0a0", 0.7); K.disc(g, 476, 530, 14, "#fff4b0");
    for (let i = 0; i < 90; i++) { const p = (i / 90 + t * 0.28) % 1; K.alpha(g, (1 - p) * 0.95, () => K.sparkle(g, 140 - p * 460 + sin(i * 9) * 26, 600 + p * 150 + sin(i * 5 + t * 3) * (14 + p * 56), 6 + (i % 5) * 4 * (1 - p), i % 3 ? "#ffe27a" : "#ffffff")); }
  });
  K.hills(g, 900, 90, "#7a86c8", 813);
  const R = K.rng(814); for (let x = -40; x < W;) { const w = 120 + R() * 70; casita(g, t, x, 965 - R() * 34, w, 92 + R() * 40, ["#c85a60", "#5a8ac8", "#d89a50", "#5aa888", "#9a6ab8"][floor(R() * 5)], "#6a4a7a", floor(x) + 50); x += w + 50 + R() * 40; }
  K.hills(g, 985, 20, "#f4f8ff", 815);
  K.snow(g, t, 816, 150, 5);
};

const pueblo = (g, t) => {
  K.sky(g, ["#1a2a68", "#4a58a8", "#c888b0", "#ffc8a0"], 0, 700);
  K.stars(g, t, 821, 110, 0, 0, W, 300); estrella(g, t, 240, 140, 30);
  K.disc(g, 1330, 140, 62, "#fff4d8"); K.glow(g, 1330, 140, 200, "#fff4d8", 0.5);
  K.peaks(g, 700, [[300, 260, 440], [900, 330, 420], [1420, 240, 380]], "#7a7ab8", "#62629c", "#ffffff");
  K.hills(g, 660, 70, "#dce6ff", 822);
  for (let i = 0; i < 30; i++) K.pine(g, i * 56 + 10, 690 + sin(i * 4) * 24, 80 + (i % 4) * 26, "#2a5a68", t, true);
  K.box(g, 726, 360, 148, 340, "#d8c8e0"); K.poly(g, "#4a5a98", [706, 366, 800, 190, 894, 366]); K.poly(g, "#ffffff", [760, 266, 800, 190, 840, 266, 818, 258, 800, 276, 780, 258]); K.line(g, "#f2c65a", 8, [800, 190, 800, 140]); K.line(g, "#f2c65a", 8, [780, 158, 820, 158]);
  K.disc(g, 800, 420, 46, "#fff6e0"); K.line(g, "#3a3450", 7, [800, 420, 800 + sin(t * 0.8) * 30, 420 - cos(t * 0.8) * 30]); K.line(g, "#3a3450", 7, [800, 420, 822, 420]); K.glow(g, 800, 540, 110, "#ffd86a", 0.6); K.rr(g, 772, 500, 56, 100, 28, "#ffe28a");
  casita(g, t, 100, 760, 250, 190, "#c85a60", "#7a3a50", 1); casita(g, t, 420, 730, 210, 170, "#5a8ac8", "#3a4a80", 4); casita(g, t, 940, 735, 220, 180, "#5aa888", "#2a5a58", 7); casita(g, t, 1240, 765, 270, 195, "#d89a50", "#8a4a38", 2);
  K.hills(g, 790, 26, "#f4f8ff", 823);
  K.el(g, 800, 880, 330, 74, "#a8d8f8"); K.el(g, 800, 874, 300, 58, "#c8ecff"); for (let k = 0; k < 4; k++) K.curve(g, "rgba(255,255,255,.8)", 4, 620 + k * 100, 870 + (k % 2) * 22, 660 + k * 100, 850 + (k % 2) * 22, 700 + k * 100, 868 + (k % 2) * 22);
  for (let k = 0; k < 3; k++) { const a = t * 0.8 + (k * TAU) / 3, x = 800 + cos(a) * 220, y = 868 + sin(a) * 36, c = ["#e5484d", "#ffd24a", "#38a878"][k]; K.line(g, "#4a4a78", 12, [x - 4, y - 24, x - 18, y + 4]); K.line(g, "#4a4a78", 12, [x + 4, y - 24, x + 18, y - 2]); K.rr(g, x - 20, y - 74, 40, 56, 16, c); K.line(g, c, 11, [x - 16, y - 58, x - 40, y - 52]); K.line(g, c, 11, [x + 16, y - 58, x + 40, y - 68]); K.disc(g, x, y - 92, 22, "#f0c8a0"); K.el(g, x, y - 104, 23, 15, c); K.disc(g, x, y - 120, 8, "#fff"); for (const d of [-8, 8]) K.eye(g, x + d, y - 90, 4, t, k); K.smile(g, x, y - 82, 7, "#7a3a2a", 3); }
  muñequito(g, t, 210, 965, 0.62, 1); K.pine(g, 1440, 990, 300, "#1f5a52", t, true); K.pine(g, 1540, 1000, 200, "#2a6a5a", t, true); K.pine(g, 60, 1000, 220, "#1f5a52", t, true);
  regalo(g, 1330, 960, 80, 66, "#e5484d", "#ffd24a");
  for (const x of [380, 1200]) { K.line(g, "#3a3450", 12, [x, 960, x, 760]); K.glow(g, x, 742, 130, "#ffe28a", 0.7); K.rr(g, x - 26, 720, 52, 56, 12, "#ffe8a0"); K.poly(g, "#3a3450", [x - 38, 724, x, 692, x + 38, 724]); }
  guirnalda(g, t, 380, 780, 1200, 780, 60, 18, 3);
  K.snow(g, t, 824, 190, 7);
};

const duende = (g, t, x, y, s, ph, c) => K.at(g, x, y - abs(sin(t * 4 + ph)) * 10, s, () => {
  for (const d of [-1, 1]) { K.line(g, "#e5484d", 17, [d * 18, -20, d * 20, 26]); K.el(g, d * 32, 30, 23, 12, "#2a6a48"); }
  K.poly(g, c, [-46, -10, -34, -100, 34, -100, 46, -10]); K.box(g, -42, -46, 84, 14, "#2a2436"); K.rr(g, -10, -49, 20, 20, 4, "#f2c65a");
  for (let k = -2; k <= 2; k++) K.poly(g, "#e5484d", [k * 22 - 14, -100, k * 22, -76, k * 22 + 14, -100]);
  for (const d of [-1, 1]) K.poly(g, "#f4c8a0", [d * 36, -148, d * 74, -166, d * 40, -124]);
  K.disc(g, 0, -136, 44, "#f4c8a0"); carita(g, t, 0, -138, 0.95, ph);
  K.sp(g, "M-46-158Q-20-236 30-232Q62-228 66-196Q40-212 30-198L46-158Z", c); K.rr(g, -50, -170, 100, 18, 9, "#e5484d"); K.disc(g, 68, -192 + sin(t * 5 + ph) * 7, 12, "#f2c65a");
});
const juguete = (g, t, x, y, tipo, c) => {
  if (tipo === 0) { K.disc(g, x, y - 26, 26, c); K.disc(g, x - 18, y - 50, 11, c); K.disc(g, x + 18, y - 50, 11, c); K.disc(g, x, y - 18, 12, "#fff0d8"); for (const d of [-9, 9]) K.disc(g, x + d, y - 33, 4, "#3a1a24"); }
  else if (tipo === 1) { K.rr(g, x - 40, y - 42, 56, 30, 8, c); K.rr(g, x + 8, y - 58, 34, 46, 8, "#ffd24a"); K.rr(g, x - 30, y - 62, 16, 22, 4, "#3a3450"); for (const d of [-24, 22]) rueditas(g, t, x + d, y - 10); }
  else if (tipo === 2) { for (const [dx, dy, col] of [[-22, 0, c], [22, 0, "#5ab8f8"], [0, -40, "#ffd24a"]]) { K.rr(g, x + dx - 20, y + dy - 40, 40, 40, 6, col); K.sparkle(g, x + dx, y + dy - 20, 11, "#fff"); } }
  else regalo(g, x, y, 64, 52, c, "#fff4e0");
};
const rueditas = (g, t, x, y) => { K.disc(g, x, y, 12, "#2a2436"); K.line(g, "#c4cbe0", 4, [x - cos(t * 6) * 9, y - sin(t * 6) * 9, x + cos(t * 6) * 9, y + sin(t * 6) * 9]); };
const taller = (g, t) => {
  muro(g, "#2a6a68", "rgba(255,255,255,.07)", 860);
  ventana(g, t, 640, 110, 320, 300, 831);
  guirnalda(g, t, -10, 40, 800, 40, 90, 14); guirnalda(g, t, 800, 40, 1610, 40, 90, 14, 2);
  for (const [x0, w] of [[60, 460], [1080, 460]]) for (let k = 0; k < 2; k++) { const y = 270 + k * 170; K.box(g, x0, y, w, 24, "#c8906a"); K.box(g, x0, y, w, 8, "#e8b888"); for (let i = 0; i < 5; i++) juguete(g, t, x0 + 55 + i * 88, y, (i + k * 2 + (x0 > 500 ? 1 : 0)) % 4, ["#e5484d", "#c87a40", "#8a6ae0", "#38a878", "#ff8ab0"][(i + k) % 5]); }
  piso(g, 860);
  K.at(g, 800, 260, 0.5, () => { K.disc(g, 0, 0, 100, "#f4e4d0"); K.disc(g, 0, 0, 80, "#fffaf0"); }, 0);
  K.line(g, "#3a3450", 6, [800, 260, 800 + sin(t) * 32, 260 - cos(t) * 32]); K.line(g, "#3a3450", 6, [800, 260, 824, 266]);
  santa(g, t, 800, 690, 1.45, 0, 0);
  K.rr(g, 874, 500, 120, 150, 8, "#fff4d8"); for (let k = 0; k < 5; k++) K.box(g, 890, 522 + k * 24, 70 + (k % 2) * 14, 7, "#8a6a5a"); K.line(g, "#c8323a", 9, [975, 600, 1014 + sin(t * 8) * 8, 540]);
  duende(g, t, 280, 680, 1.15, 0, "#38a878"); duende(g, t, 530, 690, 1.05, 2, "#8a6ae0"); duende(g, t, 1090, 690, 1.05, 4, "#38a878"); duende(g, t, 1340, 680, 1.15, 1, "#3a8ac8");
  K.box(g, 120, 680, 1360, 44, "#c8805a"); K.box(g, 120, 680, 1360, 12, "#e8a878"); K.box(g, 150, 724, 1300, 130, "#a86040"); for (let k = 0; k < 6; k++) K.rr(g, 180 + k * 214, 744, 180, 90, 10, "#b87050");
  juguete(g, t, 230, 684, 1, "#e5484d"); juguete(g, t, 420, 684, 0, "#c87a40"); juguete(g, t, 660, 684, 2, "#38a878"); juguete(g, t, 970, 684, 0, "#ff8ab0"); juguete(g, t, 1210, 684, 3, "#8a6ae0"); juguete(g, t, 1400, 684, 1, "#3a8ac8");
  const golpe = abs(sin(t * 5)); K.at(g, 345, 668, 1, () => { K.line(g, "#8a5030", 11, [0, 0, -4, -66]); K.rr(g, -36, -88, 66, 30, 8, "#8890ac"); }, 0.3 + golpe * 0.8);
  if (t) K.sparkles(g, t * 3, 832, 8, 370, 610, 80, 60, "#fff4a0", 14);
  K.box(g, 100, 890, 1400, 56, "#4a4a68"); for (let x = K.loop(t * 80, 100) - 100; x < W; x += 100) if (x > 80 && x < 1500) rueditas(g, t, x, 918);
  for (let i = 0; i < 9; i++) { const x = K.loop(i * 170 + t * 80, 1530) + 80; juguete(g, t, x, 892, i % 4, ["#e5484d", "#c87a40", "#38a878", "#8a6ae0"][(i * 3) % 4]); }
  K.sparkles(g, t, 833, 26, 80, 100, 1440, 560, "#fff8d0", 13);
};

const chimenea = (g, t) => {
  muro(g, "#3a3a78", "rgba(255,255,255,.06)", 830);
  ventana(g, t, 80, 160, 260, 360, 841);
  ventana(g, t, 1260, 160, 260, 360, 842);
  piso(g, 830);
  K.box(g, 450, 0, 700, 380, "#a85a48"); for (let r = 0; r < 8; r++) for (let k = 0; k < 7; k++) K.rr(g, 458 + k * 108 + (r % 2) * 48 - 24, 8 + r * 47, 96, 38, 5, "#bc6c56");
  K.box(g, 430, 380, 740, 450, "#c8705a"); for (let r = 0; r < 9; r++) for (let k = 0; k < 7; k++) K.rr(g, 438 + k * 106 + (r % 2) * 46 - 20, 390 + r * 49, 94, 40, 5, "#d8866c");
  K.glow(g, 800, 700, 640, "#ff9a4a", 0.45);
  g.fillStyle = "#1e0e18"; g.beginPath(); g.roundRect(600, 510, 400, 320, [190, 190, 0, 0]); g.fill(); fuego(g, t, 800, 800, 290, 250);
  K.rr(g, 380, 340, 840, 66, 14, "#f4e4d0"); K.box(g, 410, 406, 780, 20, "#d8c0a0");
  K.rr(g, 540, 825, 520, 40, 12, "#8890ac");
  guirnalda(g, t, 390, 352, 800, 352, 90, 9); guirnalda(g, t, 800, 352, 1210, 352, 90, 9, 4);
  [["#e5484d", 470], ["#38a878", 620], ["#ffd24a", 980], ["#5ab8f8", 1130]].forEach(([c, x], i) => calcetin(g, t, x, 420 + (i % 3 ? 18 : 0), c, i * 1.7));
  regalo(g, 470, 424, 1, 1, "#e5484d", "#e5484d"); juguete(g, t, 470, 418, 0, "#c87a40"); juguete(g, t, 620, 432, 3, "#8a6ae0");
  for (const x of [520, 1080]) vela(g, t, x, 340, x);
  K.disc(g, 800, 240, 92, "#2a6a48"); K.disc(g, 800, 240, 48, "#bc6c56"); for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU; K.disc(g, 800 + cos(a) * 72, 240 + sin(a) * 72, 30, k % 2 ? "#2f7a52" : "#1f5a40"); if (k % 2) bombillo(g, t, 800 + cos(a) * 72, 240 + sin(a) * 72, k, 9); } for (const d of [-1, 1]) K.el(g, 800 + d * 44, 332, 48, 24, "#e5484d", d * 0.4); K.disc(g, 800, 326, 19, "#c8323a");
  vela(g, t, 700, 340, 3); vela(g, t, 900, 340, 5);
  K.el(g, 800, 930, 520, 70, "#c8323a"); K.el(g, 800, 930, 450, 54, "#e5484d");
  const gato = (x, y, c, d, ph) => K.at(g, x, y, 1, () => { K.curve(g, c, 26, -60 * d, 20, -150 * d, 40, -130 * d, -40 + sin(t * 2 + ph) * 22); K.el(g, 0, 0, 66, 78, c); K.el(g, 0, 20, 36, 48, "#fff0e0"); K.disc(g, 0, -96, 56, c); for (const s of [-1, 1]) { K.poly(g, c, [s * 50, -118, s * 46, -178, s * 8, -148]); K.poly(g, "#ff9ab0", [s * 40, -130, s * 38, -160, s * 18, -144]); K.el(g, s * 28, 72, 22, 15, "#fff0e0"); for (const k of [0, 1]) K.line(g, "rgba(255,255,255,.7)", 3, [s * 30, -82 + k * 12, s * 82, -90 + k * 22]); } carita(g, t, 0, -100, 1.05, ph); K.disc(g, 0, -86, 6, "#c8505a"); K.line(g, "#38a878", 12, [-38, -48, 38, -48]); K.disc(g, 0, -40, 11, "#f2c65a"); });
  gato(560, 850, "#f0a050", 1, 1); gato(1045, 855, "#8a8aa8", -1, 3);
  K.at(g, 250, 900, 1, () => { K.disc(g, 0, -190, 52, "#c87a40"); for (const d of [-40, 40]) { K.disc(g, d, -236, 22, "#c87a40"); K.disc(g, d, -236, 11, "#f4c890"); } K.el(g, 0, -80, 68, 80, "#c87a40"); K.el(g, 0, -70, 40, 50, "#f4c890"); for (const d of [-1, 1]) { K.line(g, "#c87a40", 36, [d * 50, -115, d * 90, -60]); K.el(g, d * 56, -6, 38, 26, "#c87a40"); K.disc(g, d * 60, -6, 14, "#f4c890"); } K.el(g, 0, -172, 28, 20, "#f4c890"); carita(g, t, 0, -200, 0.95, 5); K.disc(g, 0, -180, 8, "#3a1a24"); for (const d of [-1, 1]) K.el(g, d * 22, -138, 24, 13, "#e5484d", d * 0.4); });
  regalo(g, 1300, 940, 180, 140, "#38a878", "#ffd24a"); regalo(g, 1470, 920, 120, 180, "#8a6ae0", "#ff9ac0"); regalo(g, 100, 940, 110, 90, "#ffd24a", "#e5484d");
  K.at(g, 1180, 960, 1, () => { K.el(g, 0, 16, 90, 16, "#f4ecf8"); for (const [x, y] of [[-40, 0], [6, -6], [42, 4]]) { K.disc(g, x, y, 28, "#d8a060"); for (let j = 0; j < 4; j++) K.disc(g, x + cos(j * 1.7) * 13, y + sin(j * 2.3) * 13, 4.5, "#6a3a22"); } K.rr(g, 96, -66, 62, 84, 10, "rgba(220,240,255,.7)"); K.rr(g, 101, -46, 52, 58, 8, "#fffaf0"); });
  K.sparkles(g, t, 843, 24, 420, 140, 760, 660, "#fff4c0", 14);
};
const vela = (g, t, x, y, k) => { K.rr(g, x - 17, y - 72, 34, 72, 8, "#fff6e8"); K.box(g, x - 17, y - 50, 34, 8, "#e5484d"); K.glow(g, x, y - 96, 76, "#ffd06a", 0.75); K.el(g, x + sin(t * 9 + k) * 3, y - 92, 10, 21 + sin(t * 11 + k) * 4, "#ffb02a"); K.el(g, x, y - 87, 5, 10, "#fff4a0"); };

const muneco = (g, t) => {
  K.sky(g, ["#3a7ad8", "#8ac0f0", "#e0f0ff"], 0, 700);
  K.glow(g, 1380, 160, 300, "#fff8c8"); K.disc(g, 1380, 160, 64, "#fff0a0");
  K.clouds(g, t, 851, 8, 60, 300, "#ffffff", "#d0e4f8", 14); K.flock(g, t, 852, 9, 120, 200, "#2f4a80");
  K.peaks(g, 720, [[200, 240, 380], [1360, 320, 460]], "#8aa0d0", "#7088bc", "#ffffff");
  K.hills(g, 640, 130, "#d0dcf8", 853);
  casita(g, t, 90, 690, 190, 130, "#c85a60", "#7a3a50", 3); casita(g, t, 1340, 670, 170, 120, "#5a8ac8", "#3a4a80", 6);
  K.scatter(854, 36, 330, 640, 940, 60, (x, y, R) => K.pine(g, x, y, 70 + R() * 90, "#2a6a68", t, true));
  K.hills(g, 760, 70, "#e8f0ff", 855);
  K.hills(g, 880, 36, "#ffffff", 856);
  muñequito(g, t, 800, 960, 1.45, 0);
  muñequito(g, t, 1130, 940, 0.82, 2);
  const niño = (x, y, c, gorro, ph, d) => K.at(g, x, y - abs(sin(t * 3 + ph)) * 14, 1, () => { K.el(g, 0, 8, 70, 14, "rgba(70,90,150,.25)"); for (const s of [-24, 24]) { K.line(g, "#3a4a90", 30, [s * 0.8, -50, s, -8]); K.el(g, s * 1.2, -2, 27, 16, "#6a3a22"); } K.rr(g, -56, -164, 112, 122, 40, c); K.box(g, -6, -150, 12, 100, "rgba(255,255,255,.6)"); K.line(g, c, 30, [-48 * d, -130, -92 * d, -80]); K.line(g, c, 30, [48 * d, -130, 104 * d, -176 + sin(t * 6 + ph) * 14]); K.disc(g, -96 * d, -76, 18, gorro); K.disc(g, 110 * d, -182 + sin(t * 6 + ph) * 14, 18, gorro); K.disc(g, 0, -214, 56, "#f4c8a0"); carita(g, t, 0, -214, 1.2, ph); K.sp(g, "M-60-230Q-54-304 0-304Q54-304 60-230Z", gorro); K.rr(g, -64, -246, 128, 26, 13, "#fff6ee"); K.disc(g, 0, -310, 21, "#fff6ee"); K.rr(g, -44, -164, 88, 28, 14, gorro); });
  niño(430, 920, "#e5484d", "#38a878", 1, 1); niño(1360, 940, "#8a6ae0", "#ffd24a", 3, -1);
  K.at(g, 180, 945, 1, () => { K.el(g, 0, -50, 76, 50, "#e8b070"); for (const [x, s] of [[-50, -1], [-20, 1], [30, -1], [56, 1]]) K.line(g, "#d8965a", 22, [x, -30, x + s * 4, 10]); K.disc(g, 66, -106, 48, "#e8b070"); K.el(g, 26, -106, 20, 44, "#a86a38", 0.35); K.el(g, 108, -106, 20, 44, "#a86a38", -0.35); K.el(g, 70, -84, 28, 21, "#fff0d8"); K.eye(g, 50, -120, 8, t, 4); K.eye(g, 84, -120, 8, t, 4); K.disc(g, 70, -94, 9, "#3a1a24"); K.el(g, 70, -68 + sin(t * 9) * 3, 9, 14, "#ff7a8a"); K.line(g, "#e5484d", 14, [38, -68, 96, -64]); K.curve(g, "#e8b070", 16, -68, -70, -116, -96 + sin(t * 8) * 26, -110, -124 + sin(t * 8) * 30); });
  const b = (t * 0.55 + 0.45) % 1; K.disc(g, 520 + b * 760, 700 - sin(b * PI) * 220 + b * 40, 30, "#ffffff"); for (let k = 1; k < 4; k++) K.alpha(g, 0.5 - k * 0.13, () => K.disc(g, 520 + (b - k * 0.035) * 760, 700 - sin((b - k * 0.035) * PI) * 220 + b * 40, 30 - k * 6, "#ffffff"));
  for (const [x, y] of [[300, 950], [560, 975], [600, 940], [1060, 975], [1500, 960]]) K.ball(g, x, y, 30, 27, "#ffffff", "#f4f8ff", "#b8c8f0");
  K.pine(g, 30, 990, 330, "#1f5a52", t, true); K.pine(g, 1575, 1000, 360, "#1f5a52", t, true);
  K.snow(g, t, 857, 170, 7);
};

const aurora = (g, t) => { [["rgba(90,255,180,.20)", 130], ["rgba(120,200,255,.16)", 200], ["rgba(200,130,255,.15)", 270]].forEach(([c, y], i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= W; x += 50) g.lineTo(x, y + sin(x * 0.006 + t * 0.7 + i * 2) * 60); for (let x = W; x >= 0; x -= 50) g.lineTo(x, y + 150 + sin(x * 0.004 - t * 0.5 + i) * 70); g.fill(); }); };
const renos = (g, t) => {
  K.sky(g, ["#081040", "#1a2a68", "#3a5a90", "#8aa8c8"], 0, 720);
  K.stars(g, t, 861, 170, 0, 0, W, 460); aurora(g, t);
  K.disc(g, 250, 150, 56, "#fff4d8"); K.glow(g, 250, 150, 180, "#fff4d8", 0.55);
  K.peaks(g, 740, [[420, 300, 420], [1180, 340, 480]], "#4a5a90", "#38467a", "#dce6ff");
  for (let i = 0; i < 34; i++) K.pine(g, i * 49, 700 + sin(i * 3.3) * 26, 130 + (i % 5) * 32, "#163c50", t, true);
  K.hills(g, 730, 46, "#c8d8f8", 862);
  for (let i = 0; i < 7; i++) K.pine(g, [60, 190, 310, 1280, 1400, 1520, 1610][i], 830 + (i % 2) * 30, 330 + (i % 3) * 60, "#1f5a52", t, true);
  K.hills(g, 860, 34, "#e8f0ff", 863);
  casita(g, t, 1150, 820, 220, 150, "#8a5a48", "#5a3a4a", 2); K.smoke(g, t, 1300, 560, "#c8d0f0", 22, 200, 90, 8); K.box(g, 1284, 570, 34, 70, "#6a4a50");
  reno(g, t, 420, 850, 1.3, 1, false, 0); reno(g, t, 800, 880, 1.65, 0, true, 0); K.at(g, 1230, 890, 1, () => reno(g, t, 0, 0, 1.15, 3, false, 0), 0, -1);
  reno(g, t, 650, 920, 0.62, 5, false, 0.2);
  K.hills(g, 985, 24, "#ffffff", 864);
  for (const [x, y, c] of [[190, 950, "#e5484d"], [260, 975, "#38a878"], [1420, 960, "#ffd24a"]]) regalo(g, x, y, 76, 62, c, "#ffffff");
  const lx = 990, ly = 940; K.glow(g, lx, ly - 30, 150, "#ffd86a", 0.7 + 0.1 * sin(t * 7)); K.rr(g, lx - 24, ly - 62, 48, 62, 10, "#ffe8a0"); K.box(g, lx - 30, ly - 6, 60, 12, "#3a3450"); K.poly(g, "#3a3450", [lx - 34, ly - 60, lx, ly - 90, lx + 34, ly - 60]); K.curve(g, "#3a3450", 5, lx - 14, ly - 82, lx, ly - 112, lx + 14, ly - 82);
  K.sparkles(g, t, 865, 26, 200, 380, 1200, 520, "#fff8d0", 13);
  K.snow(g, t, 866, 130, 6);
};

const galleta = (g, t, x, y, s, ph, deco) => K.at(g, x, y - abs(sin(t * 3 + ph)) * 16, s, () => {
  const c = "#c87a3a", w = sin(t * 5 + ph) * 16;
  K.line(g, c, 46, [-30, -100, -88, -124 - w]); K.line(g, c, 46, [30, -100, 88, -124 + w]); K.line(g, c, 50, [-18, -50, -44, 4]); K.line(g, c, 50, [18, -50, 44, 4]);
  K.el(g, 0, -88, 48, 62, c); K.disc(g, 0, -184, 54, c);
  for (const [px, py] of [[-88, -124 - w], [88, -124 + w], [-44, 4], [44, 4]]) K.curve(g, "#fff6ee", 7, px - 17, py - 3, px, py + 11, px + 17, py - 3);
  carita(g, t, 0, -190, 1.15, ph, "#fff6ee");
  if (deco) { K.poly(g, "#e5484d", [0, -126, -40, -144, -40, -108]); K.poly(g, "#e5484d", [0, -126, 40, -144, 40, -108]); K.disc(g, 0, -126, 9, "#c8323a"); } else for (const d of [-1, 1]) K.el(g, d * 26, -234, 22, 12, "#ff7aa8", d * 0.5);
  for (let k = 0; k < 3; k++) K.disc(g, 0, -100 + k * 30, 9, luces[k + (deco ? 0 : 2)]);
});
const bastones = (g, x, y, h, d) => { K.line(g, "#fff6ee", 26, [x, y, x, y - h]); g.strokeStyle = "#fff6ee"; g.lineWidth = 26; g.beginPath(); g.arc(x + d * 34, y - h, 34, PI, TAU); g.stroke(); for (let k = 10; k < h; k += 34) K.line(g, "#e5484d", 11, [x - 9, y - k, x + 9, y - k - 14]); for (const a of [3.6, 4.5, 5.4]) K.line(g, "#e5484d", 11, [x + d * 34 + cos(a) * 23, y - h + sin(a) * 23, x + d * 34 + cos(a + 0.2) * 45, y - h + sin(a + 0.2) * 45]); };
const jengibre = (g, t) => {
  K.sky(g, ["#4a2a78", "#a85a98", "#ffb8b0"]);
  K.stars(g, t, 871, 100, 0, 0, W, 360);
  K.glow(g, 800, 460, 600, "#ffd8a0", 0.45);
  for (const [x, s] of [[130, 1], [300, 0.7], [1300, 0.75], [1480, 1.05]]) { const y = 780, h = 380 * s; K.box(g, x - 14, y - 60, 28, 60, "#8a5030"); for (let k = 0; k < 4; k++) { const w = (150 - k * 30) * s, yy = y - 50 - k * h * 0.2; K.poly(g, "#38a878", [x - w, yy, x, yy - h * 0.34, x + w, yy]); for (let i = 0; i < 4; i++) K.disc(g, x - w + (i + 0.5) * (w / 2), yy - 4, 17 * s, "#fff6ee"); } for (let k = 0; k < 5; k++) bombillo(g, t, x + sin(k * 3 + x) * 60 * s, y - 80 - k * h * 0.14, k, 11 * s); }
  K.hills(g, 780, 30, "#f4ecff", 872);
  K.smoke(g, t, 1005, 200, "#fff0f8", 34, 190, 110, 8); K.box(g, 970, 215, 74, 170, "#a85a30"); K.rr(g, 956, 205, 102, 32, 12, "#ffffff");
  K.box(g, 510, 450, 580, 350, "#c87a3a"); K.poly(g, "#a85a30", [460, 462, 800, 190, 1140, 462]);
  for (let f = 0; f < 4; f++) { const y = 448 - f * 62, w = 320 - f * 76; for (let x = 800 - w; x <= 800 + w + 1; x += (2 * w) / max(1, floor(w / 34))) K.disc(g, x, y, 25, ["#ff7aa8", "#ffd24a", "#6ad8b8", "#c98af0"][f]); }
  K.line(g, "#ffffff", 30, [455, 465, 800, 188, 1145, 465]); for (let k = 0; k <= 16; k++) { const x = 460 + k * 42.5, y = 462 - (1 - abs(x - 800) / 340) * 272; K.disc(g, x, y + 20, 14 + (k % 2) * 6, "#ffffff"); }
  K.disc(g, 800, 350, 46, "#ffffff"); K.disc(g, 800, 350, 34, "#ffe28a"); K.glow(g, 800, 350, 100, "#ffd86a", 0.6); K.line(g, "#c87a3a", 7, [766, 350, 834, 350]); K.line(g, "#c87a3a", 7, [800, 316, 800, 384]);
  for (const x of [545, 935]) { K.glow(g, x + 60, 590, 150, "#ffd86a", 0.6 + 0.15 * sin(t * 2 + x)); K.rr(g, x - 12, 508, 144, 164, 60, "#ffffff"); K.rr(g, x, 520, 120, 140, 52, "#ffe28a"); K.box(g, x + 55, 520, 10, 140, "#c87a3a"); K.box(g, x, 586, 120, 10, "#c87a3a"); for (let k = 0; k < 5; k++) K.disc(g, x + 8 + k * 26, 684, 13, luces[k]); }
  K.rr(g, 722, 590, 156, 210, 76, "#ffffff"); K.rr(g, 736, 604, 128, 196, 64, "#8a4a38"); K.disc(g, 836, 706, 11, "#f2c65a"); K.disc(g, 800, 656, 30, "#2a6a48"); K.disc(g, 800, 656, 13, "#8a4a38"); K.disc(g, 800, 684, 10, "#e5484d");
  for (let k = 0; k < 9; k++) K.disc(g, 530 + k * 68, 778, 15, luces[k % 5]);
  K.line(g, "#ffffff", 16, [516, 455, 516, 795]); K.line(g, "#ffffff", 16, [1084, 455, 1084, 795]);
  for (let k = 0; k <= 11; k++) bombillo(g, t, 520 + k * 51, 482 + (k % 2) * 8, k, 10);
  K.hills(g, 900, 24, "#ffffff", 873);
  K.poly(g, "#f4c8d8", [736, 800, 864, 800, 990, 1000, 610, 1000]); for (let f = 0; f < 4; f++) for (let k = 0; k < 4; k++) K.el(g, 800 + (k - 1.5) * (34 + f * 22), 822 + f * 50, 14 + f * 4, 9 + f * 2, luces[(f + k) % 5]);
  bastones(g, 455, 900, 200, -1); bastones(g, 1145, 900, 200, 1); bastones(g, 60, 990, 240, 1); bastones(g, 1540, 990, 240, -1);
  galleta(g, t, 300, 930, 1.1, 1, true); galleta(g, t, 1300, 935, 1.1, 3, false); galleta(g, t, 1090, 975, 0.72, 5, true);
  for (const [x, y] of [[170, 975], [520, 960], [1440, 975]]) { K.el(g, x, y, 44, 26, "rgba(90,60,120,.2)"); K.ball(g, x, y - 24, 42, 36, "#ffffff", luces[x % 5], luces[x % 5]); K.sparkle(g, x - 10, y - 34, 10, "#ffffff"); }
  K.snow(g, t, 874, 150, 6);
};

export default { arbol, trineo, pueblo, taller, chimenea, muneco, renos, jengibre };
