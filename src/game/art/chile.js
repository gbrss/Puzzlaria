import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

/** Persona sencilla; y es la altura de los pies. arms: ángulos de los brazos. */
export const persona = (g, t, x, y, s, { skin = "#f0c4a0", hair = "#4a2c22", shirt = "#e5484d", pants = "#3a4a7a", hat, arms = [0.5, -0.5], sit = false, ph = 0, flip = 1, scarf } = {}) =>
  K.at(g, x, y, s, () => {
    const b = sin(t * 2.2 + ph) * 2;
    if (sit) { K.line(g, pants, 20, [-8, -34, 26, -30, 30, -4]); K.line(g, pants, 20, [6, -34, 42, -28, 46, -4]); K.el(g, 36, -1, 14, 7, "#3a2a2a"); K.el(g, 52, -1, 14, 7, "#3a2a2a"); }
    else for (const d of [-1, 1]) { K.line(g, pants, 19, [d * 11, -58, d * 12, -8]); K.el(g, d * 15, -3, 14, 7, "#3a2a2a"); }
    K.rr(g, -25, -112 + b, 50, sit ? 82 : 62, 20, shirt); K.rr(g, 4, -108 + b, 18, sit ? 74 : 54, 10, "rgba(0,0,0,.1)");
    for (const [i, d] of [[0, -1], [1, 1]]) { const a = arms[i], ex = d * 22 + d * cos(a) * 26, ey = -96 + b + sin(a) * 26; K.line(g, shirt, 15, [d * 19, -98 + b, ex, ey]); K.disc(g, ex + d * cos(a) * 9, ey + sin(a) * 9, 9, skin); }
    if (scarf) { K.rr(g, -20, -118 + b, 40, 14, 7, scarf); K.line(g, scarf, 11, [12, -110 + b, 18 + sin(t * 3) * 4, -84 + b]); }
    K.disc(g, 0, -140 + b, 29, hair); K.disc(g, 0, -134 + b, 26, skin);
    g.fillStyle = hair; g.beginPath(); g.ellipse(0, -146 + b, 28, 19, 0, PI, TAU); g.fill();
    for (const d of [-1, 1]) K.eye(g, d * 9, -134 + b, 4.4, t, ph); K.smile(g, 0, -124 + b, 7, "#5a2a2a", 3); K.cheeks(g, 0, -126 + b, 17, 6);
    if (hat) { K.rr(g, -30, -160 + b, 60, 13, 6, hat); g.fillStyle = hat; g.beginPath(); g.ellipse(0, -156 + b, 25, 24, 0, PI, TAU); g.fill(); K.disc(g, 0, -181 + b, 8, "#fff6ea"); }
  }, 0, flip);

const guanaco = (g, t, x, y, s, ph = 0, flip = 1, pace = 0) => K.at(g, x, y, s, () => {
  const c = "#d08a4e", d = "#b06c38", w = "#fff2dc", a = sin(t * 4 + ph) * pace, nod = sin(t * 1.3 + ph) * 5;
  K.el(g, 0, 4, 120, 13, "rgba(80,40,20,.22)");
  for (const [px, k, col] of [[-62, 1, d], [58, -1, d], [-44, -1, c], [74, 1, c]]) { K.line(g, col, 19, [px, -92, px + a * k * 16, -48]); K.line(g, w, 14, [px + a * k * 16, -48, px + a * k * 26, -4]); K.rr(g, px + a * k * 26 - 9, -8, 18, 11, 4, "#4a3028"); }
  K.ball(g, 0, -118, 104, 52, "#e8ac70", c, d); K.el(g, 6, -88, 74, 23, w); K.curve(g, d, 17, -98, -132, -124, -120, -118, -92);
  g.fillStyle = K.lg(g, 60, 0, 130, 0, d, c); g.beginPath(); g.moveTo(50, -144); g.quadraticCurveTo(92, -170, 92 + nod, -254); g.lineTo(128 + nod, -254); g.quadraticCurveTo(138, -150, 98, -92); g.fill();
  g.fillStyle = w; g.beginPath(); g.moveTo(126 + nod, -246); g.quadraticCurveTo(136, -160, 102, -98); g.quadraticCurveTo(116, -170, 112 + nod, -246); g.fill();
  for (const [ex, r] of [[92, -0.25], [116, 0.2]]) K.at(g, ex + nod, -286, 1, () => { K.el(g, 0, -16, 9, 25, d); K.el(g, 0, -14, 4.5, 17, "#f0c0a0"); }, r + sin(t * 5 + ph) * 0.05);
  K.ball(g, 112 + nod, -266, 37, 31, "#a88a78", "#7a6054", "#64493e"); K.el(g, 142 + nod, -254, 27, 18, "#a08474"); K.el(g, 160 + nod, -258, 8, 6, "#3a2824"); K.curve(g, "#4a322c", 3, 138 + nod, -246, 150 + nod, -240, 160 + nod, -247);
  K.eye(g, 120 + nod, -272, 8, t, ph); K.curve(g, "#3a2824", 3, 110 + nod, -282, 120 + nod, -287, 130 + nod, -280);
}, 0, flip);

