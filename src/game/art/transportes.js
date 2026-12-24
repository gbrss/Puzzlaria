import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

const rueda = (g, t, x, y, r, c = "#e5484d", v = 3, rayos = 8) => {
  K.disc(g, x, y, r, "#2a2436"); K.disc(g, x, y, r * 0.8, c); K.disc(g, x, y, r * 0.64, "#3a3450");
  for (let k = 0; k < rayos; k++) { const a = t * v + (k * TAU) / rayos; K.line(g, c, r * 0.09, [x, y, x + cos(a) * r * 0.68, y + sin(a) * r * 0.68]); }
  K.disc(g, x, y, r * 0.22, "#f2c65a"); K.disc(g, x, y, r * 0.08, "#3a3450");
};
const piloto = (g, t, x, y, r, gorro, ph = 1) => { K.disc(g, x, y, r, "#f0c8a0"); g.fillStyle = gorro; g.beginPath(); g.ellipse(x, y - r * 0.35, r * 1.05, r * 0.8, 0, PI, TAU); g.fill(); for (const d of [-0.35, 0.4]) K.eye(g, x + d * r, y + r * 0.05, r * 0.17, t, ph); K.smile(g, x + r * 0.05, y + r * 0.35, r * 0.32, "#7a3a2a", r * 0.12); };

const tren = (g, t) => {
  K.sky(g, ["#3a8ad8", "#9ad0f0", "#ffe8c0"], 0, 700);
  K.glow(g, 1350, 160, 320, "#fff4a0"); K.disc(g, 1350, 160, 70, "#ffe566");
  K.clouds(g, t, 501, 8, 60, 260, "#ffffff", "#d4e8f8", 14); K.flock(g, t, 502, 10, 140, 200, "#2f4a70");
  K.peaks(g, 680, [[240, 300, 380], [720, 420, 300], [1300, 340, 420]], "#8a9ac8", "#7080b0", "#ffffff");
  K.hills(g, 660, 80, "#7ab86a", 503);
  const v = t * 90;
  for (let i = 0; i < 24; i++) K.pine(g, K.loop(i * 76 - v * 0.3, W + 200) - 100, 700 + (i % 3) * 18, 90 + (i % 4) * 30, "#3a7a58", t);
  K.hills(g, 740, 30, "#5a9a52", 504);
  for (const x of [0, 1]) { const bx = K.loop(x * 900 + 300 - v * 0.6, W + 500) - 250; K.box(g, bx, 660, 150, 100, "#f4e0c0"); K.poly(g, "#c8603c", [bx - 20, 668, bx + 75, 590, bx + 170, 668]); K.windows(g, bx + 20, 690, 3, 1, 24, 30, 16, 0, t, 505, "#ffe28a", "#5a6a9a"); }
  K.box(g, 0, 815, W, 90, "#8a6a5a"); for (let x = -60; x < W + 60; x += 52) K.rr(g, K.loop(x - v * 1.6, W + 104) - 52, 862, 34, 16, 4, "#5a4034"); K.box(g, 0, 856, W, 10, "#c4cbe0");
  const b = sin(t * 9) * 2.5;
  const vagon = (x, c, n) => { K.rr(g, x, 600 + b, 300, 210, 24, c); K.rr(g, x - 10, 582 + b, 320, 34, 16, "#3a3450"); K.box(g, x, 740 + b, 300, 14, "#f2c65a"); for (let k = 0; k < 3; k++) { K.rr(g, x + 24 + k * 92, 634 + b, 70, 80, 14, "#bfe8ff"); piloto(g, t, x + 59 + k * 92, 694 + b, 26, ["#e5484d", "#38a878", "#8a5ac8", "#ffb03a"][(k + n) % 4], k + n); K.box(g, x + 24 + k * 92, 712 + b, 70, 8, "#f2c65a"); } for (const d of [55, 245]) rueda(g, t, x + d, 820, 38, "#c4cbe0", 6); K.line(g, "#3a3450", 14, [x + 300, 780, x + 345, 780]); };
  vagon(-40, "#3a8ac8", 0); vagon(300, "#38a878", 1);
  K.at(g, 650, b, 1, () => {
    K.rr(g, 0, 540, 220, 270, 20, "#c8323a"); K.rr(g, -22, 514, 264, 44, 18, "#3a3450"); K.rr(g, 36, 582, 144, 110, 20, "#bfe8ff"); piloto(g, t, 108, 660, 40, "#3a6ad0", 2); K.line(g, "#c8323a", 14, [108, 582, 108, 600]);
    K.rr(g, 210, 620, 380, 180, 60, K.lg(g, 0, 620, 0, 800, "#ff6a70", "#d8363e", "#8a2030")); for (const x of [290, 390, 490]) K.box(g, x, 620, 18, 180, "#f2c65a");
    K.disc(g, 590, 710, 88, "#3a3450"); K.disc(g, 590, 710, 66, "#5a5478"); for (const d of [-24, 24]) { K.disc(g, 590 + d, 694, 16, "#fff"); K.eye(g, 593 + d, 696, 11, t, 0); } K.smile(g, 590, 724, 28, "#fff6e0", 7); K.cheeks(g, 590, 726, 42, 14);
    K.rr(g, 510, 540, 60, 90, 10, "#3a3450"); K.rr(g, 492, 515, 96, 40, 14, "#f2c65a"); K.disc(g, 380, 618, 40, "#f2c65a"); K.disc(g, 300, 626, 26, "#f2c65a");
    K.glow(g, 602, 632, 90, "#fff4a0", 0.85); K.disc(g, 600, 632, 22, "#fff8d0");
    K.poly(g, "#3a3450", [590, 790, 700, 860, 580, 860]); for (let k = 0; k < 4; k++) K.line(g, "#8890ac", 6, [595 + k * 24, 800 + k * 12, 585 + k * 24, 856]);
    K.box(g, 0, 790, 600, 30, "#3a3450");
    rueda(g, t, 95, 802, 66, "#e5484d", 4); rueda(g, t, 270, 815, 52, "#e5484d", 5); rueda(g, t, 420, 815, 52, "#e5484d", 5); rueda(g, t, 545, 825, 40, "#e5484d", 6);
    const c = cos(t * 4) * 34, s = sin(t * 4) * 34; K.line(g, "#dfe4f2", 16, [95 + c, 802 + s, 270 + c, 815 + s, 420 + c, 815 + s]);
  });
  K.smoke(g, t * 2.4, 1190, 505 + b, "#ffffff", 34, 330, -520, 10);
  K.hills(g, 960, 30, "#4a8a42", 506);
  K.meadow(g, t * 3, 507, 240, 920, 1000, ["#2f7a3c", "#8ad05a"], ["#ffffff", "#ffd84a", "#ff8ab0", "#c8a8ff"]);
};

