import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

const torre = (g, t, x, base, w, h, muro, techo, bandera) => {
  K.box(g, x - w / 2, base - h, w, h, muro); K.box(g, x + w * 0.18, base - h, w * 0.32, h, "rgba(60,30,90,.18)");
  for (let y = base - h + 40; y < base - 30; y += 46) for (let px = x - w / 2 + (floor(y / 46) % 2) * 18 + 8; px < x + w / 2 - 20; px += 46) K.line(g, "rgba(120,80,140,.25)", 4, [px, y, px + 18, y]);
  K.box(g, x - w * 0.6, base - h - 14, w * 1.2, 22, muro); for (let k = 0; k < 4; k++) K.box(g, x - w * 0.6 + k * w * 0.34, base - h - 34, w * 0.18, 22, muro);
  K.poly(g, techo, [x - w * 0.66, base - h - 30, x, base - h - 30 - w * 1.35, x + w * 0.66, base - h - 30]); K.poly(g, "rgba(0,0,0,.2)", [x, base - h - 30 - w * 1.35, x + w * 0.66, base - h - 30, x + w * 0.1, base - h - 30]);
  for (let y = base - h + 40; y < base - 90; y += 110) { g.fillStyle = "#ffe28a"; g.beginPath(); g.roundRect(x - 13, y, 26, 46, [13, 13, 2, 2]); g.fill(); K.glow(g, x, y + 23, 46, "#ffe28a", 0.35 + 0.15 * sin(t * 2 + x + y)); }
  const top = base - h - 30 - w * 1.35; K.line(g, "#f2c65a", 5, [x, top, x, top - 48]);
  if (bandera) { g.fillStyle = bandera; g.beginPath(); g.moveTo(x, top - 48); for (let k = 1; k <= 6; k++) g.lineTo(x + k * 12, top - 48 + k * 2.4 + sin(t * 5 + k + x) * 4); for (let k = 6; k >= 0; k--) g.lineTo(x + k * 12, top - 16 - k * 2.4 + sin(t * 5 + k + x) * 4); g.fill(); }
};
const castillo = (g, t) => {
  K.sky(g, ["#24286e", "#6a4a9a", "#e88aa8", "#ffd0a0"]);
  K.stars(g, t, 301, 150, 0, 0, W, 360);
  K.disc(g, 1330, 170, 78, "#fff6d8"); K.glow(g, 1330, 170, 220, "#fff0c8", 0.6);
  K.clouds(g, t, 302, 7, 100, 320, "#ffb8c8", "#c07aa8", 9);
  K.peaks(g, 760, [[230, 330, 360], [1400, 380, 380]], "#7a5a9a", "#64488a", "#ffe8f0");
  K.hills(g, 760, 60, "#4a7a6a", 303);
  K.sp(g, "M420 800Q520 560 660 540H960Q1120 570 1200 800Z", "#6a8a6a");
  torre(g, t, 600, 640, 90, 270, "#f0d8e4", "#8a5ac8", "#ff5d8f"); torre(g, t, 1010, 640, 90, 290, "#f0d8e4", "#8a5ac8", "#ffd24a");
  torre(g, t, 805, 560, 140, 300, "#f8e4ec", "#e5608a", "#5ad8ff");
  K.box(g, 620, 500, 370, 180, "#f4dce8"); for (let k = 0; k < 9; k++) K.box(g, 620 + k * 44, 478, 24, 24, "#f4dce8");
  K.windows(g, 650, 528, 7, 1, 24, 40, 24, 0, t, 304, "#ffe28a", "#8a6a9a");
  torre(g, t, 690, 690, 74, 200, "#fff0f4", "#4a7ac8"); torre(g, t, 920, 690, 74, 200, "#fff0f4", "#4a7ac8");
  g.fillStyle = "#5a2e4a"; g.beginPath(); g.roundRect(750, 570, 110, 115, [55, 55, 0, 0]); g.fill(); g.fillStyle = "#a86a4a"; g.beginPath(); g.roundRect(762, 582, 86, 103, [43, 43, 0, 0]); g.fill(); K.line(g, "#5a2e4a", 5, [805, 584, 805, 685]);
  K.hills(g, 800, 40, "#5a9a6a", 305);
  K.water(g, t, 850, H, ["#8a7ac0", "#4a4a92", "#282a68"], ["#ffd0a0", "#ffe8f0", "#a8c8ff"], 306, 190);
  K.sp(g, "M775 690C740 760 700 800 660 1000H900C860 800 850 760 838 690Z", "#e8c8a8"); for (let k = 0; k < 14; k++) K.line(g, "rgba(120,80,90,.4)", 4, [770 - k * 7, 710 + k * 21, 842 + k * 2, 710 + k * 21]);
  for (const [x, y, s, c] of [[120, 900, 1.3, 0], [270, 850, 0.8, 1], [1340, 870, 1.1, 2], [1500, 930, 1.5, 0], [420, 830, 0.55, 2], [1180, 830, 0.55, 1]]) K.tree(g, x, y, s, [["#8fd06a", "#4ea65a", "#2f7a4a"], ["#ffc2d8", "#f28ab0", "#c85a8a"], ["#c8a8ff", "#8a6ad0", "#5a4aa0"]][c], t, floor(x));
  K.meadow(g, t, 307, 90, 960, 1000, ["#2f7a4a", "#6cbf72"], ["#ff8ab0", "#fff0a0", "#c8a8ff"]);
  K.fireworks(g, t + 0.7, 308, 3, 180, 90, 360, 160, ["#ffd24a", "#ff8ab0", "#8ae8ff"]);
  K.sparkles(g, t, 309, 50, 380, 150, 860, 560, "#fff4c8", 13);
};

