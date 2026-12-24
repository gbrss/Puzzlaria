import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max } = K;

const bambu = (g, x, w, c, t, seed) => {
  const s = sin(t * 0.8 + seed) * 10;
  K.line(g, c, w, [x, H, x + s * 0.4, 500, x + s, -20]);
  for (let y = 940; y > 0; y -= 130) {
    K.line(g, "rgba(0,0,0,.28)", 6, [x - w / 2 + (s * (H - y)) / H, y, x + w / 2 + (s * (H - y)) / H, y]);
    if ((y + seed * 90) % 260 < 140) for (const d of [-1, 1]) for (let k = 0; k < 3; k++) K.el(g, x + s * (1 - y / H) + d * (40 + k * 24), y - 20 - k * 14 + sin(t * 2 + y + k) * 4, 44, 9, c, d * (0.5 - k * 0.25));
  }
};
const panda = (g, t) => {
  K.sky(g, ["#bfe8cf", "#e9f6c9", "#fbe9a8"]);
  for (let i = 0; i < 22; i++) bambu(g, (i * 79 + 20) % W, 16, i % 2 ? "#a9d18a" : "#8fc07a", t * 0.6, i);
  for (const [x, w, s] of [[70, 46, 1], [190, 34, 4], [1400, 42, 2], [1530, 52, 6], [1290, 28, 3]]) bambu(g, x, w, "#3f8f4f", t, s);
  K.hills(g, 850, 60, "#5da84f", 3); K.hills(g, 940, 40, "#43863f", 5);
  K.meadow(g, t, 4, 150, 850, 990, ["#2f7a3c", "#6cbf52"], ["#fff6d5", "#ffb3c7"]);
  const b = sin(t * 1.6) * 4, chew = abs(sin(t * 5)) * 7;
  K.ball(g, 800, 690 + b, 250, 215, "#ffffff", "#f4f1ea", "#cfc8c4");
  for (const d of [-1, 1]) {
    K.ball(g, 800 + d * 170, 865, 112, 88, "#4a4452", "#27222e", "#17131c", d * 0.5);
    K.el(g, 800 + d * 185, 882, 52, 44, "#5d5566");
    for (const k of [-1, 0, 1]) K.disc(g, 800 + d * 185 + k * 34, 826 - (k ? 0 : 14), 15, "#5d5566");
    K.ball(g, 800 + d * 190, 215 + b, 82, 82, "#4a4452", "#27222e", "#141019");
    K.disc(g, 800 + d * 190, 215 + b, 38, "#5d5566");
  }
  K.ball(g, 800, 385 + b, 245, 215, "#ffffff", "#fbf8f2", "#d9d2cc");
  for (const d of [-1, 1]) { K.ball(g, 800 + d * 92, 378 + b, 62, 80, "#4a4452", "#27222e", "#19151f", d * 0.6); K.disc(g, 800 + d * 84, 366 + b, 33, "#fff"); K.eye(g, 800 + d * 81, 369 + b, 23, t, 0); }
  K.el(g, 800, 468 + b, 92, 68, "#ffffff");
  K.ball(g, 800, 440 + b, 36, 25, "#6a6072", "#27222e", "#19151f");
  K.el(g, 800, 500 + b + chew / 2, 26, 8 + chew, "#8c3b52");
  K.cheeks(g, 800, 468 + b, 168, 36);
  K.line(g, "#57a84f", 34, [560, 800, 1090, 500]);
  for (let k = 1; k < 5; k++) K.line(g, "#347a3a", 8, [560 + k * 106 - 10, 800 - k * 60 - 18, 560 + k * 106 + 10, 800 - k * 60 + 18]);
  for (const [x, y, r] of [[1110, 455, -0.6], [1140, 520, 0.2], [1060, 440, -1.3]]) K.el(g, x, y + sin(t * 3 + x) * 5, 62, 16, "#6cbf52", r);
  K.ball(g, 640, 735, 105, 72, "#4a4452", "#27222e", "#17131c", -0.5);
  K.ball(g, 935, 610, 100, 70, "#4a4452", "#27222e", "#17131c", -0.6);
  for (let i = 0; i < 4; i++) K.butterfly(g, 330 + i * 300, 260 + (i % 2) * 300, 1.3, ["#ff8a3d", "#8f7bff", "#ff5f8f", "#38c6d6"][i], t, i);
  K.petals(g, t, 8, 26, ["#8fd06a", "#c6e98a"], 30);
};