const avion = (g, t) => {
  K.sky(g, ["#2a6ac8", "#6ab8f0", "#c8ecff", "#fff4d8"]);
  K.glow(g, 180, 150, 340, "#fff8c0"); K.disc(g, 180, 150, 76, "#ffec70");
  K.clouds(g, t * 3, 511, 6, 110, 420, "rgba(255,255,255,.75)", undefined, 12);
  const globo = (x, y, s, c, d) => K.at(g, x, y + sin(t + x) * 16, s, () => { K.ball(g, 0, -80, 90, 100, "#ffffff", c, d); for (const k of [-45, 0, 45]) K.curve(g, "rgba(255,255,255,.55)", 9, k * 0.3, -178, k * 1.9, -80, k * 0.3, 15); for (const k of [-28, 28]) K.line(g, "#7a5a4a", 4, [k, 12, k * 0.6, 62]); K.rr(g, -22, 60, 44, 36, 8, "#a86a3a"); });
  globo(1340, 260, 0.9, "#ff6a7a", "#a82a50"); globo(1490, 460, 0.5, "#8a7af0", "#4a3aa0"); globo(560, 180, 0.42, "#ffb03a", "#b8601a");
  K.water(g, t, 800, H, ["#6ac8e8", "#2a80c0", "#14508a"], ["#ffffff", "#b8ecff"], 512, 130);
  for (const [x, w, s] of [[220, 260, 1], [900, 190, 0.7], [1420, 250, 0.85]]) { K.el(g, x, 872, w, 34 * s, "#ffe8b0"); K.sp(g, `M${x - w * 0.85} 866Q${x} ${866 - 130 * s} ${x + w * 0.85} 866Z`, "#4ab868"); K.palm(g, x - 40 * s, 830, 0.55 * s, t, 30); K.palm(g, x + 70 * s, 840, 0.45 * s, t, -20); }
  K.at(g, 620, 858, 0.8, () => { K.box(g, -25, -130, 50, 130, "#fff4e8"); for (const y of [-112, -62]) K.box(g, -25, y, 50, 24, "#e5484d"); K.rr(g, -34, -165, 68, 38, 8, "#3a3450"); K.disc(g, 0, -146, 14, "#ffe27a"); K.glow(g, 0, -146, 120, "#ffe27a", 0.6 + 0.3 * sin(t * 3)); K.poly(g, "#e5484d", [-40, -162, 0, -205, 40, -162]); });
  const x = 800 + sin(t * 0.6) * 90, y = 460 + sin(t * 1.3) * 50;
  for (let k = 0; k < 16; k++) K.alpha(g, 0.85 - k * 0.05, () => K.disc(g, x - 420 - k * 40 - (t * 60) % 40, y + 20 + sin(t * 3 - k * 0.5) * 24, 16 + k * 2.6, "#ffffff"));
  K.at(g, x, y, 1.25, () => {
    K.rr(g, -90, -165, 250, 40, 20, "#d8363e"); K.line(g, "#8a5a3a", 12, [-50, -130, -30, -40]); K.line(g, "#8a5a3a", 12, [120, -130, 100, -40]);
    K.sp(g, "M-330-70C-320-10-300 30-270 30H60C180 30 240 0 240-35C240-75 190-95 100-90L-180-55C-240-60-280-100-300-130C-330-140-340-110-330-70Z", K.lg(g, 0, -95, 0, 35, "#ff8a8f", "#e5484d", "#9a2234"));
    K.sp(g, "M-320-75L-400-95Q-420-60-380-48L-310-45Z", "#f2c65a"); K.box(g, -250, -5, 420, 16, "#fff4e0");
    K.disc(g, -30, -12, 32, "#fff4e0"); K.sparkle(g, -30, -12, 28, "#3a6ad0");
    piloto(g, t, 30, -108, 42, "#8a5a3a", 1); K.disc(g, 20, -108, 13, "rgba(190,230,255,.75)"); K.disc(g, 52, -108, 13, "rgba(190,230,255,.75)");
    K.line(g, "#ffd24a", 20, [-2, -72, -60, -88 + sin(t * 7) * 10, -120, -66 + sin(t * 7 + 2) * 16]);
    K.rr(g, -100, -8, 270, 48, 24, "#c8323a"); for (let k = 0; k < 4; k++) K.box(g, -60 + k * 55, -8, 18, 48, "#fff4e0");
    K.rr(g, 225, -75, 40, 80, 18, "#f2c65a"); K.el(g, 272, -35, 9, 108 * abs(cos(t * 24)) + 12, "rgba(80,80,110,.6)"); K.disc(g, 268, -35, 17, "#3a3450");
    K.line(g, "#8a5a3a", 13, [20, 35, 0, 90]); K.line(g, "#8a5a3a", 13, [110, 30, 130, 90]); rueda(g, t, 5, 100, 34, "#c4cbe0", 2, 6); rueda(g, t, 135, 100, 34, "#c4cbe0", 2, 6);
  }, sin(t * 1.3 + 1.2) * 0.07);
  K.flock(g, t, 513, 14, 620, 130, "#ffffff", 60);
};

