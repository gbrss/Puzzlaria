import * as K from "../kit.js";
const { W, H, TAU, PI, sin, cos, abs, floor, max, min } = K;

const volcan = (g, t, x, base, w, h, furia = 1) => {
  const top = base - h;
  K.glow(g, x, top, w * 0.8, "#ff7a2a", 0.55 * furia + 0.15 * sin(t * 3));
  K.poly(g, "#6a3a52", [x - w, base, x - w * 0.16, top, x + w * 0.16, top, x + w, base]); K.poly(g, "#522a44", [x + w * 0.16, top, x + w, base, x + w * 0.2, base]);
  K.sp(g, `M${x - w * 0.16} ${top}L${x + w * 0.16} ${top}L${x + w * 0.2} ${top + h * 0.2}Q${x + w * 0.13} ${top + h * 0.34} ${x + w * 0.09} ${top + h * 0.18}L${x + w * 0.04} ${top + h * 0.45}Q${x - w * 0.02} ${top + h * 0.55} ${x - w * 0.06} ${top + h * 0.34}L${x - w * 0.13} ${top + h * 0.62}Q${x - w * 0.2} ${top + h * 0.66} ${x - w * 0.19} ${top + h * 0.5}Z`, "#ff6a2a");
  K.el(g, x, top, w * 0.16, w * 0.035, "#ffd24a");
  for (let i = 0; i < 16; i++) { const p = (t * 0.55 + i / 16) % 1, d = ((i * 37) % 17) / 8 - 1; K.disc(g, x + d * w * 0.42 * p, top - sin(p * PI * 0.85) * h * 0.45 + p * p * 40, 7 + (i % 3) * 4, i % 2 ? "#ffd24a" : "#ff6a2a"); }
  K.smoke(g, t * 0.6, x, top - 30, "#8a6a8a", w * 0.1, h * 0.65, w * 0.6, 9);
};
const helecho = (g, t, x, y, s, c = "#2f8a4a") => {
  for (let k = -3; k <= 3; k++) {
    const ex = x + k * 42 * s + sin(t * 1.4 + x + k) * 6, ey = y - (130 - abs(k) * 24) * s;
    K.curve(g, c, 7 * s, x, y, x + k * 14 * s, ey - 40 * s, ex, ey);
    for (let j = 1; j < 7; j++) { const p = j / 7, px = (1 - p) ** 2 * x + 2 * p * (1 - p) * (x + k * 14 * s) + p * p * ex, py = (1 - p) ** 2 * y + 2 * p * (1 - p) * (ey - 40 * s) + p * p * ey; for (const d of [-1, 1]) K.el(g, px + d * 9 * s, py + 5 * s, 15 * s * (1 - p * 0.5), 5 * s, c, d * 0.7); }
  }
};
const patas = (g, xs, y, len, w, cols, garra = "#fff0d0") => xs.forEach(([x, i]) => { K.rr(g, x - w / 2, y, w, len, w * 0.4, cols[i]); for (const k of [-0.28, 0, 0.28]) K.el(g, x + k * w + 6, y + len - 4, w * 0.12, w * 0.15, garra); });
const carita = (g, t, x, y, r, ph) => { K.disc(g, x, y, r, "#fff"); K.eye(g, x + r * 0.18, y + r * 0.05, r * 0.68, t, ph); K.curve(g, "rgba(30,20,30,.6)", r * 0.24, x - r, y - r * 1.25, x, y - r * 1.7, x + r, y - r * 1.15); };
const motas = (g, seed, n, x, y, w, h, c, r = 16) => K.scatter(seed, n, x, y, w, h, (px, py, R) => K.alpha(g, 0.75, () => K.el(g, px, py, 5 + R() * r, 4 + R() * r * 0.7, c, R())));