const fogata = (g, t, x, y, s) => {
  K.glow(g, x, y - 30 * s, 210 * s, "#ff9a3a", 0.6 + 0.08 * sin(t * 9));
  for (const [c, k] of [["#ff5a2a", 1], ["#ff9a2a", 0.7], ["#ffe06a", 0.4]]) for (let i = -1; i <= 1; i++) { const px = x + i * 17 * s * k, h = 96 * s * k * (1 - abs(i) * 0.3) * (0.86 + 0.18 * sin(t * 8 + i * 2 + k * 5)), a = 20 * s * k; K.sp(g, `M${px - a} ${y}Q${px - a * 1.3} ${y - h * 0.5} ${px + sin(t * 6 + i) * a * 0.5} ${y - h}Q${px + a * 1.3} ${y - h * 0.5} ${px + a} ${y}Z`, c); }
  for (const d of [-1, 1]) K.line(g, "#6a3a22", 14 * s, [x - d * 40 * s, y + 6 * s, x + d * 32 * s, y - 8 * s]);
  for (let i = 0; i < 12; i++) { const p = (t * 0.5 + i / 12) % 1; K.alpha(g, 1 - p, () => K.disc(g, x + sin(i * 5 + t * 2) * 30 * s, y - 40 * s - p * 170 * s, 3.4 * s, "#ffd06a")); }
};

const cordillera = (g, t) => {
  K.sky(g, ["#070a2a", "#171c58", "#4a3a86", "#a8648c", "#f0a080"], 0, 700);
  K.stars(g, t, 1707, 260, 0, 0, W, 520);
  // Aurora: cortinas de luz que ondean
  for (let k = 0; k < 3; k++) for (let x = -20; x < W; x += 12) {
    const y = 120 + k * 58 + sin(x / 210 + k * 1.9 + t * 0.5) * 62 + sin(x / 83 + t * 0.8) * 16, h = 150 + 60 * sin(x / 67 + k + t);
    K.alpha(g, 0.17 + 0.1 * sin(x / 41 + t * 1.4 + k * 2), () => K.box(g, x, y, 12, h, K.lg(g, 0, y, 0, y + h, ["#6affc4", "#7ad8ff", "#d49aff"][k], ["#6affc400", "#7ad8ff00", "#d49aff00"][k])));
  }
  K.glow(g, 1330, 160, 260, "#fff0c4", 0.6); K.disc(g, 1330, 160, 70, "#fff6d8"); for (const [a, b, r] of [[-22, -18, 13], [22, 20, 18], [18, -28, 8]]) K.disc(g, 1330 + a, 160 + b, r, "#f0dfb0");
  const p = (t * 0.16 + 0.35) % 1; if (p < 0.4) K.alpha(g, 1 - p / 0.4, () => { const x = 980 - p * 900, y = 90 + p * 380; K.line(g, "#ffffff", 4, [x, y, x + 96, y - 41]); K.sparkle(g, x, y, 13, "#fff"); });
  K.layer(g, "cordillera", (c) => {
    K.peaks(c, 700, [[70, 390, 240], [380, 330, 270], [1180, 350, 300], [1540, 360, 250]], "#5a5698", "#46427e", "#dfe2ff");
    K.peaks(c, 700, [[770, 170, 400]], "#4c4a94", "#37346e", "#f8f9ff");
    K.peaks(c, 700, [[240, 460, 250], [1390, 440, 280]], "#3e3f82", "#302f66", "#eef0ff");
    K.hills(c, 690, 40, "#1f3a62", 3, 170);
    for (let i = 0; i < 60; i++) K.pine(c, i * 28 + (i % 3) * 7 - 10, 706, 38 + (i * 37) % 34, i % 2 ? "#1c4a5c" : "#183e52");
  });
  K.water(g, t, 700, H, ["#7a5a92", "#2f3c80", "#131a48"], ["#8ff0d0", "#f4b8a0", "#b8b4ff", "#fff0c4"], 11, 260);
  K.alpha(g, 0.2, () => K.poly(g, "#e8e6ff", [640, 702, 900, 702, 800, 838, 740, 838]));
  for (let i = 0; i < 9; i++) K.alpha(g, 0.6 - i * 0.05, () => K.line(g, "#fff4d0", 6, [1330 - 44 + sin(t * 2 + i) * 12 + i * 2, 724 + i * 20, 1330 + 44 + sin(t * 2 + i) * 12 - i * 2, 724 + i * 20]));
  // Bote y muelle
  K.at(g, 1010, 790 + sin(t * 1.5) * 4, 1, () => { K.alpha(g, 0.3, () => K.el(g, 0, 26, 110, 10, "#0a0f30")); K.sp(g, "M-104-20C-80 26 80 26 108-24L92-12H-88Z", "#b8483c"); K.line(g, "#f4d8a8", 6, [-98, -14, 102, -18]); K.line(g, "#8a5a3a", 7, [-30, -18, 30, 24]); }, sin(t * 1.5) * 0.02);
  K.poly(g, "#16323c", [0, 830, 240, 786, 600, 836, 720, 900, 830, H, 0, H]); K.poly(g, "#1d4048", [0, 850, 260, 806, 580, 856, 690, 920, 760, H, 0, H]);
  K.poly(g, "#132c38", [W, 850, 1420, 846, 1220, 906, 1120, H, W, H]);
  for (const x of [640, 740, 840]) K.box(g, x, 846, 13, 60, "#4a2c22"); K.poly(g, "#8a5a3e", [560, 838, 880, 838, 880, 856, 560, 856]); for (let x = 580; x < 880; x += 32) K.box(g, x, 838, 3, 18, "#5c3826");
  // Cabaña
  K.glow(g, 330, 800, 290, "#ffb85a", 0.35);
  K.box(g, 208, 722, 250, 144, "#8a5236"); for (let k = 0; k < 7; k++) { K.box(g, 208, 722 + k * 21, 250, 4, "#6a3a26"); for (const x of [204, 462]) K.disc(g, x, 734 + k * 21, 11, "#b07a50"); }
  K.box(g, 400, 610, 34, 80, "#7a5a58"); K.box(g, 394, 602, 46, 13, "#5e4244"); K.smoke(g, t, 417, 598, "#cfcbe8", 17, 190, 80);
  K.poly(g, "#5a3040", [176, 732, 333, 612, 490, 732]); K.poly(g, "#f4f6ff", [176, 732, 333, 612, 490, 732, 462, 728, 436, 700, 404, 704, 372, 672, 333, 660, 296, 676, 262, 700, 230, 702, 204, 728]);
  K.rr(g, 304, 778, 56, 90, 8, "#4a2a20"); K.disc(g, 348, 824, 5, "#f2c65a"); K.disc(g, 333, 706, 17, "#ffe28a"); K.box(g, 331, 690, 4, 32, "#6a3a26");
  for (const x of [230, 384]) { K.glow(g, x + 25, 792, 74, "#ffd070", 0.6 + 0.12 * sin(t * 3 + x)); K.rr(g, x, 764, 52, 54, 5, "#ffe08a"); K.box(g, x + 24, 764, 4, 54, "#6a3a26"); K.box(g, x, 789, 52, 4, "#6a3a26"); K.box(g, x - 5, 816, 62, 8, "#f4f6ff"); }
  // Fogata con amigos
  fogata(g, t, 560, 934, 0.95);
  persona(g, t, 440, 950, 0.92, { shirt: "#d0503e", hat: "#38a878", sit: true, arms: [0.9, -0.1], ph: 1 });
  persona(g, t, 684, 952, 0.92, { shirt: "#4a86d8", hat: "#f2b84b", hair: "#2a1c1c", skin: "#c88e68", sit: true, arms: [0.9, -0.1], ph: 2.4, flip: -1 });
  K.line(g, "#8a5a3a", 5, [490, 864, 545, 878]); K.rr(g, 536, 868, 21, 17, 7, "#fff4e4");
  for (const [x, y, h, c] of [[60, 900, 280, "#1f5a56"], [150, 880, 200, "#246a60"], [1330, 900, 220, "#1b4e52"], [1420, 930, 300, "#1f5a56"], [1540, 960, 350, "#246a60"], [1232, 940, 150, "#246a60"], [22, 985, 240, "#17464a"]]) K.pine(g, x, y, h, c, t, true);
  // Pudú mirando desde el bosque
  K.at(g, 1172, 956, 0.95, () => { for (const x of [-30, -14, 20, 34]) K.line(g, "#6e3f28", 10, [x, -34, x, 0]); K.ball(g, 0, -52, 52, 30, "#c07a50", "#9a5a38", "#7a4228"); K.line(g, "#9a5a38", 26, [-36, -60, -50, -92]); K.disc(g, -56, -102, 23, "#a8643e"); K.el(g, -78, -96, 15, 11, "#c89070"); K.disc(g, -90, -98, 5, "#2a1a1a"); for (const d of [-1, 1]) { K.el(g, -48 + d * 17, -124, 8, 14, "#c89070", d * 0.6); K.line(g, "#e8d0a8", 4, [-52 + d * 6, -120, -52 + d * 9, -138]); } K.eye(g, -64, -106, 6, t, 1.6); K.el(g, 46, -64, 9, 6, "#fff0dc"); });
  for (let i = 0; i < 26; i++) { const x = 760 + (i * 137) % 640 + sin(t + i) * 20, y = 850 + (i * 53) % 130 + cos(t * 1.3 + i) * 14, a = 0.5 + 0.5 * sin(t * 2.4 + i * 1.7); K.glow(g, x, y, 20, "#ffe98a", 0.35 + a * 0.5); K.disc(g, x, y, 3.2, "#fff8c4"); }
};