const leon = (g, x, y, s, t, melena) => K.at(g, x, y, s, () => {
  const b = sin(t * 1.5 + x) * 3, tail = sin(t * 2 + x) * 30;
  K.curve(g, "#d9973f", 22, 130, 70, 290, 80 + tail, 270, -40 + tail); K.ball(g, 270, -48 + tail, 30, 36, "#a5642c", "#7d431f", "#5c2f16");
  K.ball(g, 40, 70, 160, 105, "#ffd489", "#e9ac4f", "#b97a2e");
  for (const d of [-90, 0]) { K.rr(g, d - 34, 80, 60, 130, 30, "#e9ac4f"); K.el(g, d - 2, 206, 40, 22, "#f6c977"); for (const k of [-12, 8]) K.line(g, "#b97a2e", 4, [d + k, 200, d + k, 220]); }
  if (melena) for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU + ring * 0.14, r = 138 - ring * 30;
    K.el(g, -60 + cos(a) * r, -50 + b + sin(a) * r, 56 - ring * 8, 27, ring ? "#b5662b" : "#8d471f", a + sin(t * 2 + i) * 0.05);
  }
  for (const d of [-1, 1]) { K.disc(g, -60 + d * 92, -138 + b, 38, "#e9ac4f"); K.disc(g, -60 + d * 92, -138 + b, 20, "#b06a45"); }
  K.ball(g, -60, -48 + b, 112, 108, "#ffe0a0", "#efb55a", "#c98a38");
  for (const d of [-1, 1]) { K.eye(g, -60 + d * 46, -72 + b, 15, t, x); K.line(g, "#8d471f", 8, [-60 + d * 26, -103 + b, -60 + d * 66, -97 + b]); }
  K.el(g, -86, -2 + b, 38, 30, "#fff0d0"); K.el(g, -34, -2 + b, 38, 30, "#fff0d0");
  K.poly(g, "#7a3b35", [-84, -34 + b, -36, -34 + b, -60, -6 + b]);
  K.smile(g, -78, 12 + b, 18); K.smile(g, -42, 12 + b, 18);
  for (const d of [-1, 1]) for (const k of [-6, 8]) K.line(g, "#8d5a2a", 2.5, [-60 + d * 50, b + k, -60 + d * 118, b + k * 2.4]);
});
const acacia = (g, x, y, s, t, c = "#3d5a35") => {
  K.line(g, "#4a2f26", 24 * s, [x, y, x + 10 * s, y - 120 * s, x - 70 * s, y - 210 * s]); K.line(g, "#4a2f26", 18 * s, [x + 10 * s, y - 120 * s, x + 90 * s, y - 215 * s]);
  const w = sin(t + x) * 4;
  for (const [a, b, rx] of [[-90, -225, 150], [100, -232, 140], [0, -262, 190], [30, -205, 110]]) { K.el(g, x + a * s + w, y + b * s, rx * s, 40 * s, c); K.el(g, x + a * s + w - 10, y + b * s - 14 * s, rx * 0.8 * s, 24 * s, "#5d7c3f"); }
};
const leones = (g, t) => {
  K.sky(g, ["#46308a", "#c1507f", "#ff9b54", "#ffd98a"], 0, 660);
  K.glow(g, 800, 560, 520, "#fff0a8", 0.8); K.disc(g, 800, 590, 170, "#ffdc6e");
  K.clouds(g, t, 3, 7, 60, 220, "#ffb6a0", "#d87b9a", 7);
  K.flock(g, t, 4, 14, 120, 220, "#3b2250");
  K.peaks(g, 660, [[240, 400, 330], [1390, 430, 300]], "#8a4a78", "#713b6c", "#ffd2c4");
  K.hills(g, 660, 40, "#b9763a", 7);
  acacia(g, 190, 720, 1.15, t); acacia(g, 1440, 690, 0.9, t); acacia(g, 1060, 650, 0.4, t);
  K.hills(g, 780, 50, "#d99a45", 9); K.hills(g, 900, 40, "#c4843a", 11);
  K.meadow(g, t, 12, 260, 700, 1000, ["#e9b85a", "#a9692f", "#f4cd72"]);
  K.ball(g, 700, 905, 520, 110, "#a98a86", "#7d6366", "#4f3c48");
  leon(g, 560, 660, 1.25, t, true);
  leon(g, 1010, 735, 0.9, t, false);
  leon(g, 1260, 820, 0.48, t, false);
  K.meadow(g, t, 14, 90, 940, 1020, ["#8d5a28", "#e9b85a"]);
  K.fall(g, t, 15, 40, -16, 30, (x, y, i) => K.glow(g, x, y, 12, "#ffe8a0", 0.5 + 0.4 * sin(t * 2 + i)), 0, 560, W, 440);
};