const rex = (g, t, x, y, s, c, flip = 1) => K.at(g, x, y, s, () => {
  const [a, b, d] = c, br = sin(t * 2 + x) * 5, boca = 8 + abs(sin(t * 1.2 + x)) * 34, cola = sin(t * 1.6 + x) * 28;
  const piel = K.lg(g, 0, -170, 0, 180, b, b, d);
  patas(g, [[-70, 0]], 110, 196, 66, [d]); K.el(g, -55, 118, 66, 82, d, -0.35);
  K.sp(g, `M-440 ${-60 + cola}C-340 ${-10 + cola * 0.4} -240 -30 -150 -80C-70 -122 0 -140 40 -200L170 -160C190 -80 180 10 140 80C100 160 0 190 -90 150C-190 118 -330 100 -440 ${-60 + cola}Z`, piel);
  for (const [px, py] of [[-25, -143], [-85, -110], [-150, -80], [-215, -48], [-285, -30]]) K.poly(g, d, [px - 26, py + 14, px - 14, py - 26, px + 22, py - 6]);
  K.sp(g, "M168 -130C185 -50 178 20 140 80C110 130 60 162 5 166C60 110 92 30 92 -60C92 -100 96 -130 110 -150Z", "#ffe8a8");
  for (let k = 0; k < 6; k++) K.curve(g, "#e8b86a", 6, 100 - k * k * 2, -96 + k * 45, 135 - k * 7, -76 + k * 45, 172 - k * 9, -100 + k * 44);
  motas(g, 402, 22, -130, -90, 190, 100, d, 17);
  g.save(); g.translate(0, br);
  K.sp(g, `M60-120C100 ${-70 + boca} 200 ${-60 + boca} 265 ${-95 + boca}L250 ${-125 + boca * 0.4}L120-145Z`, b);
  K.sp(g, `M95-130L255 -132L250 ${-118 + boca * 0.45}L120 -110Z`, "#8a2a3a");
  for (let k = 0; k < 6; k++) { K.poly(g, "#fff", [130 + k * 22, -130, 141 + k * 22, -108, 150 + k * 22, -130]); if (k < 5) K.poly(g, "#fff", [140 + k * 22, -108 + boca * 0.82, 150 + k * 22, -130 + boca * 0.82, 158 + k * 22, -108 + boca * 0.82]); }
  K.sp(g, "M36-150C20-260 110-300 190-270C245-250 280-215 285-160C290-135 270-128 240-128H100C70-128 45-134 36-150Z", b);
  K.el(g, 110, -232, 70, 34, a, -0.3); K.disc(g, 255, -195, 8, d); motas(g, 401, 10, 45, -200, 70, 55, d, 9);
  carita(g, t, 145, -218, 27, x); K.cheeks(g, 150, -168, 30, 20);
  g.restore();
  const m = sin(t * 3) * 9;
  K.line(g, d, 34, [128, -30, 182, 5 + m * 0.8, 214, -16 + m]); for (const k of [-7, 9]) K.line(g, "#fff0d0", 7, [214, -16 + k + m, 232, -24 + k * 1.8 + m]);
  K.el(g, 6, 82, 80, 96, b, 0.35); K.curve(g, d, 7, -62, 40, 60, -10, 80, 130);
  patas(g, [[26, 0]], 120, 196, 76, [b]);
}, 0, flip);
const prehistoria = (g, t, list) => {
  K.sky(g, list, 0, 760);
  K.clouds(g, t, 403, 7, 60, 260, "#ffc8a8", "#d8808a", 9);
};
const trex = (g, t) => {
  prehistoria(g, t, ["#4a2260", "#c84a5a", "#ff9a4a", "#ffd47a"]);
  volcan(g, t, 1230, 720, 380, 430, 1); volcan(g, t + 2, 190, 720, 240, 240, 0.5);
  K.hills(g, 720, 80, "#5a5a3a", 404);
  for (const [x, y, s] of [[90, 760, 0.8], [360, 720, 0.5], [1080, 740, 0.6], [1500, 780, 1]]) K.palm(g, x, y, s, t, 34);
  K.hills(g, 820, 50, "#46703a", 405); K.hills(g, 920, 40, "#7a5a32", 406);
  K.pebbles(g, 407, 90, 0, 860, W, 140, ["#a8845a", "#5a3e26", "#c8a878"], 14);
  rex(g, t, 780, 540, 1.28, ["#b8f08a", "#4aaa4a", "#24703a"]);
  rex(g, t + 1.4, 1330, 820, 0.45, ["#ffd88a", "#f0983a", "#b8602a"], -1);
  for (const [x, y, s] of [[60, 940, 1.2], [250, 990, 1], [1420, 960, 1.3], [1570, 990, 0.9], [960, 1010, 0.8]]) helecho(g, t, x, y, s);
  K.fall(g, t, 408, 50, -40, 30, (x, y, i) => K.glow(g, x, y, 8 + (i % 3) * 3, "#ffb03a", 0.8));
};

const braquio = (g, t, x, y, s, c, ph, flip = 1) => K.at(g, x, y, s, () => {
  const [a, b, d] = c, n = sin(t * 0.8 + ph) * 26, chew = sin(t * 4 + ph) * 4;
  K.sp(g, `M-130 0C-260 10-330 80-440 ${110 + sin(t * 1.2 + ph) * 30}C-320 140-220 110-90 90Z`, b);
  patas(g, [[-105, 1], [90, 1]], 60, 180, 68, [a, d, d]);
  K.ball(g, 0, 30, 200, 130, a, b, d);
  patas(g, [[-55, 0], [140, 0]], 70, 185, 74, [b, d]);
  g.strokeStyle = b; g.lineCap = "round"; g.lineWidth = 96; g.beginPath(); g.moveTo(130, 10); g.quadraticCurveTo(250, -50, 235 + n * 0.5, -220); g.stroke();
  g.lineWidth = 66; g.beginPath(); g.moveTo(232 + n * 0.3, -150); g.quadraticCurveTo(225 + n * 0.6, -260, 265 + n, -340); g.stroke();
  K.ball(g, 300 + n, -355, 76, 54, a, b, d, 0.15);
  carita(g, t, 305 + n, -374, 18, ph); K.disc(g, 355 + n, -362, 5, d); K.smile(g, 340 + n, -340 + chew, 24, "#1c3a2a", 5); K.cheeks(g, 312 + n, -338, 20, 14);
  for (const k of [-1, 0, 1]) K.el(g, 368 + n + k * 5, -325 + k * 14 + chew, 24, 9, "#6cbf52", k * 0.5);
  motas(g, 411 + floor(ph), 30, -130, -50, 260, 130, d, 18);
}, 0, flip);
const braquiosaurios = (g, t) => {
  K.sky(g, ["#4ab0e8", "#a8e4f0", "#fff0c0"], 0, 700);
  K.glow(g, 180, 150, 330, "#fff4a0"); K.disc(g, 180, 150, 74, "#ffe566");
  K.clouds(g, t, 412, 8, 60, 300, "#ffffff", "#d4ecf7", 11); K.flock(g, t, 413, 9, 150, 200, "#2f4a70");
  volcan(g, t, 1330, 640, 280, 250, 0.3);
  K.peaks(g, 660, [[280, 380, 340], [800, 450, 300]], "#8aa8c8", "#7492b8", "#ffffff");
  K.hills(g, 650, 70, "#8ac88a", 414);
  K.scatter(415, 40, 0, 600, W, 90, (x, y, R) => K.tree(g, x, y + 40, 0.3 + R() * 0.3, ["#8fd06a", "#4ea65a", "#2f7a4a"], t, floor(x)));
  K.water(g, t, 760, 880, ["#6ad0d8", "#2a90b8"], ["#ffffff", "#c8fff8"], 416, 90);
  K.hills(g, 900, 40, "#6ab85a", 417);
  braquio(g, t, 560, 650, 1.2, ["#c8f0b8", "#5ab87a", "#2f7a5a"], 0);
  braquio(g, t, 1220, 700, 0.88, ["#d8c8ff", "#8a78d0", "#5a4a9a"], 2, -1);
  braquio(g, t, 900, 800, 0.42, ["#ffe8a8", "#f0b84a", "#b8802a"], 4);
  K.hills(g, 970, 30, "#4a9a4a", 418);
  for (const [x, y, s] of [[60, 960, 1.4], [240, 1000, 0.9], [1380, 970, 1.1], [1550, 990, 1.4]]) helecho(g, t, x, y, s);
  K.palm(g, 60, 830, 1.3, t, 40); K.palm(g, 1540, 820, 1.5, t, -50);
  K.meadow(g, t, 419, 170, 900, 1000, ["#2f7a3c", "#8ad05a"], ["#ffffff", "#ffd84a", "#ff8ab0"]);
  for (let i = 0; i < 5; i++) K.butterfly(g, 250 + i * 290, 500 + (i % 3) * 90, 1, ["#ff8a3d", "#8f7bff", "#ff5f8f"][i % 3], t, i);
};