const casaFachada = (g, t, x, w, h, c, n) => { K.box(g, x, 720 - h, w, h, c); K.box(g, x - 8, 720 - h - 14, w + 16, 20, "#5a3a4a"); K.windows(g, x + 24, 720 - h + 34, floor((w - 30) / 74), floor((h - 70) / 100), 46, 60, 28, 40, t, n, "#ffe28a", "#3a4a78"); };
const bomberos = (g, t) => {
  K.sky(g, ["#1a1a58", "#4a3a8a", "#c86a80"]);
  K.stars(g, t, 521, 120, 0, 0, W, 260); K.disc(g, 1420, 130, 58, "#fff4d0");
  for (const [x, w, h, c, n] of [[-20, 240, 420, "#8a4a6a", 1], [226, 200, 300, "#6a5a98", 2], [432, 220, 480, "#a8604a", 3], [1180, 240, 330, "#4a6a98", 4], [1426, 200, 440, "#8a5a7a", 5]]) casaFachada(g, t, x, w, h, c, n);
  casaFachada(g, t, 800, 300, 500, "#c87a58", 6);
  K.box(g, 940, 254, 74, 66, "#2a1a30");
  K.glow(g, 977, 290, 190, "#ff7a2a", 0.8);
  for (let k = 0; k < 7; k++) { const h = 70 + sin(t * 9 + k * 2) * 24 + (k % 3) * 22, x = 930 + k * 17; K.sp(g, `M${x - 20} 318Q${x - 28} ${318 - h * 0.5} ${x + sin(t * 7 + k) * 10} ${318 - h}Q${x + 28} ${318 - h * 0.5} ${x + 20} 318Z`, ["#ff5d2a", "#ffa03a", "#ffe06a"][k % 3]); }
  K.smoke(g, t, 980, 220, "#6a5a7a", 26, 260, 130, 8);
  K.box(g, 0, 720, W, 40, "#8a8098"); K.box(g, 0, 760, W, 240, "#3a3450"); for (let x = 0; x < W; x += 190) K.box(g, x + 30, 915, 100, 14, "#f2c65a");
  const lu = floor(t * 4) % 2;
  K.at(g, 180, 0, 1, () => {
    K.glow(g, 430, 520, 210, lu ? "#ff3a4a" : "#3a7aff", 0.75);
    K.rr(g, 0, 620, 560, 210, 26, "#d8323a"); K.rr(g, 370, 540, 210, 290, 36, "#e5424a");
    K.rr(g, 400, 572, 80, 100, 14, "#bfe8ff"); K.rr(g, 496, 572, 68, 100, 14, "#bfe8ff"); piloto(g, t, 440, 650, 30, "#ffd24a", 1); K.disc(g, 530, 640, 30, "#e8e0d8"); K.disc(g, 512, 612, 14, "#8a5a3a"); K.disc(g, 552, 616, 12, "#8a5a3a"); K.eye(g, 522, 636, 5, t, 3); K.eye(g, 544, 636, 5, t, 3); K.disc(g, 533, 650, 5, "#2a1a2e");
    K.box(g, 0, 740, 580, 22, "#f4e8d0"); for (let k = 0; k < 4; k++) K.rr(g, 26 + k * 86, 650, 72, 74, 10, "#a82430"), K.box(g, 48 + k * 86, 660, 28, 9, "#dfe4f2");
    K.rr(g, 560, 780, 40, 40, 10, "#c4cbe0"); K.glow(g, 590, 750, 90, "#fff4b0", 0.8); K.disc(g, 580, 750, 17, "#fff8d0");
    K.rr(g, 396, 516, 70, 30, 12, lu ? "#ff5a68" : "#a02030"); K.rr(g, 478, 516, 70, 30, 12, lu ? "#2a3a90" : "#5a9aff");
    for (const x of [90, 200, 470]) rueda(g, t, x, 838, 56, "#c4cbe0", 0);
    K.at(g, 130, 604, 1, () => { K.line(g, "#dfe4f2", 13, [0, -16, 660, -16]); K.line(g, "#dfe4f2", 13, [0, 20, 660, 20]); for (let x = 20; x < 660; x += 40) K.line(g, "#c4cbe0", 8, [x, -16, x, 20]); K.rr(g, 640, -56, 90, 96, 14, "#c8323a");
      K.rr(g, 660, -90, 40, 66, 16, "#ffb03a"); piloto(g, t, 680, -112, 27, "#e5484d", 4); K.line(g, "#ffb03a", 15, [690, -70, 735, -68 + sin(t * 3) * 6]); }, -0.36);
    K.disc(g, 150, 604, 36, "#8890ac");
  });
  for (let i = 0; i < 46; i++) { const p = (i / 46 + t * 1.1) % 1, x = 970 + p * 8, sx = 1008, sy = 244; K.disc(g, sx + (x + 10 - sx) * p, sy + p * 40 + p * p * 36 - sin(p * PI) * 40 + sin(i * 3) * 6, 6 + p * 7, "#a8e8ff"); }
  K.at(g, 1270, 900, 1, () => { K.rr(g, -30, -100, 60, 110, 14, "#e5484d"); K.disc(g, 0, -100, 32, "#e5484d"); K.disc(g, 0, -55, 18, "#f2c65a"); K.box(g, -44, -70, 14, 30, "#c8323a"); K.box(g, 30, -70, 14, 30, "#c8323a"); });
  K.at(g, 1420, 900, 1, () => { piloto(g, t, 0, -130, 34, "#ffd24a", 5); K.rr(g, -32, -98, 64, 90, 22, "#ffb03a"); K.box(g, -32, -52, 64, 11, "#fff4a0"); for (const d of [-16, 16]) K.line(g, "#3a3450", 18, [d, -10, d, 30]); K.line(g, "#ffb03a", 17, [-26, -80, -76, -104 + sin(t * 6) * 26]); });
  K.sparkles(g, t, 522, 30, 880, 120, 200, 200, "#ffd06a", 12);
};