const dragonCria = (g, t, x, y, s, c, flip = 1) => K.at(g, x, y, s, () => {
  const [a, b, d] = c, ala = sin(t * 3 + x) * 0.22, br = sin(t * 2 + x) * 4;
  K.at(g, -30, -40, 1, () => { K.sp(g, "M0 0C-60-160-200-190-300-150Q-240-110-250-60Q-190-80-160-30Q-110-50-90 10Q-40-20 0 20Z", d, b, 9); for (const [px, py] of [[-250, -130], [-170, -60], [-100, -20]]) K.line(g, b, 8, [-10, 0, px, py]); }, ala);
  K.curve(g, b, 70, -80, 100, -260, 150, -250, 30 + sin(t * 2) * 26); K.curve(g, b, 36, -250, 34 + sin(t * 2) * 26, -245, -20, -200, -40 + sin(t * 2) * 30); K.poly(g, "#ffb03a", [-214, -55 + sin(t * 2) * 30, -170, -45 + sin(t * 2) * 30, -192, -92 + sin(t * 2) * 30]);
  K.ball(g, 0, 40 + br * 0.3, 140, 130, a, b, d);
  K.el(g, 30, 62, 84, 100, "#ffe8a8"); for (let k = 0; k < 5; k++) K.curve(g, "#e8b86a", 7, -35 + k * 4, 5 + k * 34, 32, 24 + k * 34, 98 - k * 4, 5 + k * 34);
  for (const px of [-60, 75]) { K.ball(g, px, 155, 55, 40, a, b, d); for (const k of [-22, 0, 22]) K.el(g, px + k, 184, 9, 13, "#fff0d0"); }
  K.line(g, b, 34, [90, 10, 135, 60, 105, 70]);
  g.translate(0, br);
  for (const [px, py] of [[-20, -190], [-75, -135], [-105, -60]]) K.poly(g, "#ffb03a", [px - 30, py + 30, px - 25, py - 35, px + 26, py + 8]);
  for (const [px, r] of [[20, -0.5], [120, 0.3]]) K.at(g, px, -185, 1, () => K.sp(g, "M-18 10Q-14-55 8-80Q20-35 18 10Z", "#fff0d0", "#d9b878", 5), r);
  K.ball(g, 60, -105, 112, 100, a, b, d); K.ball(g, 135, -72, 80, 56, a, b, d);
  K.disc(g, 165, -92, 9, d); K.disc(g, 195, -80, 9, d);
  K.disc(g, 55, -130, 33, "#fff"); K.eye(g, 62, -128, 23, t, x); K.curve(g, d, 8, 30, -172, 62, -185, 95, -167);
  K.smile(g, 150, -55, 36, "#4a1a20", 7); K.poly(g, "#fff", [125, -46, 138, -44, 130, -30]); K.cheeks(g, 90, -76, 35, 22);
}, 0, flip);
const dragon = (g, t) => {
  K.sky(g, ["#35206a", "#b84a7a", "#ff8a4a", "#ffd47a"]);
  K.stars(g, t, 311, 70, 0, 0, W, 200);
  K.glow(g, 360, 440, 420, "#ffe880", 0.9); K.disc(g, 360, 440, 105, "#fff0a8");
  K.clouds(g, t, 312, 8, 80, 340, "#ffa890", "#c85a80", 10);
  K.peaks(g, 760, [[140, 360, 300], [560, 500, 260], [1400, 280, 420]], "#7a3a6a", "#602c5a", "#ffc8b0");
  K.peaks(g, 850, [[350, 590, 320], [1180, 520, 300]], "#52285a", "#40204a");
  K.hills(g, 850, 70, "#3a1c44", 313);
  torre(g, t, 190, 640, 60, 130, "#b88aa0", "#5a3a8a", "#ffd24a"); torre(g, t, 290, 650, 46, 90, "#b88aa0", "#5a3a8a");
  dragonCria(g, t, 1420 + sin(t * 0.6) * 20, 190 + sin(t * 1.4) * 24, 0.34, ["#a8c8ff", "#5a7ad8", "#3a4a98"], -1);
  K.sp(g, "M480 1000C500 800 660 750 820 745C1020 735 1220 790 1330 1000Z", "#5a3a5e");
  K.pebbles(g, 314, 70, 560, 780, 700, 190, ["#6e4a72", "#48304e"], 18);
  K.scatter(315, 170, 420, 850, 940, 150, (x, y, R, i) => { K.el(g, x, y, 20, 13, "#f2b84b"); K.el(g, x - 3, y - 3, 12, 7, "#ffe27a"); });
  for (const [x, y, c] of [[560, 900, "#ff5d8f"], [700, 960, "#5ad8ff"], [1160, 920, "#8aff9a"], [1270, 970, "#c98bff"]]) K.poly(g, c, [x - 26, y, x - 12, y - 22, x + 12, y - 22, x + 26, y, x, y + 28]);
  dragonCria(g, t, 830, 590, 1.3, ["#b8f08a", "#4ab860", "#247a4a"]);
  const humo = t % 3 < 1.6 ? (t % 3) / 1.6 : 0.55;
  for (let i = 0; i < 22; i++) { const p = i / 22; if (p < humo + 0.25) K.disc(g, 1110 + p * 320, 520 - p * 40 + sin(i * 2 + t * 12) * 24 * p, 12 + p * 46, ["#fff6c0", "#ffd24a", "#ff8a2a", "#ff5d3a"][min(3, floor(p * 4))]); }
  K.glow(g, 1270, 500, 250, "#ff8a2a", 0.5 * humo + 0.1);
  K.fall(g, t, 316, 60, -45, 30, (x, y, i) => K.glow(g, x, y, 9 + (i % 3) * 4, "#ffd05a", 0.8), 0, 500, W, 500);
  K.sparkles(g, t, 317, 40, 480, 850, 820, 140, "#fffbe0", 18);
};