const tri = (g, t, x, y, s, c, ph, flip = 1) => K.at(g, x, y, s, () => {
  const [a, b, d] = c, br = sin(t * 1.8 + ph) * 5;
  K.sp(g, `M-160-10C-260 10-300 60-350 ${40 + sin(t * 1.6 + ph) * 20}C-300 120-220 120-130 90Z`, b);
  patas(g, [[-130, 1], [30, 1]], 50, 120, 66, [b, d]);
  K.ball(g, -30, 0, 200, 135, a, b, d);
  patas(g, [[-85, 0], [80, 0]], 60, 125, 74, [b, d]);
  motas(g, 421 + floor(ph), 24, -180, -90, 230, 120, d, 17);
  g.translate(110, br);
  for (let k = 0; k < 9; k++) { const an = PI * 0.72 + (k / 8) * PI * 1.12; K.disc(g, 40 + cos(an) * 148, -55 + sin(an) * 148, 27, "#ffe0a0"); }
  K.ball(g, 40, -55, 148, 150, a, b, d); K.el(g, 40, -62, 100, 104, "#ffb0a0"); K.el(g, 40, -55, 68, 72, b);
  K.ball(g, 95, 5, 115, 98, a, b, d); K.sp(g, "M165-30C245-10 250 60 215 88C190 75 150 80 120 90C170 50 180 10 165-30Z", "#f4d08a");
  for (const [hx, hy, ex, ey, cx, cy, w] of [[72, -58, 120, -215, 70, -160, 34], [138, -52, 235, -180, 175, -150, 30], [196, -5, 250, -55, 235, -10, 24]]) { K.sp(g, `M${hx - w / 2} ${hy}Q${cx - w / 3} ${cy} ${ex} ${ey}Q${cx + w / 2} ${cy + 14} ${hx + w / 2} ${hy + 4}Z`, "#fff4dc", "#d9b878", 4); }
  carita(g, t, 112, -12, 25, ph); K.smile(g, 160, 50, 28, "#4a2a20", 6); K.cheeks(g, 110, 34, 30, 19);
}, 0, flip);
const triceratops = (g, t) => {
  K.sky(g, ["#3a7ac8", "#a8c8f0", "#ffd8a8"], 0, 700);
  K.glow(g, 1300, 260, 340, "#fff0b0", 0.9); K.disc(g, 1300, 260, 80, "#fff0a0");
  K.clouds(g, t, 422, 8, 60, 300, "#ffffff", "#e8d0e0", 10);
  for (let i = 0; i < 3; i++) K.at(g, K.loop(t * 50 + i * 420 + 200, W + 300) - 150, 190 + i * 55 + sin(t * 2 + i) * 14, 0.45, (c) => ptero(c, t, "#8a5a7a", i));
  volcan(g, t, 300, 660, 260, 250, 0.4);
  K.hills(g, 660, 90, "#a8a86a", 423);
  K.scatter(424, 30, 0, 610, W, 100, (x, y, R) => K.pine(g, x, y, 70 + R() * 80, "#4a7a4a", t));
  K.hills(g, 760, 50, "#c8b85a", 425); K.hills(g, 880, 40, "#9aa84a", 426);
  tri(g, t, 600, 680, 1.4, ["#ffe0a8", "#e89a4a", "#a86028"], 0);
  tri(g, t, 1280, 740, 0.85, ["#c8e8ff", "#5a98d0", "#34649a"], 2, -1);
  tri(g, t, 990, 870, 0.45, ["#d8ffc8", "#7ac85a", "#4a8a3a"], 4);
  K.meadow(g, t, 427, 320, 850, 1000, ["#6a8a2a", "#c8d86a", "#4a7a2a"], ["#ff8a5c", "#fff3f8", "#c89aff"]);
  for (const [x, y, s] of [[70, 970, 1.3], [1500, 960, 1.4], [360, 1010, 0.8]]) helecho(g, t, x, y, s);
  for (let i = 0; i < 5; i++) K.butterfly(g, 180 + i * 320, 620 + (i % 2) * 110, 1, ["#ff5d6c", "#8f7bff", "#38c6d6"][i % 3], t, i);
};