const cactus = (g, t, x, y, s, c = "#3a8a5c") => K.at(g, x, y, s, () => {
  K.el(g, 0, 4, 66, 10, "rgba(80,40,20,.25)");
  const arm = (w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -230); g.moveTo(0, -80); g.quadraticCurveTo(-74, -80, -72, -158); g.moveTo(0, -50); g.quadraticCurveTo(80, -48, 76, -136); g.stroke(); };
  arm(48, "#256a48"); g.save(); g.translate(-3, 0); arm(38, c); g.restore();
  for (const d of [-12, 0, 12]) K.line(g, "rgba(200,240,180,.4)", 3, [d, -6, d, -232]);
  K.scatter(5, 26, -18, -230, 36, 224, (a, b) => K.line(g, "#f4f0c8", 2, [a - 4, b, a + 4, b - 3]));
  for (const [a, b] of [[0, -258], [-72, -184], [76, -162]]) K.flower(g, a, b, 12, "#ff6f9f", "#ffe891", 6, sin(t + a) * 0.1);
});
const desierto = (g, t) => {
  K.sky(g, ["#3a8ad8", "#8cd0f0", "#ffe6bc"], 0, 640);
  K.glow(g, 1330, 150, 420, "#fff0a8", 0.9);
  K.at(g, 1330, 150, 1, () => { for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); K.poly(g, i % 2 ? "#ffd45c" : "#ffb84a", [-12, -92, 0, i % 2 ? -134 : -164, 12, -92]); } }, t * 0.1);
  K.ball(g, 1330, 150, 84, 84, "#fff8c0", "#ffd95c", "#ffc048");
  K.clouds(g, t, 21, 7, 60, 200, "#ffffff", "#e4eef8", 11); K.flock(g, t, 22, 8, 170, 130, "#5a4058", 38);
  K.layer(g, "desierto", (c) => {
    K.poly(c, K.lg(c, 0, 200, 0, 600, "#a8708e", "#c88a84"), [40, 600, 420, 226, 470, 214, 520, 220, 960, 600]); K.poly(c, "#8a5474", [470, 214, 520, 220, 960, 600, 640, 600, 560, 380]);
    K.poly(c, "#fbf2f6", [420, 226, 470, 214, 520, 220, 612, 300, 560, 290, 530, 330, 492, 276, 452, 322, 408, 276, 352, 292]);
    K.poly(c, "#c88070", [760, 600, 1080, 340, 1200, 380, 1330, 320, 1640, 600]); K.poly(c, "#a8646a", [1330, 320, 1640, 600, 1420, 600, 1310, 430]);
    K.hills(c, 585, 40, "#e8a86a", 9, 260); K.hills(c, 650, 44, "#efb978", 13, 300);
    // Observatorio
    K.box(c, 1096, 508, 130, 66, "#eef2fa"); c.fillStyle = K.lg(c, 1100, 0, 1222, 0, "#ffffff", "#b8c4dc"); c.beginPath(); c.ellipse(1161, 510, 60, 58, 0, PI, TAU); c.fill(); K.poly(c, "#2a3558", [1148, 508, 1176, 456, 1192, 462, 1168, 508]); K.box(c, 1236, 536, 62, 38, "#dfe5f2"); K.box(c, 1112, 534, 20, 40, "#6a7ca8"); K.windows(c, 1246, 546, 3, 1, 10, 12, 6, 0, 0, 1, "#6a7ca8", "#6a7ca8");
  });
  K.line(g, "#8a98b8", 7, [1168, 494, 1206 + sin(t * 0.6) * 6, 434]);
  // Franjas de flores que se pierden a lo lejos
  for (const [y, c, sd] of [[664, "#e86aa0", 31], [694, "#f4d04a", 32], [722, "#b86ad8", 33], [750, "#ff8a5a", 34]]) K.scatter(sd, 250, 0, y - 20, W, 34, (x, py, R, i) => K.disc(g, x + sin(t * 1.3 + i) * 2, py + 14 * sin(x / 170 + sd), 3.4 + R() * 3.6, i % 6 ? c : "#fff4f8"));
  K.poly(g, "#e0a462", [0, 780, 300, 752, 760, 790, 1180, 758, W, 786, W, H, 0, H]);
  cactus(g, t, 150, 800, 0.95); cactus(g, t, 640, 742, 0.45, "#4a9a6c"); cactus(g, t, 1500, 790, 1.05); cactus(g, t, 930, 720, 0.34, "#5aa87c");
  guanaco(g, t, 620, 920, 1.12, 0); guanaco(g, t, 330, 905, 0.62, 1.4, 1, 0.35); guanaco(g, t, 1120, 880, 0.86, 2.2, -1);
  // Zorro culpeo asomado
  K.at(g, 1360, 940, 1, () => { K.curve(g, "#c8743c", 34, -58, -20, -120, -20, -112 + sin(t * 2) * 8, -78); K.disc(g, -112 + sin(t * 2) * 8, -82, 15, "#fff0dc"); K.ball(g, 0, -40, 66, 40, "#e8a060", "#cc7a40", "#a85c2c"); for (const x of [-34, 34]) K.line(g, "#a85c2c", 16, [x, -20, x, 6]); K.disc(g, 62, -76, 34, "#d8864a"); for (const d of [-1, 1]) { K.poly(g, "#b0622e", [62 + d * 32, -90, 62 + d * 30, -134, 62 + d * 6, -104]); K.poly(g, "#ffd8c0", [62 + d * 26, -96, 62 + d * 26, -120, 62 + d * 12, -104]); } K.el(g, 72, -62, 24, 16, "#fff2e0"); K.disc(g, 84, -68, 6, "#2a1a1e"); K.eye(g, 52, -82, 6, t, 0.8); K.eye(g, 76, -84, 6, t, 0.8); K.smile(g, 78, -60, 8, "#5a2a22", 3); });
  const colores = ["#f0508e", "#b45ad0", "#ffd84a", "#ff7a3c", "#fff4fa", "#e5384d", "#8a72ea"];
  K.scatter(36, 330, 0, 0, W, 1, (x, _, R, i) => {
    const y = 806 + (i / 330) ** 1.05 * 196, s = 0.34 + (y - 800) / 210, lean = sin(t * 1.6 + i) * 5 * s, k = floor(x / 230 + (y - 800) / 80 + R()) % 7;
    K.line(g, "#5a8a42", 3.4 * s, [x, y + 26 * s, x + lean, y]); K.el(g, x + 7 * s, y + 16 * s, 9 * s, 3.4 * s, "#6aa04c", -0.5);
    if (k === 5) { for (let j = 0; j < 5; j++) K.el(g, x + lean + cos(j * 1.25 - 2.8) * 8 * s, y - 4 * s + sin(j * 1.25 - 2.8) * 8 * s, 9 * s, 4.4 * s, "#e5384d", j * 1.25 - 2.8); K.disc(g, x + lean, y - 3 * s, 4 * s, "#ffd84a"); }
    else K.flower(g, x + lean, y, 9.5 * s, colores[k], "#8a4a22", 5, i);
  });
  for (const [x, y, s, c] of [[250, 700, 1.2, "#38d0d6"], [830, 690, 1.35, "#ff5d6d"], [1040, 820, 1.1, "#ffe14d"], [470, 800, 0.95, "#a88aff"], [1240, 720, 1, "#ff9ad0"], [80, 860, 1.15, "#ffb03a"]]) K.butterfly(g, x, y, s, c, t, x);
};