const zorro = (g, t) => {
  K.sky(g, ["#7fc3d8", "#ffe2b0", "#ffb877"]);
  K.glow(g, 1180, 220, 420, "#fff6c8", 0.9);
  K.hills(g, 560, 120, "#d9844a", 21); K.hills(g, 680, 90, "#b9562f", 22);
  K.scatter(23, 34, 0, 500, W, 200, (x, y, R, i) => K.pine(g, x, y, 90 + R() * 90, ["#8a3f2c", "#a9542f", "#5f6a3a"][i % 3], t));
  K.hills(g, 800, 50, "#a9672f", 24);
  K.tree(g, 150, 900, 1.9, ["#ffd25a", "#ff9a3a", "#d9482b"], t, 3); K.tree(g, 1470, 880, 2.1, ["#ffb03a", "#e8602c", "#a92f2f"], t, 8);
  K.hills(g, 910, 40, "#7d4a26", 25);
  K.scatter(26, 420, 0, 790, W, 210, (x, y, R, i) => K.el(g, x, y, 9 + R() * 9, 5 + R() * 4, ["#e8602c", "#ffb03a", "#a92f2f", "#d98a2c", "#8a5a2a"][i % 5], R() * 3));
  const b = sin(t * 1.8) * 4, sw = sin(t * 2) * 0.09;
  K.at(g, 920, 790, 1, () => {
    K.sp(g, "M0 40C80 80 260 90 330-30C360-100 330-190 270-220C290-130 230-80 160-80C90-85 40-40 0 40Z", "#e8702a");
    K.sp(g, "M270-220C330-190 362-105 330-30C320-60 290-75 255-78C292-110 300-160 270-220Z", "#fff3e0");
  }, sw);
  K.ball(g, 830, 750, 160, 180, "#ffa754", "#ee7a2c", "#b94f1c");
  K.sp(g, "M745 640C700 720 720 860 800 910C880 870 920 730 880 640C840 690 790 690 745 640Z", "#fff3e0");
  for (const x of [760, 880]) { K.rr(g, x - 30, 780, 60, 140, 28, "#4a2420"); K.el(g, x, 918, 42, 20, "#3a1b19"); }
  K.at(g, 815, 500 + b, 1, () => {
    for (const d of [-1, 1]) K.at(g, d * 105, -90, 1, () => { K.poly(g, "#ee7a2c", [-58, 30, 0, -135 - (t ? max(0, sin(t * 3 + d)) * 8 : 0), 58, 30]); K.poly(g, "#4a2420", [-26, -60, 0, -130, 26, -60]); K.poly(g, "#ffd9b8", [-28, 20, 0, -70, 28, 20]); }, d * 0.25);
    K.sp(g, "M-190 0C-170-110-80-140 0-140C80-140 170-110 190 0C150 30 110 100 0 135C-110 100-150 30-190 0Z", "#f28230");
    K.sp(g, "M-190 0C-120 0-70 10-35 45C-12 25 12 25 35 45C70 10 120 0 190 0C150 30 110 100 0 135C-110 100-150 30-190 0Z", "#fff6ea");
    for (const d of [-1, 1]) { K.eye(g, d * 72, -30, 23, t, 1); K.curve(g, "#8a3416", 8, d * 45, -68, d * 75, -85, d * 105, -66); }
    K.ball(g, 0, 62, 34, 24, "#7a5a55", "#3a2023", "#200f12");
    K.smile(g, -18, 94, 18); K.smile(g, 18, 94, 18);
    K.cheeks(g, 0, 30, 125, 28);
  });
  for (const [x, y, s] of [[300, 940, 1.2], [380, 965, 0.7], [1260, 935, 1], [560, 975, 0.6]]) K.mushroom(g, x, y, s);
  K.fall(g, t, 30, 55, 55, 70, (x, y, i, R) => K.at(g, x, y, 0.6 + R() * 0.7, () => { K.sp(g, "M0-22C16-16 20 4 0 22C-20 4-16-16 0-22Z", ["#e8602c", "#ffb03a", "#c73a2a", "#ffd25a"][i % 4]); K.line(g, "#7d3a1e", 2.5, [0, -16, 0, 28]); }, t * (i % 2 ? 1 : -1) + i, cos(t * 1.7 + i)));
};