const auto = (g, t, x, y, s, c, num, ph) => K.at(g, x, y + sin(t * 18 + ph) * 3, s, () => {
  for (let k = 0; k < 6; k++) K.alpha(g, 0.6 - k * 0.09, () => K.disc(g, -250 - k * 46 - ((t * 200 + ph * 20) % 46), 20 - k * 5, 18 + k * 8, "#f4ecf4"));
  K.el(g, 0, 60, 260, 20, "rgba(20,10,30,.35)");
  K.box(g, -250, -105, 90, 18, "#2a2436"); K.line(g, "#2a2436", 14, [-215, -90, -195, -30]);
  K.sp(g, "M-245 30V-25Q-240-55-180-55L-80-62Q-40-118 40-115Q100-112 130-55L220-35Q265-20 260 25Q255 45 230 45H-225Q-245 45-245 30Z", K.lg(g, 0, -115, 0, 45, "#ffffff", c, c));
  K.sp(g, "M-60-58Q-30-100 30-98Q80-96 105-55Z", "#bfe8ff"); piloto(g, t, 18, -66, 30, "#f4f0ff", ph); K.sp(g, "M-60-58Q-30-100 30-98Q80-96 105-55Z", "rgba(190,232,255,.3)");
  K.box(g, -230, -5, 470, 14, "rgba(255,255,255,.85)"); K.disc(g, -90, 0, 38, "#fff"); g.fillStyle = "#2a2436"; g.font = "bold 52px sans-serif"; g.textAlign = "center"; g.fillText(num, -90, 19);
  K.disc(g, 238, -5, 13, "#fff6b0"); K.glow(g, 250, -5, 60, "#fff6b0", 0.7);
  rueda(g, t, -150, 45, 55, "#c4cbe0", 14, 5); rueda(g, t, 160, 45, 55, "#c4cbe0", 14, 5);
});
const carreras = (g, t) => {
  K.sky(g, ["#2a78d8", "#8ac8f8", "#e0f4ff"], 0, 420);
  K.clouds(g, t, 531, 7, 40, 180, "#ffffff", "#d0e4f8", 14); K.hills(g, 360, 110, "#6aa868", 532);
  K.box(g, 0, 300, W, 190, "#8a88a8"); for (let r = 0; r < 4; r++) { K.box(g, 0, 318 + r * 42, W, 9, "#6a6888"); for (let i = 0; i < 52; i++) { const x = i * 31 + (r % 2) * 15, salto = max(0, sin(t * 7 + i * 1.7 + r)) * 9; K.disc(g, x, 322 + r * 42 - salto, 10, ["#f0c8a0", "#c98a62", "#8a5a3a"][(i + r) % 3]); K.rr(g, x - 12, 330 + r * 42 - salto, 24, 18, 7, ["#e5484d", "#ffd24a", "#38a8f0", "#38c878", "#a87af0", "#ffffff"][(i * 5 + r * 3) % 6]); } }
  K.poly(g, "#e5484d", [0, 300, 40, 262, 1560, 262, 1600, 300]); for (let x = 40; x < 1560; x += 80) K.box(g, x, 262, 40, 38, "#fff");
  for (const x of [150, 640, 1130]) { K.line(g, "#c4cbe0", 8, [x, 262, x, 150]); g.fillStyle = ["#ffd24a", "#38c878", "#a87af0"][floor(x / 500)]; g.beginPath(); g.moveTo(x, 150); for (let k = 1; k <= 6; k++) g.lineTo(x + k * 16, 150 + k * 3 + sin(t * 6 + k + x) * 6); for (let k = 6; k >= 0; k--) g.lineTo(x + k * 16, 208 - k * 3 + sin(t * 6 + k + x) * 6); g.fill(); }
  K.box(g, 0, 490, W, 40, "#5aa852"); const v = K.loop(t * 900, 120);
  for (let x = -v - 120; x < W + 120; x += 120) { K.box(g, x, 530, 60, 26, "#e5484d"); K.box(g, x + 60, 530, 60, 26, "#fff"); K.box(g, x, 930, 60, 28, "#e5484d"); K.box(g, x + 60, 930, 60, 28, "#fff"); }
  K.box(g, 0, 556, W, 374, K.lg(g, 0, 556, 0, 930, "#4a4a62", "#5e5e78"));
  K.pebbles(g, 533, 300, 0, 560, W, 365, ["#6a6a86", "#46465c"], 5);
  for (const y of [680, 805]) for (let x = -K.loop(t * 900, 200) - 200; x < W + 200; x += 200) K.box(g, x, y, 110, 10, "#f4f0ff");
  auto(g, t, 1180 + sin(t * 0.9) * 70, 630, 0.78, "#38a8f0", 7, 2);
  auto(g, t, 520 + sin(t * 0.7 + 2) * 90, 742, 1, "#38c878", 3, 4);
  auto(g, t, 1010 + sin(t * 1.1 + 4) * 110, 852, 1.12, "#e5484d", 1, 1);
  K.box(g, 0, 958, W, 42, "#5aa852"); K.meadow(g, t * 4, 534, 110, 975, 1000, ["#2f7a3c", "#8ad05a"], ["#ffffff", "#ffd84a"]);
  K.confetti(g, t, 535, 60, ["#ff5d8f", "#ffd24a", "#38d8a0", "#5a8aff"], 60);
};