const unicornio = (g, t) => {
  K.sky(g, ["#8a9af0", "#d8b0f0", "#ffc8e0", "#fff0c8"]);
  K.stars(g, t, 321, 70, 0, 0, W, 300);
  ["#ff6f8f", "#ff9a4a", "#ffd84a", "#6ad87a", "#4ab8f0", "#8a6ae8"].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 40; g.beginPath(); g.arc(800, 830, 700 - i * 40, PI, TAU); g.stroke(); });
  K.clouds(g, t, 322, 5, 60, 180, "#ffffff", "#e8d0f8", 9);
  K.cloud(g, 50, 800, 2.2, "#fff", "#ecd8f8"); K.cloud(g, 1330, 800, 2.3, "#fff", "#ecd8f8");
  K.hills(g, 790, 90, "#a8e0a0", 323); K.hills(g, 880, 60, "#7ac888", 324);
  K.water(g, t, 930, H, ["#a8e0f8", "#7ab8e8"], ["#ffffff", "#ffc8e0"], 325, 50);
  K.at(g, 800, 640 + sin(t * 1.4) * 8, 1.18, () => {
    const crin = ["#ff7aa8", "#ffb04a", "#ffe06a", "#6ad8a0", "#5ab8f8", "#a87af0"];
    const mecha = (x0, y0, x1, y1, x2, y2, k) => K.curve(g, crin[k % 6], 36, x0, y0, x1 + sin(t * 2 + k) * 16, y1, x2 + sin(t * 2.4 + k) * 24, y2);
    for (let k = 0; k < 6; k++) mecha(-170, -30, -310 + k * 12, -50 + k * 22, -300 + k * 16, 90 + k * 20, k);
    for (const [x, c] of [[-120, "#dcd0ee"], [60, "#dcd0ee"], [-60, "#fbf8ff"], [120, "#fbf8ff"]]) { K.line(g, c, 46, [x, 40, x + (x === 120 ? 45 : 0), x === 120 ? 120 : 190]); if (x === 120) { K.line(g, c, 40, [165, 120, 150, 178]); K.rr(g, 124, 172, 52, 32, 10, "#f2c65a"); } else K.rr(g, x - 27, 184, 54, 32, 10, "#f2c65a"); }
    K.ball(g, -30, 0, 185, 110, "#ffffff", "#f8f4ff", "#c8bce0");
    K.sp(g, "M50-10C70-90 90-190 150-220L240-180C200-120 180-40 130 50Z", "#f8f4ff");
    K.ball(g, 215, -210, 92, 80, "#ffffff", "#f8f4ff", "#cfc4e8"); K.ball(g, 282, -175, 62, 48, "#ffffff", "#ffe0ec", "#e8b0c8", 0.4);
    K.disc(g, 312, -172, 6, "#a86a8a"); K.smile(g, 280, -148, 22, "#8a4a6a", 5);
    K.poly(g, "#f8f4ff", [160, -260, 150, -340, 215, -280]); K.poly(g, "#ffb8d0", [172, -272, 163, -318, 197, -281]);
    K.poly(g, "#f2c65a", [228, -280, 296, -395, 270, -268]); for (let k = 1; k < 6; k++) K.line(g, "#fff0b0", 6, [228 + k * 12, -281 + k * 2 - k * 18, 270 + k * 4, -270 - k * 18]);
    K.glow(g, 296, -396, 90, "#fff6c0", 0.6 + 0.4 * sin(t * 4));
    for (let k = 0; k < 6; k++) mecha(205 - k * 22, -282 + k * 26, 90 - k * 26, -240 + k * 40, 100 - k * 30, -110 + k * 34, k);
    mecha(215, -280, 270, -290, 262, -215, 2);
    K.disc(g, 232, -215, 24, "#fff"); K.eye(g, 236, -213, 18, t, 1, "#5a2a8a"); for (const k of [-1, 0, 1]) K.line(g, "#3a1a4a", 4, [236 + k * 12, -234, 236 + k * 20, -248]); K.cheeks(g, 250, -170, 22, 17);
    K.sparkle(g, -90, -20, 30, "#ffd84a"); K.disc(g, -40, 20, 9, "#ff7aa8"); K.disc(g, -120, 35, 7, "#5ab8f8");
  });
  for (const [x, y, s] of [[170, 920, 1.3], [320, 950, 0.8], [1280, 930, 1], [1440, 900, 1.5]]) K.mushroom(g, x, y, s, ["#ff7aa8", "#a87af0"][floor(x / 300) % 2]);
  K.meadow(g, t, 326, 190, 830, 940, ["#4aa868", "#8ad888"], ["#ff7aa8", "#ffffff", "#ffd84a", "#a87af0"]);
  for (let i = 0; i < 6; i++) K.butterfly(g, 170 + i * 260, 420 + (i % 3) * 110, 1.1, ["#ff7aa8", "#a87af0", "#ffb04a", "#38c6d6"][i % 4], t, i);
  K.sparkles(g, t, 327, 56, 0, 0, W, 850, "#ffffff", 17);
};

const hada = (g, t, x, y, s, c, ph) => { const px = x + sin(t * 1.2 + ph) * 46, py = y + cos(t * 1.6 + ph) * 34, f = 0.55 + abs(sin(t * 12 + ph)) * 0.45;
  K.at(g, px, py, s, () => { K.glow(g, 0, 0, 100, c, 0.85); for (const d of [-1, 1]) { K.el(g, d * 26 * f, -16, 30 * f, 18, "rgba(255,255,255,.75)", d * -0.6); K.el(g, d * 20 * f, 8, 20 * f, 12, "rgba(255,255,255,.6)", d * 0.6); }
    K.poly(g, c, [0, -10, -16, 32, 16, 32]); K.disc(g, 0, -20, 14, "#ffdcc0"); K.el(g, 0, -29, 16, 10, "#8a4a2a"); K.disc(g, -5, -19, 2.5, "#2a1a2e"); K.disc(g, 5, -19, 2.5, "#2a1a2e"); K.smile(g, 0, -15, 5, "#8a3a3a", 2); K.line(g, "#fff6c0", 3, [10, 4, 30, -8]); K.sparkle(g, 32, -10, 10, "#fff6c0"); });
  for (let k = 1; k < 7; k++) K.sparkle(g, x + sin((t - k * 0.12) * 1.2 + ph) * 46, y + cos((t - k * 0.12) * 1.6 + ph) * 34 + k * 9, 9 - k, "#fff6c0"); };