const ptero = (g, t, c, ph, ojo = true) => {
  const f = sin(t * 4 + ph * 2), alas = "#ffffff";
  for (const d of [-1, 1]) { const tip = -40 - f * 110; K.sp(g, `M0-10Q${d * 110} ${tip - 60} ${d * 280} ${tip}Q${d * 210} ${tip + 40} ${d * 190} ${tip + 80}Q${d * 140} ${tip + 55} ${d * 110} ${50 - f * 30}Q${d * 60} 30 0 36Z`, c); g.globalAlpha *= 0.3; K.sp(g, `M0-10Q${d * 110} ${tip - 60} ${d * 280} ${tip}Q${d * 140} ${tip - 10} 0 14Z`, alas); g.globalAlpha /= 0.3; }
  K.ball(g, 0, 20, 52, 68, "#ffd8c0", c, c);
  K.el(g, 0, 30, 28, 45, "#ffe8b8");
  K.poly(g, c, [-28, -80, -110, -125, -20, -40]); K.ball(g, 10, -55, 52, 46, "#ffd8c0", c, c); K.poly(g, "#f4b84a", [42, -72, 160, -38, 40, -28]); K.line(g, "#b8802a", 3, [44, -46, 140, -40]);
  for (const d of [-18, 18]) K.line(g, "#f4b84a", 9, [d, 78, d * 1.4, 108]);
  if (ojo) { carita(g, t, 18, -64, 15, ph); }
};
const pterodactilos = (g, t) => {
  K.sky(g, ["#2a4a9a", "#8a7ac8", "#ffa888", "#ffe0a0"]);
  K.glow(g, 800, 620, 560, "#fff0a0", 0.9); K.disc(g, 800, 640, 130, "#fff2b0");
  K.clouds(g, t, 431, 9, 80, 480, "#ffd0c0", "#d890a8", 12);
  volcan(g, t, 1130, 800, 220, 260, 0.5);
  K.water(g, t, 790, H, ["#f0a090", "#5a6ab0", "#22306a"], ["#ffe0a0", "#fff4d0", "#a8c8ff"], 432, 240);
  const risco = (x, w, top, dir) => { K.sp(g, `M${x} 1000L${x} ${top}L${x + dir * w * 0.55} ${top + 10}L${x + dir * w * 0.7} ${top + 90}L${x + dir * w * 0.62} ${top + 190}L${x + dir * w} ${top + 320}L${x + dir * w * 0.88} 1000Z`, "#6a3a5a"); K.sp(g, `M${x} ${top}L${x + dir * w * 0.55} ${top + 10}L${x + dir * w * 0.52} ${top + 34}Q${x + dir * w * 0.3} ${top + 46} ${x} ${top + 34}Z`, "#6aa85a"); for (let k = 1; k < 9; k++) K.line(g, "rgba(40,10,40,.35)", 9, [x, top + k * 74, x + dir * w * (0.4 + (k % 3) * 0.12), top + k * 74 + 24]); };
  risco(0, 520, 520, 1); risco(W, 470, 450, -1);
  K.palm(g, 90, 525, 0.8, t, 30); K.palm(g, 1530, 455, 0.9, t, -30);
  for (let i = 0; i < 9; i++) helecho(g, t, i < 5 ? i * 60 + 30 : 1340 + (i - 5) * 72, i < 5 ? 540 : 468, 0.45);
  const nido = (x, y) => { K.el(g, x, y, 95, 26, "#8a5a30"); for (let k = 0; k < 16; k++) K.line(g, k % 2 ? "#c89a5a" : "#6a4020", 5, [x - 85 + k * 11, y - 10 + (k % 3) * 8, x - 60 + k * 11, y + 6 - (k % 4) * 7]); for (const [dx, h] of [[-36, 0], [6, 1], [44, 2]]) { const b = max(0, sin(t * 6 + h * 2)) * 6; K.disc(g, x + dx, y - 30 - b, 24, "#e8906a"); K.poly(g, "#f4b84a", [x + dx - 10, y - 30 - b, x + dx + 2, y - 8 - b, x + dx + 12, y - 30 - b]); for (const d of [-8, 8]) K.eye(g, x + dx + d, y - 40 - b, 5, t, h); } };
  nido(230, 515);
  const vuela = (x, y, s, c, ph, dir) => K.at(g, x + sin(t * 0.5 + ph) * 80, y + sin(t * 1.3 + ph) * 34, s, (k) => ptero(k, t, c, ph), sin(t * 0.8 + ph) * 0.08, dir);
  vuela(720, 300, 1.15, "#d86a5a", 0, 1); vuela(1180, 190, 0.62, "#8a6ad0", 2, -1); vuela(380, 170, 0.5, "#4a98b8", 4, 1); vuela(1000, 520, 0.4, "#d8984a", 1, -1); vuela(530, 440, 0.28, "#8a6ad0", 3, 1);
  K.at(g, 1340, 385, 0.55, (k) => { K.ball(k, 0, 30, 60, 75, "#ffd8c0", "#5aa878", "#2a6a48"); for (const d of [-1, 1]) K.sp(k, `M${d * 30} 0Q${d * 120} 30 ${d * 90} 100Q${d * 50} 70 ${d * 30} 70Z`, "#4a9868"); K.poly(k, "#5aa878", [-28, -70, -110, -115, -20, -30]); K.ball(k, 10, -45, 52, 46, "#ffd8c0", "#5aa878", "#2a6a48"); K.poly(k, "#f4b84a", [42, -62, 160, -28 + abs(sin(t)) * 8, 40, -18]); carita(k, t, 18, -54, 15, 5); }, 0, -1);
  K.flock(g, t, 433, 10, 300, 300, "#4a2a58", 36);
  K.sparkles(g, t, 434, 26, 450, 800, 700, 180, "#fff6c8", 15);
};