const construccion = (g, t) => {
  K.sky(g, ["#5ab0e8", "#b8e4f8", "#ffecc8"], 0, 720);
  K.glow(g, 140, 140, 300, "#fff4a0"); K.disc(g, 140, 140, 66, "#ffe566");
  K.clouds(g, t, 541, 7, 60, 240, "#ffffff", "#d8ecf8", 12);
  manzana(g, t, 542);
  for (let f = 0; f < 4; f++) { const y = 720 - (f + 1) * 105; K.box(g, 650, y, 400, 16, "#8a8098"); for (let k = 0; k < 5; k++) K.box(g, 660 + k * 92, y, 16, 105, "#a8a0b8"); if (f < 2) for (let k = 0; k < 4; k++) { K.box(g, 676 + k * 92, y + 16, 76, 89, "#d8785a"); K.rr(g, 692 + k * 92, y + 34, 44, 52, 4, "#bfe8ff"); } }
  K.line(g, "#f2b02a", 34, [1190, 720, 1190, 150]); for (let y = 700; y > 160; y -= 60) { K.line(g, "#c8881a", 6, [1176, y, 1204, y - 60]); K.line(g, "#c8881a", 6, [1204, y, 1176, y - 60]); }
  K.line(g, "#f2b02a", 26, [620, 150, 1340, 150]); K.line(g, "#c8881a", 6, [640, 150, 1190, 60, 1320, 150]); K.line(g, "#f2b02a", 12, [1190, 150, 1190, 50]); K.rr(g, 1280, 155, 90, 66, 8, "#8a8098"); K.rr(g, 1150, 160, 84, 74, 10, "#ffd24a"); K.rr(g, 1160, 172, 44, 38, 6, "#bfe8ff"); piloto(g, t, 1182, 205, 18, "#e5484d", 2);
  const gx = 800 + sin(t * 0.5) * 120, gy = 290 + sin(t * 0.8) * 60; K.rr(g, gx - 28, 140, 56, 28, 8, "#3a3450"); K.line(g, "#3a3450", 5, [gx, 165, gx, gy]); K.line(g, "#3a3450", 4, [gx - 76, gy + 46, gx, gy, gx + 76, gy + 46]); K.box(g, gx - 95, gy + 44, 190, 24, "#e5484d"); K.box(g, gx - 95, gy + 52, 190, 8, "#a82430");
  K.box(g, 0, 720, W, 280, "#c8905a"); K.hills(g, 800, 30, "#b87c48", 543); K.pebbles(g, 544, 170, 0, 730, W, 270, ["#d8a870", "#8a5a30", "#e8c898"], 12);
  const oruga = (x, y, w) => { K.rr(g, x, y, w, 74, 37, "#2a2436"); for (let k = 0; k < 4; k++) rueda(g, t, x + 38 + k * ((w - 76) / 3), y + 37, 26, "#8890ac", 2, 6); };
  K.at(g, 0, 0, 1, () => {
    const a = sin(t * 0.9) * 0.14;
    oruga(120, 830, 340); K.rr(g, 140, 700, 300, 140, 30, "#ffc22a"); K.rr(g, 170, 590, 150, 130, 24, "#ffc22a"); K.rr(g, 190, 610, 110, 90, 14, "#bfe8ff"); piloto(g, t, 245, 680, 30, "#e5484d", 0); K.box(g, 140, 780, 300, 16, "#3a3450"); K.disc(g, 190, 750, 24, "#3a3450");
    K.glow(g, 245, 584, 50, "#ffb03a", 0.4 + 0.5 * abs(sin(t * 4))); K.rr(g, 228, 570, 34, 24, 8, "#ff8a2a");
    K.at(g, 400, 740, 1, () => { K.line(g, "#f2b02a", 54, [0, 0, 160, -200]); K.at(g, 160, -200, 1, () => { K.line(g, "#ffc22a", 40, [0, 0, 110, 150]); K.at(g, 110, 150, 1, () => { K.sp(g, "M-30-30L70-10Q70 70 0 80L-55 45Z", "#3a3450"); for (let k = 0; k < 4; k++) K.poly(g, "#dfe4f2", [-55 + k * 17, 45 + k * 9, -66 + k * 18, 76 + k * 9, -40 + k * 17, 56 + k * 9]); K.pebbles(g, 545, 16, -20, -30, 80, 40, ["#8a5a30", "#b87c48"], 16); }, a * 2.2); K.disc(g, 0, 0, 24, "#3a3450"); }, -a * 1.4); K.disc(g, 0, 0, 30, "#3a3450"); }, a);
  });
  const cx = 1160 + sin(t * 0.45) * 60, tolva = (sin(t * 0.9) + 1) * 0.13;
  K.box(g, cx - 130, 830, 400, 34, "#3a3450"); K.rr(g, cx + 150, 700, 150, 140, 28, "#e8703a"); K.rr(g, cx + 190, 722, 88, 66, 14, "#bfe8ff"); piloto(g, t, cx + 232, 772, 25, "#ffd24a", 3);
  K.at(g, cx - 130, 820, 1, () => { K.sp(g, "M0-130H260L240 0H30Z", "#ffc22a"); for (const k of [60, 120, 180]) K.line(g, "#c8881a", 9, [k, -122, k + 4, -8]); K.sp(g, "M10-130Q70-210 130-170Q190-220 255-130Z", "#8a5a30"); }, -tolva);
  for (const d of [-60, 40, 230]) rueda(g, t, cx + d, 868, 52, "#c4cbe0", 2, 6);
  for (const [x, y] of [[80, 960], [620, 940], [720, 965], [1500, 955]]) { K.poly(g, "#ff8a2a", [x - 34, y, x, y - 100, x + 34, y]); K.box(g, x - 18, y - 56, 36, 14, "#fff"); K.rr(g, x - 46, y - 6, 92, 16, 6, "#3a3450"); }
  K.at(g, 560, 900, 1, () => { piloto(g, t, 0, -100, 30, "#ffd24a", 6); K.rr(g, -28, -70, 56, 70, 18, "#38a878"); K.box(g, -28, -40, 56, 10, "#fff4a0"); for (const d of [-14, 14]) K.line(g, "#3a5ac0", 17, [d, 0, d, 34]); K.line(g, "#38a878", 14, [22, -55, 66, -80 + sin(t * 5) * 22]); });
  K.flock(g, t, 546, 8, 260, 180, "#2f4a70");
};
const manzana = (g, t, seed) => { const R = K.rng(seed); for (let x = -30; x < W;) { const w = 90 + R() * 80, h = 90 + R() * 190; K.box(g, x, 720 - h, w, h, ["#a8b8d8", "#c8b0c8", "#b8c8d0"][floor(R() * 3)]); K.windows(g, x + 14, 738 - h, floor((w - 16) / 34), floor((h - 24) / 40), 18, 22, 16, 18, t, floor(x) + 9, "#fff0b8", "#8898c0"); x += w + 8; } };