const casaSeta = (g, t, x, y, s, c, d) => K.at(g, x, y, s, () => {
  K.sp(g, "M-95 0C-110-80-80-170-75-210H75C80-170 110-80 95 0Z", "#f8e8c8"); K.sp(g, "M30-210H75C80-170 110-80 95 0H45C60-90 45-170 30-210Z", "rgba(180,130,90,.25)");
  g.fillStyle = "#8a4a30"; g.beginPath(); g.roundRect(-32, -96, 64, 96, [32, 32, 0, 0]); g.fill(); K.disc(g, 16, -44, 6, "#f2c65a");
  for (const [wx, wy] of [[-62, -130], [58, -150]]) { K.disc(g, wx, wy, 24, "#8a4a30"); K.disc(g, wx, wy, 18, "#ffe28a"); K.line(g, "#8a4a30", 4, [wx - 18, wy, wx + 18, wy]); K.line(g, "#8a4a30", 4, [wx, wy - 18, wx, wy + 18]); K.glow(g, wx, wy, 60, "#ffe28a", 0.45 + 0.2 * sin(t * 2 + wx)); }
  g.fillStyle = K.lg(g, 0, -390, 0, -200, c, d); g.beginPath(); g.moveTo(-190, -200); g.bezierCurveTo(-180, -340, -90, -400, 0, -400); g.bezierCurveTo(90, -400, 180, -340, 190, -200); g.quadraticCurveTo(0, -165, -190, -200); g.fill();
  for (const [a, b, r] of [[-110, -270, 26], [-30, -350, 30], [70, -300, 36], [130, -235, 18], [-60, -228, 16], [20, -250, 13]]) K.el(g, a, b, r, r * 0.75, "#fff6ea");
  K.box(g, 80, -395, 30, 70, "#b86a5a"); K.smoke(g, t, 95, -405, "#f4ecff", 9, 110, 50, 6);
});
const hadas = (g, t) => {
  K.layer(g, "hadas", (c) => {
    K.sky(c, ["#0e2a48", "#1c5a62", "#4a9a78"]);
    K.glow(c, 800, 260, 620, "#c8fff0", 0.45);
    for (let i = 0; i < 16; i++) { const x = (i * 113 + 40) % W, w = 40 + (i % 4) * 16; K.box(c, x, 0, w, 820, i % 2 ? "#12404a" : "#17505a"); K.line(c, "#0e343e", 14, [x + w / 2, 260 + (i % 5) * 80, x + w / 2 + 90, 180 + (i % 5) * 70]); }
    K.scatter(331, 130, 0, -40, W, 250, (x, y, R, i) => K.disc(c, x, y, 34 + R() * 60, ["#1f6a52", "#2a825e", "#175044"][i % 3]));
    K.hills(c, 790, 90, "#1f6a4e", 332); K.hills(c, 890, 60, "#17503c", 333);
    for (const [x, w] of [[40, 130], [1560, 150]]) { K.box(c, x - w / 2, -20, w, H, "#4a3028"); for (let k = 0; k < 9; k++) K.curve(c, "#35201c", 9, x - w / 3 + k * 12, k * 110, x - w / 4 + k * 8, k * 110 + 70, x - w / 3 + k * 12, k * 110 + 150); }
  });
  K.clouds(g, t, 334, 4, 500, 240, "rgba(200,255,240,.14)", undefined, 8);
  K.sp(g, "M700 1000C760 900 900 870 860 800C830 760 790 760 800 730H850C900 790 990 810 950 880C910 940 940 970 940 1000Z", "#c8a878");
  K.pebbles(g, 335, 60, 730, 830, 200, 170, ["#e8d0a0", "#a88a60"], 10);
  casaSeta(g, t, 830, 750, 1.12, "#ff6a6a", "#a82a4a"); casaSeta(g, t, 340, 830, 0.82, "#c89aff", "#6a3ac0"); casaSeta(g, t, 1260, 850, 0.9, "#ffb04a", "#c85a1a");
  for (const [x, y, s, c] of [[120, 940, 1.2, "#e5484d"], [560, 920, 0.7, "#38a8d8"], [650, 960, 0.5, "#e5486d"], [1090, 940, 0.8, "#38c8a0"], [1470, 930, 1.3, "#e5484d"], [210, 970, 0.55, "#ffb04a"]]) { K.glow(g, x, y - 60 * s, 130 * s, "#fff0c0", 0.35); K.mushroom(g, x, y, s, c); }
  K.meadow(g, t, 336, 160, 880, 1000, ["#2f8a5a", "#5ac878"], ["#c8a8ff", "#8ae8ff", "#ffb8e0"]);
  hada(g, t, 260, 330, 1.3, "#ff9ae0", 0); hada(g, t, 610, 210, 1, "#8ae8ff", 2); hada(g, t, 1120, 260, 1.2, "#ffe27a", 4); hada(g, t, 1390, 520, 0.9, "#b0ff9a", 1); hada(g, t, 560, 560, 0.7, "#c8a8ff", 5);
  K.scatter(337, 80, 0, 100, W, 800, (x, y, R, i) => K.glow(g, x + sin(t * 0.7 + i) * 26, y + cos(t * 0.9 + i) * 20, 8 + R() * 16, "#f4ff9a", 0.55 + 0.45 * sin(t * 2.2 + i)));
};