const estegosaurio = (g, t) => {
  K.sky(g, ["#1a3a5a", "#3a8a8a", "#c8e0a0"], 0, 720);
  K.glow(g, 800, 280, 520, "#f4ffd0", 0.7);
  for (let i = 0; i < 16; i++) { const x = (i * 109 + 30) % W, w = 26 + (i % 4) * 12; K.box(g, x, 0, w, 760, i % 2 ? "#2a5a5a" : "#35686a"); for (let y = 60 + (i % 3) * 30; y < 700; y += 90) K.line(g, "rgba(10,40,40,.35)", 6, [x, y, x + w, y + 14]); }
  K.scatter(441, 80, 0, -60, W, 260, (x, y, R, i) => K.disc(g, x + sin(t * 0.8 + i) * 5, y, 40 + R() * 60, ["#2a7a52", "#3a9a5a", "#1f6048"][i % 3]));
  K.hills(g, 700, 90, "#3a7a52", 442); for (let i = 0; i < 12; i++) helecho(g, t, i * 142 + 30, 760 + (i % 3) * 14, 1 + (i % 2) * 0.4, "#2a6a44");
  K.hills(g, 850, 50, "#4a8a4a", 443); K.hills(g, 930, 30, "#7a6a3a", 444);
  const stego = (x, y, s, c, ph) => K.at(g, x, y, s, () => {
    const [a, b, d] = c, br = sin(t * 1.7 + ph) * 5, cola = sin(t * 2 + ph) * 34;
    K.sp(g, `M-170-20C-270-10-340-20-420 ${-90 + cola}C-370 60-250 110-150 100Z`, b);
    for (const [px, py, r] of [[-405, -84, -0.9], [-375, -60, -0.5]]) K.at(g, px, py + cola * 0.85, 1, () => K.poly(g, "#fff4dc", [-12, 6, 0, -70, 12, 6]), r);
    for (let k = 0; k < 8; k++) { const px = -240 + k * 62, py = -40 - sin((k / 7) * PI) * 130 - br * 0.4, sz = 40 + sin((k / 7) * PI) * 40; K.sp(g, `M${px - sz * 0.6} ${py + sz * 0.5}Q${px - sz * 0.6} ${py - sz * 0.6} ${px} ${py - sz}Q${px + sz * 0.6} ${py - sz * 0.6} ${px + sz * 0.6} ${py + sz * 0.5}Z`, k % 2 ? "#ff8a4a" : "#ffb04a", "#d8602a", 5); }
    patas(g, [[-135, 1], [100, 1]], 60, 120, 70, [b, d]);
    K.ball(g, -10, 10 + br * 0.3, 215, 145, a, b, d);
    patas(g, [[-80, 0], [155, 0]], 70, 122, 76, [b, d]);
    motas(g, 445 + floor(ph), 26, -180, -70, 320, 130, d, 18); K.el(g, 10, 110, 150, 34, "#ffe8a8");
    K.line(g, b, 76, [150, 20, 250, 60 + br]);
    K.ball(g, 290, 75 + br, 82, 62, a, b, d, 0.2); carita(g, t, 300, 48 + br, 20, ph); K.disc(g, 352, 72 + br, 5, d); K.smile(g, 335, 95 + br, 24, "#2a3a1a", 5); K.cheeks(g, 300, 90 + br, 20, 14);
  });
  stego(720, 700, 1.35, ["#e0f0a0", "#8ab84a", "#527a2a"], 0);
  stego(1360, 870, 0.45, ["#ffd8e8", "#d878a8", "#9a4a78"], 3);
  for (const [x, y, s, c] of [[180, 950, 1.1, "#e8703a"], [320, 985, 0.7, "#c85ac8"], [1100, 975, 0.8, "#e8703a"]]) K.mushroom(g, x, y, s, c);
  for (const [x, y, s] of [[40, 990, 1.5], [1560, 1000, 1.6], [520, 1020, 0.9]]) helecho(g, t, x, y, s, "#3aa05a");
  for (let i = 0; i < 4; i++) { const x = 250 + i * 380 + sin(t * 1.4 + i) * 90, y = 240 + (i % 2) * 130 + cos(t * 2 + i) * 50, f = 0.5 + abs(sin(t * 24 + i)) * 0.5; K.line(g, "#38d0c0", 11, [x - 44, y, x + 28, y]); for (const d of [-1, 1]) for (const k of [0, 1]) K.el(g, x + 8 - k * 24, y + d * 24 * f, 13, 34 * f, "rgba(235,255,250,.7)", d * (0.5 + k * 0.2)); K.disc(g, x + 38, y, 13, "#2a5a78"); }
  K.scatter(446, 40, 0, 200, W, 600, (x, y, R, i) => K.glow(g, x + sin(t + i) * 24, y + cos(t * 0.8 + i) * 18, 12, "#f4ffa0", 0.5 + 0.5 * sin(t * 2 + i)));
};