const furgon = (g, t) => {
  K.sky(g, ["#40408a", "#c8688a", "#ff9a5a", "#ffd88a"], 0, 620);
  K.stars(g, t, 551, 60, 0, 0, W, 150);
  K.glow(g, 1150, 530, 440, "#fff0a0", 0.9); K.disc(g, 1150, 560, 120, "#ffec90");
  K.clouds(g, t, 552, 7, 70, 260, "#ffb8a8", "#c87090", 9); K.flock(g, t, 553, 11, 140, 220, "#4a2450");
  K.water(g, t, 610, 800, ["#ff9a70", "#6a5aa0", "#22407a"], ["#ffe8a0", "#fff4d8", "#8ac8e8"], 554, 170);
  K.sp(g, "M0 420C150 390 260 480 330 560C390 620 470 610 520 660H0Z", "#4a2e5a"); K.at(g, 120, 440, 0.8, () => { K.box(g, -24, -130, 48, 140, "#fff4e8"); K.box(g, -24, -90, 48, 30, "#e5484d"); K.rr(g, -32, -164, 64, 36, 8, "#3a3450"); K.disc(g, 0, -146, 13, "#ffe27a"); K.glow(g, 0, -146, 140, "#ffe27a", 0.55 + 0.3 * sin(t * 2.4)); K.poly(g, "#e5484d", [-38, -160, 0, -200, 38, -160]); });
  const vx = K.loop(1320 + t * 20, W + 200) - 100; K.poly(g, "#fff4e0", [vx, 590, vx, 690, vx + 60, 690]); K.poly(g, "#38a878", [vx - 55, 696, vx + 65, 696, vx + 42, 718, vx - 34, 718]);
  K.sp(g, "M0 790Q400 740 800 780T1600 770V1000H0Z", "#f2c888"); K.pebbles(g, 555, 120, 0, 790, W, 210, ["#fff0c8", "#d8a060"], 7);
  K.box(g, 0, 868, W, 96, "#5a5070"); for (let x = -K.loop(t * 260, 180) - 180; x < W + 180; x += 180) K.box(g, x, 912, 90, 10, "#ffe8a0");
  for (const [x, s] of [[80, 1.5], [1500, 1.7], [1400, 0.9]]) K.palm(g, K.loop(x - t * 40 + 100, W + 300) - 100, 850, s, t, x > 800 ? -40 : 40);
  const b = sin(t * 8) * 4;
  K.at(g, 720, b, 1.1, () => {
    K.el(g, 0, 850, 320, 20, "rgba(40,20,40,.35)");
    K.sp(g, "M-290 800V610Q-280 520-180 510H130Q220 515 260 600L300 670Q315 690 315 720V800Q315 815 295 815H-270Q-290 815-290 800Z", "#38b8b0");
    K.sp(g, "M-290 690V610Q-280 520-180 510H130Q220 515 260 600L300 668Q200 700 0 690Z", "#fff4e0");
    for (const x of [-250, -120, 10]) { K.rr(g, x, 545, 110, 100, 22, "#bfe8ff"); K.sp(g, `M${x + 6} 551H${x + 40}Q${x + 30} 600 ${x + 6} 615Z`, "#ff7a9a"); K.sp(g, `M${x + 104} 551H${x + 70}Q${x + 80} 600 ${x + 104} 615Z`, "#ff7a9a"); }
    K.rr(g, 145, 548, 92, 100, 22, "#bfe8ff"); piloto(g, t, 190, 622, 34, "#8a5a3a", 1); K.disc(g, -65, 626, 32, "#e8b070"); K.el(g, -92, 612, 14, 30, "#8a5a30"); K.el(g, -38, 612, 14, 30, "#8a5a30"); K.eye(g, -76, 620, 6, t, 4); K.eye(g, -54, 620, 6, t, 4); K.disc(g, -65, 636, 7, "#2a1a2e"); K.el(g, -65, 652 + sin(t * 9) * 4, 9, 14, "#ff7a8a");
    K.box(g, -290, 735, 600, 14, "#fff4e0"); K.disc(g, 300, 730, 17, "#fff6b0"); K.glow(g, 310, 730, 80, "#fff6b0", 0.7); K.rr(g, -310, 790, 645, 26, 13, "#c4cbe0"); K.line(g, "#2a8a84", 5, [-135, 660, -135, 800]); K.box(g, -112, 672, 34, 9, "#c4cbe0");
    K.line(g, "#8a5a3a", 10, [-220, 510, -220, 488]); K.line(g, "#8a5a3a", 10, [90, 510, 90, 488]); K.line(g, "#8a5a3a", 12, [-250, 490, 130, 490]);
    K.sp(g, "M-240 482C-120 440 20 440 130 482C20 500-130 500-240 482Z", "#ffd24a"); K.line(g, "#e5484d", 8, [-220, 481, 112, 481]); K.rr(g, -190, 420, 110, 52, 12, "#e5484d"); K.rr(g, -60, 428, 90, 46, 12, "#8a5ac8"); K.box(g, -150, 420, 16, 52, "#f2c65a");
    rueda(g, t, -170, 815 - b / 2, 62, "#fff4e0", 7); rueda(g, t, 190, 815 - b / 2, 62, "#fff4e0", 7);
  });
  for (let k = 0; k < 6; k++) { const p = (t * 0.4 + k / 6) % 1; K.alpha(g, t ? 1 - p : 0.9, () => { const x = 640 - p * 220 - k * 8, y = 500 - p * 170 + sin(p * 9 + k) * 26 - (k % 2) * 30; K.el(g, x, y, 12, 9, "#fff4d0", -0.4); K.line(g, "#fff4d0", 4, [x + 10, y - 2, x + 10, y - 40, x + 24, y - 30]); }); }
  K.meadow(g, t, 556, 60, 975, 1000, ["#6a9a3a", "#a8c85a"], ["#ff8a5c", "#ffffff"]);
};