const barco = (g, t, x, y, s, vela, simbolo) => K.at(g, x, y + sin(t * 1.3 + x) * 10, s, () => {
  K.line(g, "#5a362a", 22, [0, -40, 0, -520]); K.line(g, "#5a362a", 16, [-220, -40, -220, -360]); K.line(g, "#5a362a", 16, [220, -60, 220, -340]);
  const paño = (px, py, w, h) => { const v = 36 + sin(t * 2 + py) * 10; g.fillStyle = K.lg(g, px - w / 2, py, px + w / 2 + v, py, "#ffffff", vela, "#c8b8a8"); g.beginPath(); g.moveTo(px - w / 2, py); g.quadraticCurveTo(px, py + 18, px + w / 2, py); g.quadraticCurveTo(px + w / 2 + v, py + h / 2, px + w / 2, py + h); g.quadraticCurveTo(px, py + h + 24, px - w / 2, py + h); g.quadraticCurveTo(px - w / 2 + v, py + h / 2, px - w / 2, py); g.fill(); K.line(g, "#5a362a", 10, [px - w / 2 - 14, py, px + w / 2 + 14, py]); };
  paño(0, -470, 230, 150); paño(0, -290, 270, 180); paño(-220, -330, 150, 220); paño(220, -310, 140, 200);
  if (simbolo) { K.disc(g, 15, -215, 34, "#2a1a2a"); K.box(g, -3, -192, 36, 20, "#2a1a2a"); for (const d of [2, 28]) K.disc(g, d, -218, 9, "#fff"); K.line(g, "#2a1a2a", 11, [-40, -170, 70, -140]); K.line(g, "#2a1a2a", 11, [70, -170, -40, -140]); }
  g.fillStyle = "#2a1a2a"; g.beginPath(); g.moveTo(0, -520); for (let k = 1; k <= 6; k++) g.lineTo(k * 18, -520 + sin(t * 6 + k) * 6); for (let k = 6; k >= 0; k--) g.lineTo(k * 18, -478 - k * 2 + sin(t * 6 + k) * 6); g.fill(); K.disc(g, 40, -500 + sin(t * 6 + 2) * 6, 10, "#fff");
  K.sp(g, "M-360-130H-230L-210-60H190L250-120H370C350 20 290 100 210 110H-220C-290 90-340 0-360-130Z", "#8a4a2e");
  for (let k = 0; k < 4; k++) K.curve(g, "#62301e", 8, -340 + k * 22, -40 + k * 38, 0, -20 + k * 42, 340 - k * 34, -40 + k * 38);
  K.curve(g, "#f2c65a", 14, -345, -55, 0, -20, 355, -55);
  for (const px of [-190, -70, 50, 170]) { K.disc(g, px, 20, 24, "#f2c65a"); K.disc(g, px, 20, 17, "#2a1a2a"); K.glow(g, px, 20, 34, "#ffe27a", 0.4 + 0.3 * sin(t * 2 + px)); }
  K.windows(g, -340, -112, 3, 1, 24, 28, 14, 0, t, 341, "#ffe28a", "#4a2418");
  K.line(g, "#5a362a", 14, [350, -100, 460, -170]); K.line(g, "#f4e8d0", 3, [460, -170, 0, -515]);
});
const piratas = (g, t) => {
  K.sky(g, ["#1c3a7a", "#4a8ac0", "#ffb878", "#ffe0a0"], 0, 660);
  K.stars(g, t, 342, 90, 0, 0, W, 220);
  K.glow(g, 260, 520, 380, "#fff0a0", 0.85); K.disc(g, 260, 540, 90, "#fff0b0");
  K.clouds(g, t, 343, 8, 60, 320, "#ffd0b0", "#d88a90", 11); K.flock(g, t, 344, 10, 120, 260, "#f4f4ff");
  K.sp(g, "M1150 660C1200 560 1300 520 1360 530C1440 500 1540 580 1620 660Z", "#3a7a5a"); K.palm(g, 1320, 560, 0.7, t, 30); K.palm(g, 1440, 570, 0.55, t, -20);
  K.water(g, t, 650, H, ["#ffb87a", "#2a8aa8", "#134a78", "#0c2a52"], ["#fff0c0", "#8ae0e8", "#4ab8d0"], 345, 260);
  barco(g, t, 1190, 660, 0.34, "#f4ecd8");
  barco(g, t, 720, 800, 1.05, "#f0e0c0", true);
  for (let i = 0; i < 4; i++) { const y = 860 + i * 45, v = t * (30 + i * 16) * (i % 2 ? -1 : 1); g.fillStyle = ["rgba(42,138,168,.85)", "rgba(30,110,150,.9)", "#165a8a", "#104a78"][i]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 40) g.lineTo(x, y + sin((x + v) * 0.022 + i) * 18); g.lineTo(W, H); g.fill(); for (let x = K.loop(v, 290) - 290; x < W; x += 290) K.curve(g, "rgba(230,250,255,.7)", 6, x, y - 6, x + 34, y - 30, x + 72, y - 4); }
  K.at(g, 1390, 870 + sin(t * 1.8) * 12, 1, () => { K.rr(g, -75, -45, 150, 95, 14, "#8a5a30"); K.box(g, -75, -10, 150, 16, "#f2c65a"); g.fillStyle = "#a86e3c"; g.beginPath(); g.ellipse(0, -45, 75, 40, 0, PI, TAU); g.fill(); K.sparkles(g, t + 1, 346, 9, -80, -90, 160, 80, "#fff6c0", 18); }, sin(t * 1.4) * 0.12);
  K.at(g, 180 + sin(t) * 10, 880 + sin(t * 2) * 10, 1, () => { K.rr(g, -55, -30, 110, 54, 26, "rgba(170,240,220,.75)"); K.box(g, 52, -14, 36, 22, "rgba(170,240,220,.75)"); K.box(g, 86, -14, 14, 22, "#c87a40"); K.rr(g, -34, -17, 62, 30, 8, "#fff0c8"); }, -0.3 + sin(t * 1.5) * 0.15);
};