const buho = (g, t) => {
  K.layer(g, "buho", (c) => {
    K.sky(c, ["#0c1040", "#2b2a6e", "#5a4a92"]);
    K.stars(c, 0, 31, 260, 0, 0, W, 800);
    K.glow(c, 800, 330, 560, "#c9c2ff", 0.55);
    K.disc(c, 800, 330, 270, "#fdf4cf");
    for (const [x, y, r] of [[690, 250, 46], [900, 400, 62], [880, 220, 28], [720, 440, 24], [960, 300, 18]]) K.disc(c, x, y, r, "#eadfae");
    K.hills(c, 850, 130, "#231d55", 32);
    K.scatter(33, 46, 0, 830, W, 120, (x, y, R) => K.pine(c, x, y, 110 + R() * 150, "#161243"));
    K.hills(c, 960, 40, "#100c30", 34);
  });
  K.stars(g, t, 35, 40, 0, 0, W, 300);
  K.clouds(g, t, 36, 4, 120, 260, "rgba(160,150,230,.35)", undefined, 9);
  K.line(g, "#4a2e22", 62, [-30, 800, 420, 760, 900, 800, 1630, 720]); K.line(g, "#6d4530", 16, [-30, 782, 420, 742, 900, 782, 1630, 702]);
  K.line(g, "#4a2e22", 28, [1200, 765, 1330, 640, 1420, 610]); K.line(g, "#4a2e22", 24, [330, 770, 230, 900]);
  K.scatter(37, 70, 0, 0, 1, 1, (x, y, R, i) => { const px = i % 2 ? 1320 + R() * 280 : R() * 300, py = i % 2 ? 560 + R() * 190 : 720 + R() * 200; K.el(g, px, py + sin(t * 1.5 + i) * 4, 34, 15, ["#2f7a62", "#3f9a74", "#246050"][i % 3], R() * 3); });
  const owl = (x, y, s, body, belly, ph) => K.at(g, x, y, s, () => {
    const b = sin(t * 1.3 + ph) * 4, turn = sin(t * 0.7 + ph) * 14;
    for (const d of [-1, 1]) K.ball(g, d * 145, 40, 70, 160, body[0], body[1], body[2], d * -0.22 + d * max(0, sin(t * 2.2 + ph)) * 0.08);
    K.ball(g, 0, 20, 170, 215, body[0], body[1], body[2]);
    K.ball(g, 0, 85, 112, 135, "#fff6e4", belly, "#d9b98a");
    for (let r = 0; r < 4; r++) for (let k = -2 + (r % 2); k <= 2; k++) K.curve(g, body[1], 6, k * 42 - 16, 35 + r * 42, k * 42, 58 + r * 42, k * 42 + 16, 35 + r * 42);
    for (const d of [-1, 1]) K.poly(g, body[2], [d * 60, -175 + b, d * 165, -250 + b, d * 150, -110 + b]);
    K.ball(g, 0, -100 + b, 168, 125, body[0], body[1], body[2]);
    for (const d of [-1, 1]) { K.disc(g, d * 70 + turn * 0.4, -95 + b, 72, "#fff0d2"); K.disc(g, d * 70 + turn * 0.5, -95 + b, 50, "#ffb938"); K.eye(g, d * 70 + turn, -95 + b, 34, t, ph); }
    K.poly(g, "#f08a2c", [-24 + turn * 0.6, -55 + b, 24 + turn * 0.6, -55 + b, turn * 0.8, -5 + b]);
    for (const d of [-1, 1]) for (const k of [-1, 0, 1]) K.el(g, d * 62 + k * 24, 232, 11, 24, "#f0a93c", k * 0.25);
  });
  owl(720, 550, 1.05, ["#c99a6b", "#8a5a3c", "#5a3626"], "#f4d9ae", 0);
  owl(1100, 665, 0.5, ["#cfc8e6", "#8d84b5", "#5b5388"], "#efe9ff", 2);
  for (let i = 0; i < 34; i++) { const x = (i * 211) % W + sin(t * 0.7 + i) * 40, y = 520 + ((i * 97) % 450) + cos(t * 0.9 + i) * 30; K.glow(g, x, y, 30, "#fff27a", 0.5 + 0.5 * sin(t * 2.4 + i * 1.7)); K.disc(g, x, y, 3.5, "#fffbd0"); }
};