const bebe = (g, t, x, y, s, c, ph) => K.at(g, x, y - max(0, sin(t * 2.4 + ph)) * 14, s, () => {
  const [a, b, d] = c;
  K.ball(g, 0, -70, 72, 64, a, b, d); K.ball(g, 0, -10, 56, 48, a, b, d); K.el(g, 0, 0, 30, 32, "#ffe8a8");
  for (const [px, py] of [[-40, -122], [0, -140], [40, -122]]) K.poly(g, "#ffb03a", [px - 17, py + 16, px, py - 22, px + 17, py + 16]);
  for (const k of [-1, 1]) { carita(g, t, k * 27, -82, 17, ph); K.line(g, b, 18, [k * 40, -20, k * 66, -34 + sin(t * 6 + ph) * 8]); }
  K.disc(g, -9, -52, 4, d); K.disc(g, 9, -52, 4, d); K.smile(g, 0, -40, 19, "#3a1a20", 5); K.cheeks(g, 0, -45, 44, 14);
});
const cascara = (g, x, y, s, c, mancha, entero, r = 0) => K.at(g, x, y, s, () => {
  if (entero) { K.ball(g, 0, -80, 78, 100, "#ffffff", c, "#b8a890"); for (const [a, b, z] of [[-30, -120, 17], [28, -80, 22], [-20, -35, 14], [34, -145, 11]]) K.el(g, a, b, z, z * 0.8, mancha); }
  else { K.sp(g, "M-80-90L-50-60L-28-95L0-58L28-96L52-62L80-92C92-20 60 20 0 20C-60 20-92-20-80-90Z", c, "#b8a890", 4); for (const [a, b, z] of [[-40, -30, 15], [30, -12, 19], [50, -55, 10]]) K.el(g, a, b, z, z * 0.8, mancha); }
}, r);
const nido = (g, t) => {
  K.sky(g, ["#5ab8e0", "#c8f0e0", "#fff0c8"], 0, 640);
  K.glow(g, 220, 170, 320, "#fff4a0"); K.disc(g, 220, 170, 68, "#ffe566");
  K.clouds(g, t, 451, 7, 60, 260, "#ffffff", "#d8f0f4", 10);
  volcan(g, t, 1260, 620, 280, 290, 0.35);
  K.hills(g, 620, 100, "#6aa86a", 452); K.scatter(453, 30, 0, 560, W, 110, (x, y, R) => K.tree(g, x, y + 50, 0.35 + R() * 0.4, ["#8fd06a", "#4ea65a", "#2f7a4a"], t, floor(x)));
  K.hills(g, 730, 50, "#8ac85a", 454);
  braquio(g, t, 330, 620, 0.32, ["#d8c8ff", "#8a78d0", "#5a4a9a"], 2);
  K.palm(g, 70, 900, 1.7, t, 60); K.palm(g, 1550, 880, 1.6, t, -70);
  K.hills(g, 840, 40, "#c8a060", 455); K.pebbles(g, 456, 90, 0, 860, W, 140, ["#e8c888", "#9a7440"], 13);
  const paja = (y0, y1, seed, n) => K.scatter(seed, n, 260, y0, 1080, y1 - y0, (x, y, R, i) => { if (((x - 800) / 560) ** 2 < 1) K.curve(g, ["#e8b85a", "#b8802a", "#f4d488", "#8a5a20"][i % 4], 9, x - 70, y + R() * 30, x, y - 30 + R() * 60, x + 70, y + R() * 30); });
  K.el(g, 800, 830, 570, 130, "#8a5a24"); paja(720, 820, 457, 180); K.el(g, 800, 815, 450, 80, "#6a4018"); paja(780, 850, 458, 70);
  cascara(g, 470, 800, 1.15, "#e8f8d0", "#6ab85a", true, -0.18 + sin(t * 5) * (sin(t * 1.3) > 0.4 ? 0.07 : 0));
  cascara(g, 1150, 800, 1.05, "#f4e0ff", "#a878d8", true, 0.16 + sin(t * 6 + 2) * (sin(t * 1.1 + 3) > 0.5 ? 0.07 : 0));
  bebe(g, t, 660, 780, 1.45, ["#c8f89a", "#5ac85a", "#2f8a3a"], 0); cascara(g, 660, 840, 1.25, "#fff0d0", "#f0a04a");
  bebe(g, t, 940, 790, 1.25, ["#c8e8ff", "#5aa8e8", "#2f6ab0"], 2); cascara(g, 940, 845, 1.1, "#e0f0ff", "#5a98d8");
  K.at(g, 940, 630 - max(0, sin(t * 2.4 + 2)) * 18, 1, () => K.sp(g, "M-62 20C-60-45 60-45 62 20L40 4L20 26L0 6L-20 28L-40 6Z", "#e0f0ff", "#b8a890", 4), 0.12);
  paja(880, 940, 459, 170);
  for (const [x, y, s] of [[130, 990, 1.3], [1440, 985, 1.2], [1560, 1010, 0.9]]) helecho(g, t, x, y, s);
  K.meadow(g, t, 460, 120, 930, 1000, ["#4a8a2a", "#a8d85a"], ["#ffffff", "#ff8ab0", "#c89aff"]);
  for (let i = 0; i < 5; i++) K.butterfly(g, 260 + i * 280, 380 + (i % 3) * 90, 1.1, ["#ff8a3d", "#8f7bff", "#ff5f8f"][i % 3], t, i);
};