const alfombra = (g, t) => {
  K.sky(g, ["#140a48", "#3a1c78", "#8a3a8a", "#f2806a"]);
  K.stars(g, t, 351, 260, 0, 0, W, 560);
  K.disc(g, 1300, 190, 100, "#fff2c8"); K.disc(g, 1262, 168, 86, "#2c1668"); K.glow(g, 1330, 210, 240, "#fff0c0", 0.4);
  K.clouds(g, t, 352, 5, 180, 260, "rgba(190,130,220,.4)", undefined, 9);
  const cupula = (x, base, r, h, c, d) => { K.box(g, x - r * 0.8, base - h, r * 1.6, h + 400, d); g.fillStyle = K.lg(g, x - r, 0, x + r, 0, c, c, d); g.beginPath(); g.moveTo(x - r, base - h); g.bezierCurveTo(x - r * 1.25, base - h - r * 0.9, x - r * 0.3, base - h - r * 1.1, x, base - h - r * 1.75); g.bezierCurveTo(x + r * 0.3, base - h - r * 1.1, x + r * 1.25, base - h - r * 0.9, x + r, base - h); g.fill(); K.line(g, "#f2c65a", 5, [x, base - h - r * 1.75, x, base - h - r * 2.15]); K.disc(g, x, base - h - r * 1.95, 8, "#f2c65a"); K.windows(g, x - r * 0.55, base - h + 26, 3, max(1, floor(h / 60)), r * 0.22, 30, r * 0.22, 26, t, floor(x), "#ffd87a", "rgba(30,10,50,.55)"); };
  for (let i = 0; i < 13; i++) cupula(i * 135 - 20, 790, 44 + (i % 3) * 14, 50 + ((i * 7) % 5) * 26, "#6a3a7a", "#4e2a64");
  cupula(800, 830, 165, 150, "#f2b85a", "#b8743a"); cupula(560, 830, 70, 230, "#4ab8c8", "#2a6a8a"); cupula(1040, 830, 70, 230, "#4ab8c8", "#2a6a8a");
  for (const [x, r, h] of [[120, 92, 90], [330, 64, 150], [1290, 70, 170], [1500, 96, 80]]) cupula(x, 930, r, h, "#e5708a", "#9a3a6a");
  for (let i = 0; i < 9; i++) cupula(i * 200 + 20, 1070, 90, 70 + (i % 3) * 40, "#4a2a62", "#321c4a");
  for (const x of [220, 700, 930, 1400]) { K.palm(g, x, 1010, 0.8, t, x % 3 ? 30 : -30); }
  const x = 660 + sin(t * 0.55) * 150, y = 400 + sin(t * 1.3) * 34;
  for (let k = 1; k < 20; k++) alphaSpark(g, t, x - 250 - k * 24, y + 30 + sin(t * 2 + k * 0.5) * 30, k);
  K.at(g, x, y, 1.25, () => {
    const onda = (u) => sin(t * 4 + u * 0.022) * 20;
    g.fillStyle = "#c82a58"; g.beginPath(); g.moveTo(-230, 20 + onda(-230)); for (let u = -230; u <= 230; u += 30) g.lineTo(u, 20 + onda(u)); for (let u = 230; u >= -230; u -= 30) g.lineTo(u + 40, 82 + onda(u)); g.fill();
    for (const [dy, c, w] of [[32, "#f2c65a", 8], [70, "#f2c65a", 8], [51, "#38b8c0", 14]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let u = -225; u <= 230; u += 25) g.lineTo(u + (dy - 20) * 0.65, dy + onda(u)); g.stroke(); }
    for (const u of [-232, 232]) for (let k = 0; k < 5; k++) K.line(g, "#ffd87a", 6, [u + k * 9, 24 + k * 13 + onda(u), u + k * 9 + (u < 0 ? -30 : 30), 30 + k * 13 + onda(u) + sin(t * 8 + k) * 6]);
    const b = onda(0);
    K.el(g, -10, 30 + b, 85, 32, "#5a3ac0"); K.rr(g, -50, -75 + b, 100, 110, 42, "#38b8c0"); K.line(g, "#c98a62", 24, [34, -38 + b, 100, -55 + b + sin(t * 2) * 14]);
    K.ball(g, 0, -118 + b, 55, 52, "#f0c090", "#d9a070", "#b87a50"); K.el(g, 0, -160 + b, 58, 34, "#fff6e8"); K.curve(g, "#e8dcc8", 7, -48, -160 + b, 0, -135 + b, 50, -172 + b); K.disc(g, 6, -168 + b, 12, "#ff5d6c"); K.line(g, "#ffd24a", 5, [8, -180 + b, 20, -212 + b]);
    for (const d of [-18, 22]) K.eye(g, d, -118 + b, 8, t, 2); K.smile(g, 4, -100 + b, 16, "#7a3a2a", 5); K.cheeks(g, 2, -103 + b, 34, 11);
    K.at(g, -130, 0 + onda(-130), 1, () => { K.ball(g, 0, 0, 30, 34, "#ffd0a0", "#c87a4a", "#8a4a28"); K.disc(g, 0, -42, 27, "#c87a4a"); K.el(g, 0, -36, 18, 16, "#f4d0a8"); for (const d of [-1, 1]) { K.disc(g, d * 27, -46, 11, "#c87a4a"); K.eye(g, d * 9, -46, 6, t, 4); } K.curve(g, "#c87a4a", 9, -22, 16, -70, 10, -55, -30 + sin(t * 3) * 8); K.smile(g, 0, -32, 9, "#5a2a18", 3); });
  });
  K.at(g, 1220, 560 + sin(t * 2) * 18, 1, () => { K.glow(g, 0, 0, 130, "#ffd87a", 0.5); K.sp(g, "M-60 0C-50 45 50 45 60 0Z", "#f2c65a"); K.sp(g, "M55 5Q120-5 135-48Q100-18 52-18Z", "#f2c65a"); K.curve(g, "#f2c65a", 11, -55, 4, -105, -10, -55, 30); K.el(g, 0, -2, 62, 12, "#ffe28a"); K.disc(g, 0, -18, 12, "#f2c65a"); K.box(g, -26, 34, 52, 12, "#c8943a"); K.smoke(g, t, 135, -55, "#c8a8ff", 14, 220, 60, 9); });
  K.sparkles(g, t, 353, 46, 0, 0, W, 700, "#fff2c0", 14);
};
const alphaSpark = (g, t, x, y, k) => K.alpha(g, 1 - k / 20, () => { K.sparkle(g, x, y, 17 - k * 0.6, ["#ffe27a", "#ff9ae0", "#8ae8ff"][k % 3]); K.glow(g, x, y, 26, "#ffe27a", 0.3 + 0.3 * sin(t * 5 + k)); });