const elefante = (g, x, y, s, t, dir, skin) => K.at(g, x, y, s, () => {
  const b = sin(t * 1.4 + x) * 4, ear = sin(t * 2.2 + x) * 0.12, trunk = sin(t * 1.3 + x) * 30;
  K.curve(g, skin[2], 14, -200, -30, -270, 20, -255, 110 + sin(t * 2) * 12);
  for (const [d, c] of [[-150, skin[2]], [20, skin[2]], [-90, skin[1]], [90, skin[1]]]) { K.rr(g, d - 42, 30, 84, 190, 34, c); for (const k of [-24, 0, 24]) K.el(g, d + k, 214, 11, 9, "#efe4e0"); }
  K.ball(g, -40, -20 + b * 0.4, 220, 165, skin[0], skin[1], skin[2]);
  K.ball(g, 170, -100 + b, 125, 122, skin[0], skin[1], skin[2]);
  K.curve(g, skin[1], 76, 255, -75 + b, 330, 30, 300, 110 + b);
  K.curve(g, skin[1], 52, 301, 108 + b, 290, 165, 345 + trunk, 150 - abs(trunk));
  for (let k = 0; k < 5; k++) K.line(g, skin[2], 4, [268 + k * 7, -20 + k * 26, 322 + k * 2, -28 + k * 26]);
  K.curve(g, "#fff5e0", 22, 235, -30 + b, 290, 45, 355, 15);
  K.at(g, 95, -105 + b, 1, () => { K.ball(g, -12, 20, 88, 122, skin[0], skin[1], skin[2]); K.el(g, -6, 26, 55, 84, "#d99aa4"); }, -0.15 + ear);
  K.eye(g, 215, -125 + b, 13, t, x); K.curve(g, skin[2], 6, 196, -148 + b, 216, -160 + b, 240, -146 + b);
}, 0, dir);
const elefantes = (g, t) => {
  K.sky(g, ["#2d2a72", "#8a4a9a", "#f26d6d", "#ffc16a"], 0, 640);
  K.stars(g, t, 41, 80, 0, 0, W, 180);
  K.glow(g, 1150, 480, 450, "#ffe39a", 0.9); K.disc(g, 1150, 500, 130, "#fff0b0");
  K.clouds(g, t, 42, 6, 90, 240, "#ff9d8d", "#b8578f", 8); K.flock(g, t, 43, 16, 140, 240, "#2d1a44");
  K.hills(g, 620, 90, "#7a3f74", 44);
  acacia(g, 130, 660, 0.8, t, "#46305c"); acacia(g, 1500, 650, 0.7, t, "#46305c");
  K.hills(g, 680, 30, "#a9566a", 45);
  K.water(g, t, 760, H, ["#d9707c", "#5a3a80", "#2b2560"], ["#ffc16a", "#ffe9b0", "#b98ad0"], 46, 210);
  K.alpha(g, 0.55, () => K.el(g, 1150, 830, 80 + sin(t) * 8, 22, "#ffe39a"));
  elefante(g, 420, 570, 1.12, t, 1, ["#c9b6d8", "#8b7aa6", "#635384"]);
  elefante(g, 1240, 620, 0.9, t, -1, ["#bfaed0", "#7f6f9b", "#594b78"]);
  elefante(g, 830, 700, 0.52, t, 1, ["#dccbe6", "#a290bb", "#76669a"]);
  for (let i = 0; i < 30; i++) { const p = (t * 1.3 + i * 0.137) % 1, x = 560 + p * 130 + (i % 3) * 20, y = 610 - sin(p * PI) * 140 + p * 170; if (i < 14) K.alpha(g, 1 - p * 0.6, () => K.disc(g, x, y, 7, "#cfefff")); }
  for (let i = 0; i < 5; i++) { const p = (t * 0.4 + i / 5) % 1; g.strokeStyle = `rgba(255,230,200,${0.6 * (1 - p)})`; g.lineWidth = 5; g.beginPath(); g.ellipse(800, 880, 120 + p * 520, 20 + p * 70, 0, 0, TAU); g.stroke(); }
  K.scatter(47, 26, 0, 980, W, 40, (x, y) => { for (let k = 0; k < 4; k++) K.curve(g, "#1d1740", 7, x + k * 12, H, x + k * 14, y - 40, x + k * 24 - 30 + sin(t * 1.5 + x) * 8, y - 90 - (k % 2) * 30); });
};