const teleferico = (g, t) => {
  K.sky(g, ["#1c4a9a", "#5a9ae0", "#b8dcf8", "#ffe8d8"]);
  K.glow(g, 1380, 160, 300, "#fff8c8"); K.disc(g, 1380, 160, 62, "#fff0a0");
  K.clouds(g, t, 561, 6, 60, 220, "#ffffff", "#d0e0f8", 11);
  K.peaks(g, 780, [[260, 230, 420], [850, 340, 380], [1380, 260, 440]], "#7a8ac0", "#5a6aa0", "#ffffff");
  K.clouds(g, t, 562, 6, 520, 140, "rgba(255,255,255,.65)", undefined, 18);
  K.peaks(g, 900, [[560, 560, 360], [1150, 600, 320]], "#4a5a90", "#38467a", "#eef2ff");
  K.hills(g, 850, 90, "#e8f0ff", 563);
  K.scatter(564, 46, 0, 780, W, 190, (x, y, R) => K.pine(g, x, y, 80 + R() * 110, "#1f5a52", t, true));
  K.hills(g, 970, 40, "#ffffff", 565);
  const cable = (x) => 250 + x * 0.2 + sin((x / W) * PI) * 40;
  for (const x of [120, 1500]) { K.line(g, "#5a5478", 30, [x, cable(x) - 20, x, 930]); for (let y = cable(x); y < 900; y += 80) K.line(g, "#8890ac", 8, [x - 34, y, x + 34, y + 60]); K.rr(g, x - 50, cable(x) - 36, 100, 30, 10, "#3a3450"); }
  g.strokeStyle = "#2a2440"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, cable(0)); for (let x = 40; x <= W; x += 40) g.lineTo(x, cable(x)); g.stroke();
  const cabina = (x, c, ph, s) => { const y = cable(x); K.disc(g, x, y, 17, "#3a3450"); K.at(g, x, y, s, () => { K.line(g, "#3a3450", 13, [0, 0, 0, 72]); K.rr(g, -110, 65, 220, 190, 40, c); K.rr(g, -122, 52, 244, 34, 16, "#fff4e0"); for (const d of [-90, 8]) { K.rr(g, d, 105, 82, 82, 16, "#bfe8ff"); piloto(g, t, d + 41, 172, 27, ["#ffd24a", "#38a878", "#8a5ac8"][(ph + (d > 0 ? 1 : 0)) % 3], ph); } K.box(g, -110, 206, 220, 14, "#fff4e0"); K.line(g, "rgba(255,255,255,.7)", 7, [-92, 118, -68, 110]); }, sin(t * 1.4 + ph) * 0.06); };
  const p = K.loop(t * 45, W + 600);
  cabina(K.loop(520 + p, W + 600) - 300, "#e5484d", 0, 1.15); cabina(K.loop(1220 + p, W + 600) - 300, "#ffb03a", 1, 1); cabina(K.loop(1920 + p, W + 600) - 300, "#38a878", 2, 0.85);
  K.at(g, K.loop(260 + t * 70, W + 200) - 100, 800 + abs(sin(t)) * 20, 1, () => { K.line(g, "#8a5a3a", 9, [-50, 62, 70, 80]); piloto(g, t, 6, -46, 24, "#e5484d", 2); K.line(g, "#3a6ad0", 34, [0, -20, -6, 24]); K.line(g, "#2a2a48", 14, [-6, 24, 24, 42, 20, 66]); K.line(g, "#ffd24a", 8, [2, -10 + sin(t * 4) * 6, -54, -22]); for (let k = 1; k < 7; k++) K.disc(g, -50 - k * 18, 62 + sin(k * 2 + t * 8) * 10, 13 - k, "#ffffff"); }, 0.18);
  K.at(g, 640, 930, 1, () => { K.ball(g, 0, -20, 55, 45, "#ffffff", "#f4f8ff", "#c8d4f0"); K.ball(g, 0, -90, 38, 36, "#ffffff", "#f4f8ff", "#c8d4f0"); K.poly(g, "#ff8a2a", [0, -92, 44, -82, 0, -76]); for (const d of [-13, 13]) K.eye(g, d, -102, 6, t, 1); K.box(g, -32, -62, 64, 14, "#e5484d"); K.box(g, -28, -140, 56, 26, "#3a3450"); K.box(g, -42, -118, 84, 10, "#3a3450"); });
  K.flock(g, t, 566, 9, 120, 120, "#ffffff", 50);
  K.snow(g, t, 567, 110, 6);
};