const pal = ["#e8604e", "#f4a83e", "#f8d95e", "#5cbf98", "#48a6d0", "#9678cc", "#f088ac", "#fbf4e6"];
const casaCerro = (c, x, y, w, h, R) => {
  const col = pal[floor(R() * 8)], trim = col === "#fbf4e6" ? "#e8604e" : "#fff8ee";
  K.box(c, x, y - h, w, h + 34, col); K.box(c, x + w * 0.72, y - h, w * 0.28, h + 34, "rgba(40,20,60,.13)");
  for (let k = 8; k < h + 30; k += 8) K.box(c, x, y - h + k, w, 1.2, "rgba(40,20,60,.1)"); // calamina
  if (R() < 0.6) { const r = pal[floor(R() * 7)]; K.poly(c, r, [x - 7, y - h + 2, x + w / 2, y - h - 26 - R() * 18, x + w + 7, y - h + 2]); K.poly(c, "rgba(40,20,60,.2)", [x + w / 2, y - h - 26, x + w + 7, y - h + 2, x + w / 2, y - h + 2]); }
  else { K.box(c, x - 4, y - h - 9, w + 8, 12, "#4a3c66"); if (R() < 0.5) for (let k = 0; k < 4; k++) K.disc(c, x + 8 + k * 9, y - h - 12, 6, ["#3f9a5c", "#ff6b9a"][k % 2]); }
  const n = max(1, floor((w - 14) / 30));
  for (let i = 0; i < n; i++) { const wx = x + 10 + i * ((w - 14) / n), lit = R() < 0.42; K.box(c, wx - 2, y - h + 15, 20, 27, trim); K.box(c, wx, y - h + 17, 16, 23, lit ? "#ffe58a" : "#3a4478"); K.box(c, wx + 7, y - h + 17, 2, 23, trim); }
};
const velero = (g, t, x, y, s, c, vela, ph) => K.at(g, x, y + sin(t * 1.9 + ph) * 6, s, () => {
  K.alpha(g, 0.28, () => K.el(g, 0, 50, 120, 11, "#0e2348"));
  K.sp(g, "M-118-6H120C112 30 86 48 60 50H-74C-98 44-112 22-118-6Z", c); K.sp(g, "M-114 8H116L112 22H-108Z", "#fff8ee"); for (const d of [-40, 0, 40]) K.disc(g, d, 34, 6, "#ffe9a8");
  K.box(g, -5, -164, 9, 160, "#5a3c30"); g.fillStyle = "#fff9ec"; g.beginPath(); g.moveTo(10, -156); g.quadraticCurveTo(104 + sin(t * 1.4 + ph) * 8, -80, 100, -18); g.lineTo(10, -18); g.fill(); g.fillStyle = vela; g.beginPath(); g.moveTo(-10, -138); g.quadraticCurveTo(-80, -70, -82, -18); g.lineTo(-10, -18); g.fill(); K.poly(g, c, [4, -166, 46 + sin(t * 4) * 5, -176, 4, -186]);
}, sin(t * 1.9 + ph) * 0.025);
const puerto = (g, t) => {
  K.sky(g, ["#4a62bc", "#b888c8", "#ff9e9c", "#ffd8a0"], 0, 760);
  K.glow(g, 260, 270, 340, "#fff0b8", 0.85); K.disc(g, 260, 270, 80, "#fff4c8");
  K.clouds(g, t, 41, 7, 50, 190, "#ffe4da", "#f0b4c0", 10); K.flock(g, t, 42, 9, 90, 180, "#ffffff", 50);
  K.layer(g, "puerto", (c) => {
    K.hills(c, 470, 130, "#7a6a9e", 43, 330); K.poly(c, "#5a7a68", [0, 470, 260, 400, 520, 430, 860, 330, 1180, 350, 1420, 310, W, 370, W, 760, 0, 760]);
    const R = K.rng(52);
    for (let row = 0; row < 7; row++) for (let x = -24 + (row % 2) * 34; x < W; ) { const w = 58 + R() * 62, h = 50 + R() * 44; const top = 470 + row * 44 - (x / W) * 110 * (1 - row / 7) + sin(x / 210 + row) * 20; casaCerro(c, x, top, w, h, R); x += w + (R() < 0.2 ? 26 : 4); if (R() < 0.13) { const px = x - 12; K.line(c, "#5a3c30", 6, [px, top, px, top - 40]); for (const [a, b] of [[0, -50], [-13, -40], [13, -40]]) K.disc(c, px + a, top + b, 17, "#4a9a62"); } }
    // Escalera de colores
    for (let k = 0; k < 17; k++) K.box(c, 560 + k * 5, 742 - k * 17, 66 - k * 1.6, 17, pal[k % 7]);
    // Iglesia
    K.box(c, 812, 290, 84, 130, "#fff4e2"); K.poly(c, "#d8584a", [802, 294, 854, 226, 906, 294]); K.line(c, "#d8b050", 6, [854, 226, 854, 192]); K.line(c, "#d8b050", 6, [842, 206, 866, 206]); K.disc(c, 854, 322, 15, "#7a96d0"); K.rr(c, 836, 362, 36, 60, 18, "#6a3c34");
  });
  for (let i = 0; i < 34; i++) { const x = (i * 211) % W, y = 460 + (i * 97) % 260; if (sin(t * 0.9 + i * 2.3) > 0.45) K.glow(g, x, y, 26, "#ffe58a", 0.55); }
  // Ropa tendida
  for (const [x0, y0, x1, y1] of [[640, 520, 800, 500], [120, 600, 270, 590]]) { K.curve(g, "#fff4e2", 2, x0, y0, (x0 + x1) / 2, y0 + 16, x1, y1); for (let k = 1; k < 6; k++) { const p = k / 6, px = x0 + (x1 - x0) * p, py = y0 + (y1 - y0) * p + 32 * p * (1 - p); K.at(g, px, py, 1, () => K.rr(g, -9, 0, 18, 25, 3, pal[(k * 3) % 8]), sin(t * 2 + k) * 0.14); } }
  // Ascensor
  for (const d of [-20, 20]) K.line(g, "#4a3c66", 7, [1070 + d, 752, 1330 + d, 372]); for (let k = 0; k < 17; k++) { const p = k / 17; K.line(g, "#6a5a86", 5, [1048 + 260 * p, 752 - 380 * p, 1094 + 260 * p, 752 - 380 * p]); }
  K.box(g, 1270, 320, 140, 66, "#e8604e"); K.poly(g, "#fff8ee", [1256, 324, 1340, 276, 1424, 324]); K.windows(g, 1286, 338, 4, 1, 20, 28, 10, 0, 0, 1, "#ffe58a", "#ffe58a");
  const p = 0.5 - 0.5 * cos(t * 0.45 + 0.9); for (const [q, c] of [[0.1 + p * 0.72, "#f4a83e"], [0.82 - p * 0.72, "#48a6d0"]]) { const x = 1070 + 260 * q + (c === "#f4a83e" ? -20 : 20), y = 752 - 380 * q; K.rr(g, x - 38, y - 62, 76, 60, 8, c); K.box(g, x - 44, y - 68, 88, 12, "#fff8ee"); K.windows(g, x - 29, y - 48, 3, 1, 15, 22, 7, 0, 0, 1, "#fff3c4", "#fff3c4"); K.box(g, x - 38, y - 16, 76, 5, "#fff8ee"); }
  K.box(g, 0, 742, W, 26, "#5a4a72"); for (let x = 20; x < W; x += 80) { K.box(g, x, 760, 12, 34, "#3e3258"); } for (let x = 60; x < W; x += 190) { K.line(g, "#3e3258", 6, [x, 746, x, 690]); K.glow(g, x, 684, 44, "#ffe9a0", 0.7); K.disc(g, x, 684, 9, "#fff6c8"); }
  for (const [x, o] of [[340, { shirt: "#f4a83e", hair: "#3a2420" }], [382, { shirt: "#fbf4e6", pants: "#e8604e", hair: "#8a4a2a" }], [930, { shirt: "#5cbf98", hat: "#e8604e" }], [1500, { shirt: "#f088ac", hair: "#2a1c1c", skin: "#b87e58" }]]) persona(g, t, x, 748, 0.48, { ...o, ph: x, arms: [0.8, x === 930 ? -1.2 + sin(t * 6) * 0.3 : 0.7] });
  K.water(g, t, 768, H, ["#f0988c", "#4a86b4", "#1a4478", "#143258"], pal, 63, 300);
  // Boya con lobos marinos
  K.at(g, 860, 930 + sin(t * 1.7) * 5, 1, () => { K.el(g, 0, 16, 160, 18, "rgba(14,35,72,.35)"); K.rr(g, -140, -18, 280, 34, 14, "#d8584a"); K.rr(g, -140, -18, 280, 10, 5, "#fff8ee");
    for (const [x, s, f, ph] of [[-62, 1, 1, 0], [58, 0.82, -1, 2]]) K.at(g, x, -16, s, () => { K.sp(g, "M-86 0C-80-34-30-46 6-58C20-92 50-104 66-84C74-70 60-54 48-46C50-20 40-6 30 0Z", "#8a5a42"); K.el(g, 20, -10, 24, 12, "#a87456"); K.disc(g, 52, -86, 22, "#9a684c"); K.el(g, 70, -80, 13, 10, "#c89a7c"); K.disc(g, 80, -84, 5, "#2a1a1a"); K.eye(g, 56, -92, 5.5, t, ph); for (const w of [-4, 2, 8]) K.line(g, "#f4e4d4", 1.6, [72, -78 + w * 0.4, 92, -78 + w]); K.poly(g, "#6e4432", [16, -20, 44, 4, 2, 6]); }, sin(t * 1.4 + ph) * 0.04, f); });
  velero(g, t, K.loop(210 + t * 14 + 200, W + 400) - 200, 880, 1.15, "#e8604e", "#f8d95e", 0); velero(g, t, K.loop(1330 - t * 11 + 200, W + 400) - 200, 850, 0.8, "#5cbf98", "#f088ac", 2); velero(g, t, K.loop(520 + t * 9 + 200, W + 400) - 200, 830, 0.55, "#f4a83e", "#9678cc", 4);
  K.at(g, K.loop(1290 + t * 17 + 200, W + 400) - 200, 960 + sin(t * 1.6) * 6, 1.05, () => { K.alpha(g, 0.3, () => K.el(g, 0, 30, 170, 12, "#0e2348")); K.sp(g, "M-160-40L166-52C150 8 120 34 96 34H-120C-146 28-156-4-160-40Z", "#3a78c4"); K.sp(g, "M-157-24L163-34 160-20-154-10Z", "#f8d95e"); K.rr(g, -110, -106, 92, 70, 8, "#fff8ee"); K.box(g, -118, -114, 108, 13, "#e8604e"); K.windows(g, -100, -92, 3, 1, 20, 24, 8, 0, 0, 1, "#5a86b8", "#5a86b8"); K.line(g, "#5a3c30", 8, [40, -46, 40, -150]); K.line(g, "#5a3c30", 5, [40, -146, 130, -60]); for (let k = 0; k < 4; k++) K.disc(g, 66 + k * 22, -48, 11, ["#f4a83e", "#fff8ee"][k % 2]); persona(g, t, 0, -36, 0.5, { shirt: "#f8d95e", hat: "#48a6d0", arms: [0.8, -0.9 + sin(t * 5) * 0.3] }); }, sin(t * 1.6) * 0.02);
};