const rana = (g, x, y, s, t, ph, skin) => K.at(g, x, y, s, () => {
  const hop = t ? max(0, sin(t * 1.7 + ph) - 0.6) * 160 : 0, puff = abs(sin(t * 4 + ph)) * 10;
  K.el(g, 0, 85, 130 - hop * 0.3, 16, "rgba(0,40,40,.3)");
  g.translate(0, -hop);
  for (const d of [-1, 1]) { K.ball(g, d * 105, 35, 62, 42, skin[0], skin[1], skin[2], d * -0.6); for (const k of [-1, 0, 1]) K.el(g, d * 135 + k * 24, 78, 13, 9, skin[1]); }
  K.ball(g, 0, 10, 112, 88, skin[0], skin[1], skin[2]);
  K.el(g, 0, 36 + puff * 0.3, 70 + puff, 46 + puff, "#fff0b8");
  for (const d of [-1, 1]) { K.ball(g, d * 58, -65, 44, 46, skin[0], skin[1], skin[2]); K.disc(g, d * 58, -70, 29, "#fff"); K.eye(g, d * 56, -68, 19, t, ph); K.el(g, d * 33, 60, 20, 30, skin[1], d * 0.4); }
  K.smile(g, 0, -22, 52, "#20462c", 6); K.cheeks(g, 0, -8, 72, 17);
});
const hoja = (g, x, y, r, t) => {
  const b = sin(t * 1.3 + x) * 5;
  g.fillStyle = "#2f8f5b"; g.beginPath(); g.moveTo(x, y + b); g.ellipse(x, y + b, r, r * 0.34, 0, -0.5, TAU - 0.95); g.fill();
  K.el(g, x - r * 0.06, y + b - 5, r * 0.86, r * 0.27, "#48b06c");
  for (let k = 0; k < 7; k++) K.line(g, "#2f8f5b", 4, [x, y + b - 4, x + cos(k * 0.9 + 0.4) * r * 0.75, y + b - 4 + sin(k * 0.9 + 0.4) * r * 0.24]);
};
const loto = (g, x, y, s, t, c = "#ff8fb8") => K.at(g, x, y + sin(t * 1.3 + x) * 5, s, () => {
  for (const [n, len, col] of [[9, 72, c], [7, 54, "#ffbdd6"], [5, 36, "#ffe1ee"]]) for (let k = 0; k < n; k++) { const a = -PI + (k / (n - 1)) * PI; K.el(g, cos(a) * len * 0.55, sin(a) * len * 0.5 - (72 - len) * 0.3, len * 0.55, len * 0.22, col, a); }
  K.disc(g, 0, -18, 15, "#ffd84a");
});
const ranas = (g, t) => {
  K.sky(g, ["#a9e6e0", "#e8f7c8"], 0, 340);
  K.hills(g, 300, 90, "#5fae6a", 51); K.scatter(52, 40, 0, 250, W, 70, (x, y, R) => K.tree(g, x, y + 40, 0.45 + R() * 0.25, ["#8fd06a", "#4ea65a", "#2f7a4a"], t, floor(x)));
  K.water(g, t, 340, H, ["#7fd3c4", "#2e9aa0", "#155a78"], ["#d8fff2", "#7fe0d0", "#bff0ff"], 53, 240);
  for (const [x, y, r] of [[180, 470, 110], [520, 420, 80], [1100, 440, 120], [1420, 540, 140], [340, 660, 200], [830, 830, 260], [1270, 790, 210], [110, 900, 140], [760, 520, 90]]) hoja(g, x, y, r, t);
  loto(g, 520, 400, 0.8, t); loto(g, 1420, 520, 1.3, t, "#c98bff"); loto(g, 130, 860, 1.5, t); loto(g, 760, 500, 0.9, t, "#ffd45c"); loto(g, 1100, 420, 0.9, t);
  rana(g, 340, 585, 1, t, 2, ["#c6f27a", "#6fbf3a", "#3d8a2c"]);
  rana(g, 830, 720, 1.5, t, 0, ["#a8f08a", "#45b558", "#24803f"]);
  rana(g, 1270, 715, 1.05, t, 4, ["#b8f0d0", "#3cb8a0", "#1f7a72"]);
  for (let i = 0; i < 3; i++) { const x = 500 + i * 380 + sin(t * 1.6 + i * 2) * 110, y = 230 + i * 30 + cos(t * 2.3 + i) * 60, f = 0.5 + abs(sin(t * 25 + i)) * 0.5; K.line(g, ["#3a6bd9", "#d94a8a", "#e07a1f"][i], 13, [x - 46, y, x + 30, y]); for (const d of [-1, 1]) for (const k of [0, 1]) K.el(g, x + 8 - k * 24, y + d * 24 * f, 14, 36 * f, "rgba(235,250,255,.75)", d * (0.5 + k * 0.2)); K.disc(g, x + 40, y, 14, "#2a3450"); }
  K.fall(g, t, 55, 16, -24, 20, (x, y, i, R) => K.bubble(g, x, y, 4 + R() * 8), 0, 600, W, 400);
  for (let i = 0; i < 4; i++) { const p = (t * 0.35 + i / 4) % 1; g.strokeStyle = `rgba(235,255,250,${0.7 * (1 - p)})`; g.lineWidth = 4; g.beginPath(); g.ellipse([620, 1060, 220, 1480][i], [620, 640, 780, 900][i], 20 + p * 130, 6 + p * 36, 0, 0, TAU); g.stroke(); }
  K.butterfly(g, 1300, 200, 1.2, "#ff9a3d", t, 2);
};