const regata = (g, t) => {
  K.sky(g, ["#2a8ae0", "#8ad0f8", "#fff0d0"], 0, 560);
  K.glow(g, 260, 150, 320, "#fff4a0"); K.disc(g, 260, 150, 68, "#ffe566");
  K.clouds(g, t, 571, 9, 50, 300, "#ffffff", "#d0e8fa", 15); K.flock(g, t, 572, 16, 100, 280, "#ffffff", 55);
  K.hills(g, 540, 110, "#6aa878", 573, 180);
  manzana2(g, t);
  K.water(g, t, 560, H, ["#6ad0e0", "#1a98c8", "#0c5a98", "#083a70"], ["#ffffff", "#c8fff8", "#8ae0f0"], 574, 340);
  const velero = (x, y, s, v1, v2, casco, ph) => K.at(g, K.loop(x + t * (18 + s * 22), W + 500) - 250, y + sin(t * 1.8 + ph) * 8 * s, s, () => {
    K.alpha(g, 0.6, () => K.el(g, -40, 40, 230, 16, "#d8f8ff")); for (let k = 1; k < 7; k++) K.disc(g, -170 - k * 34, 34 + sin(t * 5 + k) * 6, 14 - k, "#eafcff");
    K.line(g, "#5a3a2a", 12, [0, 0, 0, -400]); const v = sin(t * 2 + ph) * 12;
    K.sp(g, `M10-390Q${190 + v}-230 ${160 + v}-40H10Z`, v1); K.sp(g, `M10-390Q${95 + v / 2}-260 ${110 + v}-180L10-170Z`, v2); K.sp(g, `M10-120H${150 + v}Q${166 + v}-80 ${160 + v}-40H10Z`, v2);
    K.sp(g, `M-12-350Q${-90 + v / 3}-200-150-40H-12Z`, "#ffffff"); K.line(g, v2, 9, [-100, -110, -12, -126]);
    K.sp(g, "M-200-20H210Q190 40 120 46H-130Q-185 36-200-20Z", casco); K.box(g, -188, -8, 385, 11, "#fff");
    piloto(g, t, -90, -52, 24, "#e5484d", ph); K.rr(g, -110, -32, 40, 30, 10, "#ffd24a"); piloto(g, t, 70, -48, 22, "#3a6ad0", ph + 2); K.rr(g, 52, -30, 36, 28, 9, "#38a878");
    K.poly(g, v1, [0, -400, -50 + sin(t * 6 + ph) * 8, -385, 0, -370]);
  }, sin(t * 1.8 + ph) * 0.03);
  velero(1500, 640, 0.35, "#a87af0", "#ffffff", "#5a3ac0", 1); velero(560, 660, 0.42, "#ffb03a", "#fff4d0", "#c8601a", 3);
  velero(1180, 780, 0.75, "#38c878", "#ffd24a", "#1f7a52", 2); velero(350, 880, 1.02, "#e5484d", "#ffffff", "#a82430", 0); velero(1640, 960, 0.9, "#3a8ae0", "#ff8ab0", "#1c4a90", 4);
  for (const [x, y, c] of [[700, 900, "#ff8a2a"], [1000, 660, "#e5484d"]]) { const b = sin(t * 2.4 + x) * 7; K.el(g, x, y + 8, 42, 10, "#c8f0f8"); K.poly(g, c, [x - 28, y + b, x, y - 70 + b, x + 28, y + b]); K.box(g, x - 15, y - 36 + b, 30, 11, "#fff"); }
  K.at(g, K.loop(t * 0.4, 1) * 500 + 640, 930 - abs(sin(t * 2)) * 120, 0.6, (k) => K.fish(k, 0, 0, 1, "#ffd24a", "#e8703a", t, 1), cos(t * 2) * 0.6);
  K.sparkles(g, t, 575, 50, 0, 580, W, 400, "#ffffff", 13);
};
const manzana2 = (g, t) => { const R = K.rng(576); for (let x = 900; x < 1560; x += 62) { const h = 40 + R() * 60; K.box(g, x, 560 - h, 54, h, ["#fff4e8", "#ffd0b0", "#c8e8f0", "#ffe0a0"][floor(R() * 4)]); K.poly(g, "#c8603c", [x - 5, 560 - h, x + 27, 532 - h, x + 59, 560 - h]); K.windows(g, x + 12, 572 - h, 2, 1, 11, 15, 8, 0, t, x, "#ffe28a", "#5a7ab0"); } K.box(g, 1600 - 1430, 478, 42, 84, "#fff4e8"); K.poly(g, "#e5484d", [164, 480, 191, 440, 218, 480]); };

export default { tren, avion, bomberos, carreras, construccion, furgon, teleferico, regata };