const plesiosaurio = (g, t) => {
  K.sky(g, ["#141a5a", "#4a3a8a", "#c86a9a", "#ffb88a"], 0, 660);
  K.stars(g, t, 461, 170, 0, 0, W, 340);
  K.disc(g, 1250, 190, 110, "#fff4d8"); K.glow(g, 1250, 190, 290, "#fff0c8", 0.55); for (const [x, y, r] of [[1210, 160, 22], [1290, 220, 28], [1270, 140, 12]]) K.disc(g, x, y, r, "#f0e0b8");
  K.clouds(g, t, 462, 6, 130, 240, "rgba(230,170,210,.55)", undefined, 8);
  volcan(g, t, 330, 610, 260, 250, 0.45);
  K.peaks(g, 610, [[760, 420, 260], [1450, 370, 300]], "#4a3a72", "#3a2c60");
  K.hills(g, 610, 40, "#2a3a5a", 463); K.scatter(464, 40, 0, 560, W, 60, (x, y, R) => K.pine(g, x, y, 50 + R() * 70, "#1c2a4a", t));
  K.water(g, t, 630, H, ["#8a6aa8", "#2a4a8a", "#0e1c48"], ["#ffd8b0", "#fff4d8", "#8ab8f0"], 465, 320);
  for (let i = 0; i < 14; i++) K.alpha(g, 0.45, () => K.el(g, 1250 + sin(t * 2 + i) * 22, 645 + i * 25, 110 - i * 5 + sin(t + i) * 18, 5, "#fff4d8"));
  const plesio = (x, y, s, c, ph, flip = 1) => K.at(g, x, y + sin(t * 1.2 + ph) * 12, s, () => {
    const [a, b, d] = c, n = sin(t * 0.9 + ph) * 24;
    for (const [px, r] of [[-120, 2.5], [90, 0.7]]) K.at(g, px, 40, 1, () => K.el(g, 80, 0, 100, 30, d), r + sin(t * 2 + ph + px) * 0.2);
    K.sp(g, "M-170-20C-260-20-320 0-400-50C-340 60-240 90-140 60Z", b);
    K.ball(g, 0, 10, 230, 120, a, b, d);
    g.strokeStyle = b; g.lineCap = "round"; g.lineWidth = 90; g.beginPath(); g.moveTo(140, -20); g.quadraticCurveTo(280, -40, 250 + n * 0.5, -200); g.stroke(); g.lineWidth = 58; g.beginPath(); g.moveTo(255 + n * 0.3, -150); g.quadraticCurveTo(235 + n * 0.6, -270, 290 + n, -310); g.stroke();
    K.ball(g, 325 + n, -320, 80, 58, a, b, d, 0.15); carita(g, t, 330 + n, -340, 20, ph); K.disc(g, 382 + n, -325, 5, d); K.smile(g, 365 + n, -305, 28, "#123a3a", 5); K.cheeks(g, 335 + n, -300, 24, 15);
    motas(g, 466 + floor(ph), 26, -170, -70, 320, 100, d, 18);
    K.alpha(g, 0.85, () => K.el(g, 0, 90, 330, 34, "#2a4a8a")); for (let k = 0; k < 3; k++) K.curve(g, "rgba(210,235,255,.75)", 7, -300 + k * 60, 80 + k * 16, 0, 110 + k * 18 + sin(t * 3 + k) * 8, 300 - k * 60, 80 + k * 16);
  }, 0, flip);
  plesio(660, 750, 1.15, ["#b8f8e8", "#3ab0a0", "#1f706a"], 0);
  plesio(1290, 800, 0.55, ["#d8c8ff", "#8a78d0", "#5a4a9a"], 3, -1);
  K.at(g, 330, 860, 1, () => { const p = t ? (t * 0.3) % 1 : 0.5; K.at(g, (p - 0.5) * 260, -sin(p * PI) * 170, 1, (k) => K.fish(k, 0, 0, 1, "#ffb03a", "#c8503a", t, 1), (p - 0.5) * 2); K.el(g, 0, 10, 90, 12, "rgba(210,235,255,.5)"); });
  K.scatter(467, 30, 0, 920, W, 70, (x, y, R, i) => { for (let k = 0; k < 3; k++) K.curve(g, "#0c1436", 7, x + k * 11, H, x + k * 12, y, x + k * 20 - 20 + sin(t * 1.5 + i) * 7, y - 40 - (k % 2) * 30); });
  K.sparkles(g, t, 468, 40, 0, 660, W, 320, "#fff6e0", 13);
};