const gato = (g, x, y, s, t, ph, c, dark, rayas, flip = 1) => K.at(g, x, y, s, () => {
  const b = sin(t * 1.5 + ph) * 3;
  K.curve(g, c, 34, 60, 80, 190 + sin(t * 1.8 + ph) * 45, 60, 130 + sin(t * 1.8 + ph) * 60, -60);
  K.ball(g, 0, 30, 88, 115, c, c, dark);
  K.el(g, -5, 55, 48, 75, "#fff4e4");
  for (const d of [-32, 28]) { K.rr(g, d - 20, 60, 40, 90, 20, c); K.el(g, d, 146, 26, 14, "#fff4e4"); }
  g.translate(0, b);
  for (const d of [-1, 1]) { K.poly(g, c, [d * 30, -150, d * 92, -200, d * 88, -100]); K.poly(g, "#ff9db0", [d * 48, -143, d * 80, -175, d * 77, -117]); }
  K.ball(g, 0, -95, 100, 82, c, c, dark);
  if (rayas) for (const k of [-28, 0, 28]) K.line(g, dark, 11, [k, -172, k * 0.7, -142]);
  for (const d of [-1, 1]) { K.disc(g, d * 40, -100, 24, "#c9f25a"); K.eye(g, d * 40, -100, 17, t, ph); K.el(g, d * 15, -58, 23, 19, "#fff4e4"); for (const k of [-6, 8]) K.line(g, "rgba(255,255,255,.85)", 2.5, [d * 38, -60 + k * 0.5, d * 115, -64 + k * 2]); }
  K.poly(g, "#ff6f8f", [-11, -76, 11, -76, 0, -63]);
}, 0, flip);
const gatos = (g, t) => {
  K.layer(g, "gatos", (c) => {
    K.sky(c, ["#141a4e", "#3c3f8c", "#a06aa8", "#f2a48c"]);
    K.stars(c, 0, 61, 200, 0, 0, W, 450);
    K.disc(c, 1250, 200, 105, "#fff3cc"); K.disc(c, 1212, 175, 90, "#2f3478");
    for (const [y, base, seed] of [[640, "#4b3f7c", 62], [740, "#38305f", 63]]) K.scatter(seed, 17, 0, 0, 1, 1, (a, b, R, i) => { const x = i * 100 - 30, h = 90 + R() * 210; K.box(c, x, y - h, 92, h + 500, base); if (i % 3 === 0) K.poly(c, base, [x, y - h, x + 46, y - h - 70, x + 92, y - h]); K.windows(c, x + 14, y - h + 20, 3, 5, 14, 20, 12, 18, 0, seed * 100 + i, "#ffd98a", "rgba(20,18,50,.6)"); });
  });
  K.stars(g, t, 64, 30, 0, 0, W, 250); K.clouds(g, t, 65, 4, 90, 200, "rgba(190,160,220,.4)", undefined, 8);
  const roof = (x, y, w, h, teja, muro) => {
    K.box(g, x + 30, y + h, w - 60, H, muro);
    K.windows(g, x + 90, y + h + 55, floor((w - 130) / 150), 2, 70, 90, 80, 50, t, x + 3);
    K.poly(g, teja, [x, y + h, x + 60, y, x + w - 60, y, x + w, y + h]);
    for (let r = 0; r < h / 28; r++) for (let k = 0; k < (w - 110) / 40; k++) K.curve(g, "rgba(60,15,30,.45)", 5, x + 55 - r * 6 + k * 40, y + 10 + r * 28, x + 75 - r * 6 + k * 40, y + 30 + r * 28, x + 95 - r * 6 + k * 40, y + 10 + r * 28);
    K.line(g, "#5a2438", 16, [x + 55, y, x + w - 55, y]);
  };
  const chimney = (x, y) => { K.box(g, x, y - 100, 74, 110, "#9a4a4a"); K.box(g, x - 10, y - 116, 94, 20, "#6e3040"); K.smoke(g, t, x + 37, y - 130, "#cfc6e8", 14, 190, 90); };
  chimney(160, 640); chimney(1360, 700);
  roof(-60, 640, 640, 170, "#c25a52", "#5a4a86"); roof(1010, 700, 660, 150, "#a8527a", "#4a4478"); roof(420, 780, 700, 130, "#d9704e", "#6a4f8a");
  K.curve(g, "#2a2450", 3, 0, 420, 800, 560, W, 400);
  for (let i = 1; i < 16; i++) { const p = i / 16, x = W * p, y = 420 * (1 - p) * (1 - p) + 1120 * p * (1 - p) + 400 * p * p; const col = ["#ffd45c", "#ff7a9a", "#6fe0d0", "#b79bff"][i % 4]; K.glow(g, x, y + 16, 42, col, 0.55 + 0.45 * sin(t * 3 + i)); K.disc(g, x, y + 16, 11, col); }
  gato(g, 330, 505, 1, t, 0, "#f39a3d", "#c25e1c", true);
  gato(g, 780, 630, 1.05, t, 2, "#3d3650", "#1c1830", false);
  gato(g, 1190, 575, 0.9, t, 4, "#f4efe6", "#bdb2c4", false, -1);
  gato(g, 1475, 605, 0.6, t, 1, "#9aa0b8", "#5d6280", true, -1);
  for (let i = 0; i < 9; i++) { const p = (t * 0.2 + i / 9) % 1; K.alpha(g, t ? 1 - p : 0.9, () => { const x = 640 + i * 55 + sin(p * 8 + i) * 25, y = 420 - p * 220 - (i % 3) * 40; K.el(g, x, y, 13, 10, "#fff0c4", -0.4); K.line(g, "#fff0c4", 4, [x + 11, y - 3, x + 11, y - 44, x + 26, y - 34]); }); }
};