const lupino = (g, x, y, s, sway, c, luz) => {
  K.line(g, "#3a7a3e", 6 * s, [x, y, x + sway * 0.4, y - 90 * s]);
  for (const d of [-1, 1]) for (const a of [0.1, 0.55, 1]) K.el(g, x + d * cos(a) * 24 * s, y - 34 * s - sin(a) * 20 * s, 20 * s, 5.4 * s, d > 0 ? "#4f9a4c" : "#449048", d * -a);
  for (let k = 0; k < 11; k++) { const w = (12 - k) * 1.75 * s, py = y - 58 * s - k * 12.5 * s, px = x + sway * (0.4 + k / 14), r = (8.6 - k * 0.36) * s; for (const d of [-1, 1]) { K.disc(g, px + d * w * 0.62, py, r, c); K.disc(g, px + d * w * 0.62 - r * 0.2, py - r * 0.4, r * 0.52, luz); } K.disc(g, px, py - 4 * s, r * 0.9, c); }
};
const LUP = [["#7c4fe0", "#b79aff"], ["#a34ae0", "#dca4ff"], ["#e8459a", "#ff9ccc"], ["#5a5fe8", "#a6b0ff"], ["#f59ac8", "#ffd6ea"], ["#f1ecff", "#ffffff"], ["#ff8a5c", "#ffc8a4"]];
const lupinos = (g, t) => {
  K.sky(g, ["#3f86d4", "#9ad2f2", "#fff0d4"], 0, 620);
  K.glow(g, 260, 130, 330, "#fff4c0", 0.9); K.ball(g, 260, 130, 62, 62, "#fffbe0", "#ffe88a", "#ffd860");
  K.clouds(g, t, 71, 7, 60, 200, "#ffffff", "#d4e4f4", 11);
  K.layer(g, "lupinos", (c) => {
    K.poly(c, K.lg(c, 0, 100, 0, 620, "#7a92c8", "#5a78b0"), [330, 620, 560, 440, 780, 150, 826, 122, 884, 124, 930, 156, 1150, 440, 1390, 620]);
    K.poly(c, "#4a6296", [884, 124, 930, 156, 1150, 440, 1390, 620, 1010, 620, 960, 380]);
    K.poly(c, "#fbfdff", [560, 440, 780, 150, 826, 122, 884, 124, 930, 156, 1120, 402, 1064, 380, 1040, 440, 990, 372, 950, 452, 900, 350, 856, 440, 806, 356, 764, 452, 720, 380, 670, 452, 634, 396]);
    K.poly(c, "#dce6f8", [884, 124, 930, 156, 1120, 402, 1064, 380, 1040, 440, 990, 372, 950, 452, 920, 330]);
    K.hills(c, 610, 60, "#5a9a7a", 73, 190); for (let i = 0; i < 74; i++) K.pine(c, i * 22, 624 - 12 * sin(i / 5), 32 + (i * 29) % 36, i % 2 ? "#3a7a62" : "#2f6a58");
  });
  K.water(g, t, 612, 780, ["#a8dcec", "#4c9cc4", "#2c74a4"], ["#ffffff", "#d8f4ff", "#fff0d4"], 74, 190);
  K.alpha(g, 0.3, () => K.poly(g, "#ffffff", [770, 616, 930, 616, 1000, 740, 860, 716, 700, 740]));
  // Iglesia de madera al borde del lago
  K.alpha(g, 0.2, () => K.box(g, 1220, 690, 190, 60, "#e85a4a"));
  K.poly(g, "#5aa65c", [1010, 706, 1160, 672, 1430, 662, W, 690, W, 800, 960, 800]);
  K.box(g, 1236, 566, 180, 116, "#fff6e6"); K.box(g, 1360, 566, 56, 116, "#e8dac4"); K.poly(g, "#d8523f", [1222, 572, 1262, 506, 1398, 506, 1432, 572]); for (let k = 0; k < 5; k++) K.box(g, 1230, 582 + k * 20, 186, 2, "rgba(120,80,50,.18)");
  K.box(g, 1196, 470, 70, 212, "#fffaf0"); K.box(g, 1240, 470, 26, 212, "#ecdfca"); K.poly(g, "#d8523f", [1186, 474, 1231, 356, 1276, 474]); K.line(g, "#c89a40", 5, [1231, 358, 1231, 330]); K.line(g, "#c89a40", 5, [1221, 342, 1241, 342]); K.disc(g, 1231, 510, 17, "#4c86b8"); K.disc(g, 1231, 510, 10, "#ffe9a8"); K.rr(g, 1213, 616, 36, 66, 18, "#8a4a34"); for (const x of [1290, 1336, 1380]) K.rr(g, x, 602, 22, 46, 11, "#5c94c0");
  for (const [x, y, s, sd] of [[1130, 690, 0.42, 3], [1500, 700, 0.62, 5], [1452, 690, 0.4, 9]]) K.tree(g, x, y, s, ["#8fd070", "#62b45a", "#3f8f4c"], t, sd);
  // Cisnes de cuello negro
  for (const [x0, y, s, ph] of [[330, 700, 0.8, 0], [470, 726, 0.95, 1.7], [590, 712, 0.46, 3]]) K.at(g, x0 + sin(t * 0.25 + ph) * 46, y + sin(t * 1.5 + ph) * 3, s, () => { K.alpha(g, 0.3, () => K.el(g, 0, 12, 92, 9, "#1f5a80")); K.sp(g, "M-86-14C-104-50-60-34-30-46C10-62 66-46 70-6C60 16-60 18-86-14Z", "#ffffff"); K.sp(g, "M-62-16C-30-40 20-42 40-14C14 4-36 4-62-16Z", "#e2ecf8"); K.curve(g, "#22222e", 17, 62, -10, 96, -56, 68, -92); K.curve(g, "#22222e", 17, 68, -92, 60, -112, 80, -114); K.disc(g, 80, -112, 13, "#22222e"); K.poly(g, "#8a8a98", [90, -118, 118, -106, 90, -102]); K.disc(g, 93, -118, 7, "#e5384d"); K.disc(g, 80, -116, 3, "#fff"); });
  K.poly(g, "#6cb45c", [0, 742, 300, 726, 700, 770, 1100, 742, W, 760, W, H, 0, H]); K.poly(g, "#4c9a4c", [0, 850, 500, 812, 1050, 862, W, 822, W, H, 0, H]);
  const matas = []; K.scatter(79, 200, 0, 0, W, 1, (x, _, R, i) => matas.push([x, 800 + (i / 200) ** 1.1 * 250, LUP[floor(((x / 330 + R() * 1.6) % 1) * 7)], i]));
  for (const [x, y, [c, l], i] of matas) { const s = 0.36 + (y - 800) / 330, im = K.sprite("lupino" + c, 90, 220, (q) => lupino(q, 45, 214, 1, 0, c, l)); K.at(g, x, y, s, () => g.drawImage(im, -45, -214, 90, 220), sin(t * 1.5 + i) * 0.05); }
  // Picaflor y abejorro
  const hx = 760 + sin(t * 0.8) * 40, hy = 690 + cos(t * 1.1) * 22; K.at(g, hx, hy, 1.15, () => { K.poly(g, "#2a7a58", [-52, 14, -98, 40, -60, 34, -84, 60, -38, 26]); K.ball(g, -10, 6, 42, 23, "#8af0b0", "#38a878", "#1f7a58", 0.35); K.el(g, 10, 14, 24, 13, "#fff2e4", 0.35); K.disc(g, 36, -10, 19, "#38a878"); K.el(g, 40, 4, 13, 8, "#e5384d"); K.line(g, "#2a2a34", 4, [50, -12, 104, -20]); K.eye(g, 41, -14, 4.6, t); K.alpha(g, 0.75, () => { for (const d of [-1, 1]) K.el(g, -14 + d * 8, -28 - 14 * abs(sin(t * 30)), 16, 40, "#c8f4e0", d * 0.6 - 0.2); }); });
  for (const [bx, by, ph] of [[300, 770, 0], [1180, 800, 2]]) { const x = bx + sin(t * 1.3 + ph) * 60, y = by + sin(t * 2.6 + ph) * 26; K.el(g, x, y, 21, 15, "#ffc83a"); for (const d of [-7, 4]) K.box(g, x + d, y - 13, 6, 26, "#3a2a22"); K.disc(g, x + 19, y - 2, 10, "#3a2a22"); K.alpha(g, 0.7, () => { for (const d of [-1, 1]) K.el(g, x - 3 + d * 7, y - 19, 7, 14 * abs(cos(t * 26)) + 5, "#eaf6ff", d * 0.4); }); }
  K.flock(g, t, 75, 6, 190, 130, "#3a4a72", 40);
};
export default { cordillera, desierto, puerto, lupinos };