const raptor = (g, t, x, y, s, c, ph, flip = 1) => K.at(g, x, y - abs(sin(t * 3 + ph)) * 16, s, () => {
  const [a, b, d, pluma] = c;
  K.sp(g, `M-80-10C-190-20-270-60-350 ${-110 + sin(t * 3 + ph) * 26}C-290 0-190 60-60 50Z`, b);
  for (let k = 0; k < 5; k++) K.el(g, -330 + k * 8, -104 + k * 10 + sin(t * 3 + ph) * 24, 46, 9, pluma, 0.2 + k * 0.22);
  const paso = sin(t * 6 + ph) * 26;
  K.line(g, d, 36, [-30, 50, -60 - paso, 120, -30 - paso, 175]); K.line(g, d, 16, [-30 - paso, 175, 10 - paso, 178]);
  K.ball(g, 0, 0, 130, 88, a, b, d, -0.25); K.el(g, 30, 30, 82, 45, "#fff0c0", -0.3);
  K.line(g, b, 30, [20, 50, 55 + paso, 120, 40 + paso, 178]); K.line(g, b, 15, [40 + paso, 178, 82 + paso, 180]); K.curve(g, "#fff4dc", 8, 58 + paso, 165, 90 + paso, 140, 80 + paso, 176);
  K.line(g, b, 56, [80, -25, 135, -105]);
  K.sp(g, "M95-135C95-200 165-210 215-180L290-135Q300-105 270-102L190-92C130-80 95-100 95-135Z", b);
  for (let k = 0; k < 6; k++) K.el(g, 105 - k * 8, -180 + k * 20, 48, 10, pluma, -2.5 + k * 0.2 + sin(t * 4 + k) * 0.08);
  carita(g, t, 165, -150, 21, ph); K.disc(g, 268, -132, 5, d); K.smile(g, 230, -115, 40, "#4a1a20", 5); for (const k of [0, 1, 2]) K.poly(g, "#fff", [212 + k * 18, -102, 219 + k * 18, -86, 226 + k * 18, -103]); K.cheeks(g, 170, -112, 24, 15);
  K.line(g, b, 20, [70, 20, 120, 45 + sin(t * 4) * 10, 145, 30]); for (let k = 0; k < 4; k++) K.el(g, 80 - k * 16, 30 + k * 6, 30, 7, pluma, 0.5 + k * 0.25);
  for (let k = 0; k < 6; k++) K.curve(g, d, 11, -70 + k * 28, -70 + abs(k - 3) * 6, -55 + k * 28, -35, -66 + k * 28, -10);
}, 0, flip);
const raptores = (g, t) => {
  K.sky(g, ["#0e4a5a", "#2a9a8a", "#b8e8a0"]);
  K.glow(g, 800, 330, 560, "#f8ffd0", 0.75);
  K.water(g, t, 330, 640, ["#b8f4e8", "#4ac0c0"], ["#ffffff"], 471, 50);
  for (let i = 0; i < 16; i++) { const x = 650 + ((i * 47) % 300), y = K.loop(i * 53 + t * 260, 320) + 320; K.line(g, "rgba(255,255,255,.75)", 7, [x, y, x, y + 34]); }
  K.sp(g, "M0 250C200 230 450 280 620 330C640 420 600 560 660 640H0Z", "#2a5a4a"); K.sp(g, "M1600 210C1400 230 1130 280 980 330C960 420 1010 560 940 640H1600Z", "#24504a");
  K.smoke(g, t, 780, 650, "#eafffa", 26, 90, 40, 8); K.smoke(g, t + 2, 880, 650, "#eafffa", 22, 80, -40, 7);
  K.scatter(472, 70, 0, 200, 620, 260, (x, y, R, i) => { const px = i % 2 ? W - x : x; K.disc(g, px + sin(t * 0.9 + i) * 4, y, 28 + R() * 40, ["#2f7a52", "#44a060", "#1f5c48"][i % 3]); });
  K.hills(g, 660, 70, "#2f7a4a", 473); for (let i = 0; i < 13; i++) helecho(g, t, i * 132 + 20, 720 + (i % 3) * 22, 1.1, "#1f6040");
  K.hills(g, 800, 40, "#5a8a3a", 474); K.hills(g, 920, 30, "#8a6a3a", 475); K.pebbles(g, 476, 60, 0, 850, W, 150, ["#b89860", "#5a4a28"], 14);
  raptor(g, t, 540, 690, 1.3, ["#ffe0a0", "#f0903a", "#b85a22", "#e5486a"], 0);
  raptor(g, t, 1170, 720, 1.05, ["#c8d8ff", "#5a78d0", "#384a98", "#38d0c0"], 1.7, -1);
  raptor(g, t, 860, 850, 0.55, ["#e8ffa8", "#9ac83a", "#628a22", "#ffb03a"], 3.2);
  for (const [x, w] of [[0, 90], [1600, 100]]) { K.box(g, x - w / 2, 0, w, H, "#4a3226"); for (let k = 0; k < 8; k++) K.curve(g, "#35221a", 8, x - 30, k * 128, x, k * 128 + 70, x - 14, k * 128 + 140); }
  for (let i = 0; i < 9; i++) { const x = i * 200 + 30, len = 130 + (i % 4) * 55, s = sin(t * 1.3 + i) * 22; K.curve(g, "#1f5c38", 8, x, -10, x + 40, len * 0.6, x + s, len); for (let k = 1; k < 6; k++) K.el(g, x + (s * k) / 5 + (k % 2 ? 18 : -10), (len * k) / 5.4, 20, 10, "#3a9a52", k % 2 ? 0.6 : -0.6); }
  for (const [x, y, s] of [[180, 990, 1.4], [1420, 1000, 1.5], [720, 1030, 0.8]]) helecho(g, t, x, y, s, "#3aa05a");
  K.fall(g, t, 477, 24, 40, 50, (x, y, i) => K.el(g, x, y, 14, 7, ["#8ad05a", "#d8e86a"][i % 2], i + t));
};

export default { trex, braquiosaurios, triceratops, pterodactilos, estegosaurio, nido, plesiosaurio, raptores };