const jirafa = (g, x, y, s, t, ph, flip = 1) => K.at(g, x, y, s, () => {
  const n = sin(t * 0.9 + ph) * 22, chew = sin(t * 5 + ph) * 5;
  for (const [d, c] of [[-105, "#c98a2f"], [50, "#c98a2f"], [-60, "#f3b845"], [95, "#f3b845"]]) { K.line(g, c, 34, [d, 130, d, 330]); K.box(g, d - 18, 320, 36, 30, "#5a3320"); }
  K.curve(g, "#f3b845", 12, -140, 80, -210, 120, -195 + sin(t * 2) * 15, 220); K.el(g, -195 + sin(t * 2) * 15, 235, 16, 30, "#5a3320");
  K.ball(g, -10, 100, 160, 105, "#ffdc7a", "#f3b845", "#c98a2f");
  K.sp(g, "M50 60L175-330L245-305L140 130Z", "#f5bd4a");
  K.line(g, "#a9601f", 16, [58, 40, 176 + n * 0.3, -330]);
  for (const [a, b, r] of [[-90, 80, 36], [-25, 135, 30], [20, 70, 40], [80, 130, 28], [110, 50, 28], [135, -40, 26], [150, -110, 22], [185, -170, 24], [185, -255, 20], [-70, 150, 22]]) K.el(g, a, b, r, r * 0.8, "#b96a28", a);
  g.translate(n, 0);
  for (const d of [-20, 35]) { K.line(g, "#c98a2f", 12, [210 + d, -385, 208 + d, -440]); K.disc(g, 208 + d, -446, 15, "#5a3320"); }
  for (const [d, r] of [[150, -0.6], [280, 0.6]]) { K.el(g, d, -385, 46, 20, "#f3b845", r); K.el(g, d, -385, 28, 10, "#e88a8a", r); }
  K.ball(g, 215, -350, 72, 62, "#ffdc7a", "#f3b845", "#c98a2f");
  K.ball(g, 262, -318 + chew * 0.3, 62, 44, "#fff0c4", "#f7d98f", "#d9ae5a", 0.25);
  K.disc(g, 282, -330, 6, "#5a3320"); K.disc(g, 302, -318, 6, "#5a3320");
  K.curve(g, "#5a3320", 5, 240, -295 + chew, 272, -282 + chew, 300, -296 + chew);
  K.eye(g, 224, -368, 14, t, ph);
  for (const k of [-1, 0, 1]) K.line(g, "#2a1a2e", 3, [224 + k * 9, -382, 224 + k * 14, -394]);
}, 0, flip);
const jirafas = (g, t) => {
  K.sky(g, ["#3f9ae0", "#9fdcf0", "#fdf1c4"], 0, 700);
  K.glow(g, 170, 150, 300, "#fff4a8"); K.disc(g, 170, 150, 82, "#ffe566");
  K.clouds(g, t, 71, 8, 70, 320, "#ffffff", "#d4ecf7", 14); K.flock(g, t, 72, 10, 130, 230, "#2f4a70");
  K.peaks(g, 700, [[560, 390, 360], [1180, 450, 320]], "#8f9fd0", "#7a89bf", "#ffffff");
  K.hills(g, 690, 60, "#9fc46a", 73);
  acacia(g, 1420, 800, 1.6, t); acacia(g, 90, 760, 1.2, t); acacia(g, 830, 700, 0.55, t);
  K.hills(g, 800, 40, "#c9b85a", 74);
  jirafa(g, 560, 590, 1.05, t, 0);
  jirafa(g, 1080, 650, 0.82, t, 2.4, -1);
  jirafa(g, 840, 735, 0.5, t, 1);
  K.hills(g, 950, 40, "#a9a042", 75);
  K.meadow(g, t, 76, 300, 800, 1000, ["#8a9a3a", "#d9cc6a", "#6f8a35"], ["#ff8a5c", "#fff3f8", "#b98aff"]);
  for (let i = 0; i < 6; i++) K.butterfly(g, 160 + i * 270, 760 + (i % 3) * 60, 0.9, ["#ff5d6c", "#8f7bff", "#ff9a3d"][i % 3], t, i);
  K.pebbles(g, 77, 40, 0, 960, W, 40, ["#8a7a6a", "#b8a890"]);
};

export default { panda, leones, zorro, buho, elefantes, ranas, gatos, jirafas };