const habichuelas = (g, t) => {
  K.sky(g, ["#3a7ae0", "#8ac8f8", "#e8f6d0"]);
  K.glow(g, 180, 190, 340, "#fff4a0"); K.disc(g, 180, 190, 76, "#ffe566");
  K.clouds(g, t, 361, 7, 380, 260, "#ffffff", "#cfe6f8", 10);
  K.cloud(g, 760, 200, 3, "#ffffff", "#d0e0f8"); K.cloud(g, 640, 230, 2.2, "#ffffff", "#d0e0f8");
  torre(g, t, 900, 215, 46, 80, "#f4e0f0", "#e5608a", "#ffd24a"); torre(g, t, 1030, 220, 60, 100, "#f4e0f0", "#8a5ac8", "#5ad8ff"); torre(g, t, 1150, 215, 46, 70, "#f4e0f0", "#e5608a");
  K.box(g, 900, 165, 250, 55, "#f4e0f0"); K.windows(g, 930, 176, 6, 1, 18, 28, 18, 0, t, 362);
  K.cloud(g, 880, 240, 2.4, "#ffffff", "#d8e8fa");
  K.hills(g, 800, 120, "#8ac86a", 363); K.hills(g, 880, 70, "#5aa854", 364);
  const tallo = (ph, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); for (let k = 0; k <= 30; k++) { const p = k / 30, x = 740 + sin(p * 9 + ph) * 90 * (1 - p * 0.5) + p * 110 + sin(t + p * 4) * 8, y = 900 - p * 640; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
  tallo(0, "#2f7a3a", 62); tallo(PI, "#4a9a48", 44); tallo(0, "#6abf5a", 16);
  for (let k = 1; k < 15; k++) { const p = k / 15, d = k % 2 ? 1 : -1, x = 740 + sin(p * 9 + (d > 0 ? 0 : PI)) * 90 * (1 - p * 0.5) + p * 110 + sin(t + p * 4) * 8, y = 900 - p * 640, s = 1.25 - p * 0.55;
    K.at(g, x + d * 14, y, s, () => { K.line(g, "#2f7a3a", 10, [0, 0, d * 60, -10]); K.sp(g, "M0 0C20-60 110-70 160-20C110 40 30 45 0 0Z", "#4ab04a"); K.line(g, "#2f8a3a", 6, [8, 0, 130, -16]); for (const j of [40, 75, 105]) { K.line(g, "#2f8a3a", 3, [j, -5, j + 22, -28]); K.line(g, "#2f8a3a", 3, [j, -5, j + 22, 16]); } }, d * (0.1 + sin(t * 1.6 + k) * 0.08) + (d < 0 ? 0 : 0), d); }
  K.at(g, 778 + sin(t + 2) * 8, 590 - (t ? (sin(t * 0.8) + 1) * 30 : 0), 1, () => { for (const d of [-22, 22]) K.line(g, "#4a5aa8", 20, [d * 0.6, 40, d, 80 + sin(t * 5 + d) * 12]); K.rr(g, -30, -30, 60, 80, 20, "#e5484d"); for (const d of [-1, 1]) K.line(g, "#f0c090", 14, [d * 24, -10, d * 56, -52 + sin(t * 5 + d) * 14]); K.disc(g, 0, -56, 32, "#f0c090"); K.sp(g, "M-36-66Q-20-105 24-88Q50-80 30-66Z", "#38a85a"); for (const d of [-11, 11]) K.eye(g, d, -56, 5, t, 1); K.smile(g, 0, -45, 9, "#7a3a2a", 3); });
  K.at(g, 270, 850, 1, () => { K.box(g, -130, -150, 260, 160, "#f4dcb0"); K.poly(g, "#c8603c", [-165, -140, 0, -280, 165, -140]); for (let k = 0; k < 4; k++) K.line(g, "#a8482c", 5, [-130 + k * 25, -160 - k * 25, 130 - k * 25, -160 - k * 25]); g.fillStyle = "#7a4a30"; g.beginPath(); g.roundRect(-30, -90, 60, 100, [30, 30, 0, 0]); g.fill(); for (const d of [-85, 85]) { K.disc(g, d, -80, 28, "#7a4a30"); K.disc(g, d, -80, 21, "#bfe8ff"); } K.box(g, 60, -260, 36, 70, "#a86a5a"); K.smoke(g, t, 78, -270, "#f4f0fa", 12, 130, 80); });
  K.at(g, 1260, 880, 1, () => { K.ball(g, 0, -40, 140, 90, "#ffffff", "#f4f0ea", "#c8c0c8"); K.el(g, -40, -60, 46, 34, "#4a3a3a"); K.el(g, 50, -10, 34, 26, "#4a3a3a"); for (const d of [-90, -40, 40, 85]) K.line(g, "#f4f0ea", 28, [d, 0, d, 80]); K.ball(g, 165, -100, 66, 58, "#ffffff", "#f4f0ea", "#c8c0c8"); K.el(g, 180, -72, 48, 30, "#ffb8c0"); for (const d of [160, 196]) K.disc(g, d, -72, 6, "#a8606a"); for (const d of [142, 188]) K.eye(g, d, -116, 9, t, 3); for (const d of [125, 205]) K.line(g, "#e8d0a0", 11, [d, -145, d + (d < 165 ? -10 : 10), -175]); K.curve(g, "#f4f0ea", 10, -135, -60, -200, -40, -180, 30 + sin(t * 3) * 20); K.disc(g, 150, -25, 17, "#f2c65a"); });
  K.meadow(g, t, 365, 260, 860, 1000, ["#2f7a3c", "#8ad05a"], ["#ffffff", "#ffd84a", "#ff8ab0"]);
  K.flock(g, t, 366, 8, 260, 300, "#2f4a70");
  for (let i = 0; i < 5; i++) K.butterfly(g, 420 + i * 240, 720 + (i % 2) * 90, 0.9, ["#ff8a3d", "#8f7bff", "#ff5f8f"][i % 3], t, i);
};

const mago = (g, t) => {
  K.layer(g, "mago", (c) => {
    K.sky(c, ["#2a1a4e", "#3c286a", "#2a1c50"]);
    for (let y = 0; y < 780; y += 62) for (let x = (y / 62) % 2 ? -60 : 0; x < W; x += 140) K.rr(c, x + 4, y + 4, 132, 54, 12, "rgba(150,120,210,.13)");
    c.fillStyle = "#12103a"; c.beginPath(); c.roundRect(600, 70, 400, 470, [200, 200, 16, 16]); c.fill(); c.save(); c.clip(); K.stars(c, 0, 371, 90, 600, 70, 400, 470); K.glow(c, 890, 200, 190, "#fff0c0", 0.6); K.disc(c, 890, 200, 62, "#fff2c8"); K.hills(c, 470, 90, "#22285e", 372, 100); c.restore();
    c.strokeStyle = "#8a6ab0"; c.lineWidth = 26; c.beginPath(); c.roundRect(600, 70, 400, 470, [200, 200, 16, 16]); c.stroke(); K.line(c, "#8a6ab0", 14, [800, 70, 800, 540]); K.line(c, "#8a6ab0", 14, [600, 320, 1000, 320]); K.box(c, 560, 540, 480, 34, "#a888c8");
    for (const sx of [40, 1210]) { K.box(c, sx, 90, 350, 640, "#4a2a30"); for (let r = 0; r < 4; r++) { const y = 230 + r * 160; let x = sx + 22; const R = K.rng(373 + sx + r); while (x < sx + 320) { const w = 18 + R() * 30, h = 80 + R() * 56; if (R() < 0.8) { const col = ["#c84a5a", "#3a7ac8", "#38a878", "#d8a83a", "#8a5ac8"][floor(R() * 5)]; K.box(c, x, y - h, w, h, col); K.box(c, x + 3, y - h + 14, w - 6, 7, "#f4e0b0"); K.box(c, x + 3, y - 24, w - 6, 7, "#f4e0b0"); } else { K.ball(c, x + w, y - 28, 27, 28, "#d8fff8", "#5ad8c8", "#2a7a8a"); K.box(c, x + w - 9, y - 74, 18, 24, "#a8e8e0"); } x += w + 8 + (R() < 0.2 ? 26 : 0); } K.box(c, sx, y, 350, 18, "#7a4a3a"); } }
    K.sky(c, ["#6a3a3a", "#3a1e28"], 780, H); for (let x = -200; x < W + 200; x += 130) K.line(c, "rgba(0,0,0,.28)", 5, [800 + (x - 800) * 0.6, 780, x + (x - 800) * 0.5, H]);
    K.el(c, 800, 915, 640, 80, "#4a2a8a"); K.el(c, 800, 915, 560, 66, "#6a3aa8"); K.el(c, 800, 915, 440, 48, "#4a2a8a");
  });
  K.stars(g, t, 374, 16, 640, 100, 320, 280);
  for (const [x, y, ph] of [[500, 250, 0], [1100, 200, 2], [450, 480, 4], [1150, 470, 1]]) { const b = sin(t * 1.6 + ph) * 18; K.rr(g, x - 13, y + b, 26, 64, 8, "#f4ecd8"); K.glow(g, x, y + b - 18, 80, "#ffc86a", 0.75); K.el(g, x, y + b - 17, 9 + sin(t * 13 + ph) * 2, 19 + sin(t * 9 + ph) * 3, "#ffe27a"); }
  for (const [x, y, c, ph] of [[360, 660, "#c84a5a", 0], [1230, 640, "#3a7ac8", 3]]) K.at(g, x, y + sin(t * 1.4 + ph) * 22, 1, () => { K.sp(g, "M0 10C-40-20-90-20-110-5V55C-90 40-40 40 0 70C40 40 90 40 110 55V-5C90-20 40-20 0 10Z", c); K.sp(g, "M0 6C-35-22-80-24-100-12V42C-75 32-35 34 0 60C35 34 75 32 100 42V-12C80-24 35-22 0 6Z", "#fff6e0"); for (let k = 0; k < 4; k++) { K.line(g, "#a89880", 4, [-82, k * 11 - 4, -20, k * 11 + 8]); K.line(g, "#a89880", 4, [20, k * 11 + 8, 82, k * 11 - 4]); } K.sparkles(g, t, 375 + ph, 8, -90, -90, 180, 90, "#fff6c0", 16); }, sin(t + ph) * 0.1);
  K.at(g, 620, 640, 1.2, () => {
    const br = sin(t * 1.5) * 4;
    K.sp(g, "M-90-60C-120 40-160 180-175 225H175C160 180 120 40 90-60Z", K.lg(g, -170, 0, 170, 0, "#5a48d8", "#3a2ab0", "#261a80"));
    for (const [x, y] of [[-90, 110], [-40, 180], [70, 140], [100, 190], [30, 60], [-60, 20]]) K.sparkle(g, x, y, 17 + sin(t * 3 + x) * 4, "#ffe27a");
    K.line(g, "#4a3ac8", 52, [60, -40, 140, 30, 195, -20 + sin(t * 2) * 20]); K.disc(g, 198, -24 + sin(t * 2) * 20, 24, "#f0c8a0");
    K.line(g, "#8a5a3a", 14, [196, -10 + sin(t * 2) * 20, 270, -130 + sin(t * 2) * 40]); K.glow(g, 272, -134 + sin(t * 2) * 40, 110, "#8ae8ff", 0.8); K.sparkle(g, 272, -134 + sin(t * 2) * 40, 36 + sin(t * 6) * 8, "#ffffff");
    K.line(g, "#4a3ac8", 48, [-60, -40, -120, 40, -70, 70]); K.disc(g, -68, 72, 22, "#f0c8a0");
    K.ball(g, 0, -120 + br, 78, 72, "#ffe0c8", "#f0c8a0", "#d8a078");
    K.sp(g, `M-80-105C-95 ${0 + br}-55 70 0 ${110 + br}C55 70 95 ${0 + br} 80-105C50-55 20-70 0-80C-20-70-50-55-80-105Z`, "#f8f4ff"); for (const d of [-1, 1]) K.curve(g, "#d8d0e8", 6, d * 40, -50 + br, d * 30, 20 + br, d * 8, 70 + br);
    for (const d of [-1, 1]) { K.curve(g, "#f8f4ff", 22, 0, -92 + br, d * 30, -70 + br, d * 62, -86 + br); K.disc(g, d * 30, -132 + br, 17, "#fff"); K.eye(g, d * 30, -131 + br, 11, t, 2, "#2a2a6a"); K.curve(g, "#f8f4ff", 11, d * 12, -153 + br, d * 32, -170 + br, d * 56, -150 + br); }
    K.disc(g, 0, -108 + br, 19, "#e8a888"); K.cheeks(g, 0, -108 + br, 52, 15);
    K.sp(g, "M-135-168Q0-205 135-168Q0-135-135-168Z", "#3a2ab0"); K.sp(g, "M-78-180C-50-260-20-370 60-400C90-410 120-385 110-360C85-375 70-360 70-340C72-270 82-220 82-180Q0-155-78-180Z", "#4a3ac8");
    K.sp(g, "M-76-188Q0-165 80-188V-214Q0-190-68-214Z", "#f2c65a"); K.sparkle(g, 5, -270, 24, "#ffe27a"); K.sparkle(g, 40, -330, 14, "#ffe27a");
  });
  K.at(g, 1020, 760, 1.15, () => {
    K.sp(g, "M-140-40C-160 110-90 150 0 150C90 150 160 110 140-40Z", K.lg(g, -140, 0, 140, 0, "#6a6a88", "#3a3a58", "#22223a")); for (const d of [-90, 90]) K.line(g, "#2a2a44", 28, [d, 130, d * 1.25, 180]);
    K.el(g, 0, -40, 158, 36, "#4a4a68"); K.el(g, 0, -40, 130, 25, "#5aff9a"); K.glow(g, 0, -50, 250, "#5aff9a", 0.55);
    for (let i = 0; i < 14; i++) { const p = (t * 0.35 + i / 14) % 1; K.alpha(g, 1 - p, () => K.bubble(g, sin(i * 5 + p * 7) * 90, -45 - p * 300, 8 + (i % 4) * 7)); }
    for (let i = 0; i < 6; i++) K.disc(g, -95 + i * 38, -40 + sin(t * 4 + i) * 5, 13 + (i % 2) * 6, "#b8ffd0");
    for (let k = -2; k <= 2; k++) K.el(g, k * 40 + sin(t * 9 + k) * 6, 185 - abs(sin(t * 7 + k)) * 14, 16, 30, k % 2 ? "#ffb03a" : "#ff6a2a");
  });
  K.at(g, 300, 880, 1, () => { const c = sin(t * 2) * 26; K.curve(g, "#22182e", 30, 30, 20, 140, 40, 100 + c, -70); K.ball(g, 0, 0, 65, 75, "#5a4a70", "#2e2440", "#181020"); K.ball(g, -5, -90, 56, 48, "#5a4a70", "#2e2440", "#181020"); for (const d of [-1, 1]) { K.poly(g, "#2e2440", [d * 18 - 5, -128, d * 55 - 5, -160, d * 48 - 5, -100]); K.disc(g, d * 22 - 5, -92, 13, "#ffd24a"); K.eye(g, d * 22 - 5, -92, 7, t, 5); } K.poly(g, "#ff8aa8", [-12, -72, 2, -72, -5, -64]); });
  K.sparkles(g, t, 376, 46, 380, 100, 860, 760, "#d8f8ff", 14);
};

export default { castillo, dragon, unicornio, hadas, piratas, alfombra, habichuelas, mago };
