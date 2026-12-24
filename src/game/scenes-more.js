import { W, H, rng } from "../../shared/rules.js";
import { disc, poly, sky, ridge, cloud, bird } from "./base.js";

const TAU = Math.PI * 2;
const wrap = (v, m) => ((v % m) + m) % m;
const oval = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const glow = (g, x, y, r, c) => { const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, c); G.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = G; g.fillRect(x - r, y - r, r * 2, r * 2); };
const alpha = (g, a, fn) => { const prev = g.globalAlpha; g.globalAlpha = prev * a; fn(); g.globalAlpha = prev; };

export function lupinos(g, t) {
  sky(g, 0, 620, ["#3b78c4", "#8fc6e6", "#ffe1c4"]);
  const R = rng(71);
  for (let i = 0; i < 8; i++) cloud(g, wrap(R() * 1900 + t * (9 + i), 1900) - 150, 60 + R() * 210, 0.7 + R(), i % 2 ? "#ffffff" : "#ffeadf");
  poly(g, "#54689c", [240, 610, 800, 110, 860, 110, 1420, 610]);
  poly(g, "#6b80b4", [860, 110, 1420, 610, 1040, 610]);
  poly(g, "#f7f9ff", [800, 110, 860, 110, 1010, 243, 955, 232, 915, 300, 860, 240, 815, 310, 765, 228, 695, 285, 645, 248]);
  ridge(g, 590, 60, "#3f7a63", 73);
  sky(g, 600, 760, ["#69b7c9", "#2d6f93"]);
  for (let i = 0; i < 90; i++) { const y = 615 + R() * 135, x = wrap(R() * W + t * (6 + R() * 10), W); alpha(g, 0.45, () => line(g, "#e7fbff", 3, x, y, x + 14 + R() * 36, y)); }
  alpha(g, 0.25, () => poly(g, "#f7f9ff", [800, 740, 860, 740, 960, 645, 700, 645]));
  poly(g, "#3f8a4c", [0, 735, 420, 700, 900, 770, 1300, 710, W, 750, W, H, 0, H]);
  poly(g, "#2f7340", [0, 860, 500, 820, 1050, 890, W, 830, W, H, 0, H]);
  const colors = ["#8b5cf6", "#a855f7", "#ec4899", "#6366f1", "#f9a8d4", "#f4f1ff"];
  const L = rng(79);
  const spikes = Array.from({ length: 330 }, () => ({ x: L() * W, y: 765 + Math.pow(L(), 0.8) * 240, c: colors[Math.floor(L() * L() * 6)] })).sort((a, b) => a.y - b.y);
  spikes.forEach((f, i) => {
    const s = 0.45 + (f.y - 765) / 260, sway = Math.sin(t * 1.5 + i) * 6 * s;
    line(g, "#2c6b38", 4 * s, f.x, f.y + 40 * s, f.x + sway, f.y - 40 * s);
    for (let k = 0; k < 9; k++) { const w = (9 - k) * 1.5 * s, y = f.y - k * 9 * s + 8 * s, x = f.x + sway * (k / 9); disc(g, x - w * 0.5, y, 5 * s, f.c); disc(g, x + w * 0.5, y - 3 * s, 5 * s, f.c); }
  });
  for (let i = 0; i < 6; i++) bird(g, wrap(i * 260 + t * 46, 1700) - 50, 150 + ((i * 53) % 150) + Math.sin(t + i) * 10, 1.1, Math.sin(t * 6 + i), "#2b3a63");
}

export function araucarias(g, t) {
  sky(g, 0, H, ["#f7b97c", "#f3d9a6", "#9fc7a8", "#4c8a7c"]);
  disc(g, 1180, 250, 110, "#fff3cd");
  glow(g, 1180, 250, 330, "rgba(255,240,190,.55)");
  ridge(g, 520, 190, "#86a896", 81);
  ridge(g, 610, 140, "#5d8b7c", 83);
  alpha(g, 0.35, () => { for (let i = 0; i < 9; i++) oval(g, wrap(i * 230 + t * 14, 2000) - 200, 560 + (i % 3) * 36, 210, 28, "#fff6e4"); });
  ridge(g, 700, 90, "#3d6f62", 89);
  const tree = (x, y, h, c, k) => {
    line(g, "#4a2f24", h * 0.045, x, y, x, y - h);
    for (let i = 0; i < 6; i++) {
      const yy = y - h + i * h * 0.085, w = h * (0.13 + i * 0.05), s = Math.sin(t * 0.9 + k + i * 0.3) * 4;
      g.strokeStyle = c; g.lineWidth = h * 0.028; g.lineCap = "round"; g.beginPath();
      g.moveTo(x - w + s, yy - h * 0.035); g.quadraticCurveTo(x - w * 0.55, yy + h * 0.06, x, yy + h * 0.01); g.quadraticCurveTo(x + w * 0.55, yy + h * 0.06, x + w + s, yy - h * 0.035); g.stroke();
      for (const d of [-1, 1]) disc(g, x + d * w + s, yy - h * 0.04, h * 0.026, c);
    }
    oval(g, x, y - h - 4, h * 0.055, h * 0.04, c);
  };
  const R = rng(97);
  for (let i = 0; i < 15; i++) tree(R() * W, 720 + R() * 40, 170 + R() * 110, "#2c5a4c", i);
  poly(g, "#2f6a4d", [0, 760, 520, 730, 700, 800, 560, H, 0, H]);
  poly(g, "#2a5f46", [W, 750, 1100, 725, 900, 820, 1010, H, W, H]);
  poly(g, "#5fb6c2", [720, 735, 880, 735, 900, 820, 1010, H, 560, H, 700, 800]);
  for (let i = 0; i < 60; i++) { const p = wrap(R() + t * (0.08 + R() * 0.07), 1), y = 745 + p * 250, x = 800 + (R() - 0.5) * (130 + p * 290); alpha(g, 0.7, () => line(g, "#e9fdff", 2 + p * 4, x, y, x + (R() - 0.5) * 8, y + 8 + p * 26)); }
  for (const [x, y, h, k] of [[140, 930, 520, 1], [380, 850, 330, 2], [1450, 960, 560, 3], [1230, 860, 360, 4]]) tree(x, y, h, "#123b30", k);
  for (let i = 0; i < 70; i++) { const x = R() * W, y = 830 + R() * 165; if (x > 540 && x < 1020) continue; disc(g, x, y, 4 + R() * 5, ["#ffcf6b", "#ff8d6b", "#fff1d0"][i % 3]); }
  for (let i = 0; i < 8; i++) bird(g, wrap(i * 190 + t * 38, 1700) - 50, 140 + ((i * 71) % 180), 0.9, Math.sin(t * 6 + i), "#4a3b33");
  for (let i = 0; i < 40; i++) alpha(g, 0.8, () => disc(g, wrap(R() * W + Math.sin(t + i) * 30 + t * 12, W), wrap(R() * H + t * 22, H), 3 + R() * 3, "#ffe9a8"));
}

export function arrecife(g, t) {
  sky(g, 0, H, ["#37c2d8", "#1580b4", "#0b4a80", "#08244c"]);
  for (let i = 0; i < 9; i++) { const x = i * 200 + Math.sin(t * 0.5 + i) * 40; alpha(g, 0.09 + 0.03 * Math.sin(t + i), () => poly(g, "#d8fbff", [x, 0, x + 70, 0, x - 120, 860, x - 320, 860])); }
  const fish = (x, y, s, c, d, k) => {
    g.save(); g.translate(x, y); g.scale(d * s, s);
    const tail = Math.sin(t * 8 + k) * 7;
    poly(g, c, [-26, 0, -52, -20 + tail, -52, 20 + tail]);
    oval(g, 0, 0, 36, 22, c);
    poly(g, "rgba(255,255,255,.75)", [-6, -21, 6, -21, 2, 21, -10, 19]);
    disc(g, 18, -5, 6, "#fff"); disc(g, 20, -5, 3, "#10233f");
    g.restore();
  };
  const R = rng(101);
  const schools = [[260, 230, "#ffb13d", 1, 40], [1050, 330, "#ff6b6b", -1, 30], [620, 520, "#ffe25c", 1, 26]];
  for (const [bx, by, c, d, v] of schools) for (let i = 0; i < 11; i++) fish(wrap(bx + i * 62 + R() * 40 + t * v * d + 100, 1800) - 100, by + Math.sin(i * 1.7) * 55 + Math.sin(t * 1.4 + i) * 10, 0.55 + R() * 0.25, c, d, i);
  const tx = wrap(1180 + t * 22 + 150, 1900) - 150, ty = 180 + Math.sin(t * 0.8) * 24, flap = Math.sin(t * 2) * 0.35;
  for (const [ox, oy, a] of [[55, -44, -0.7], [55, 44, 0.7], [-55, -36, -2.3], [-55, 36, 2.3]]) oval(g, tx + ox * 1.3, ty + oy * 1.3, 66, 21, "#4f9f6e", a + (a > 0 ? flap : -flap));
  oval(g, tx + 112, ty, 36, 28, "#5fb37d"); disc(g, tx + 124, ty - 8, 5, "#10233f");
  oval(g, tx, ty, 100, 70, "#2f7350");
  for (let i = 0; i < 7; i++) disc(g, tx + (i ? Math.cos(i) * 52 : 0), ty + (i ? Math.sin(i) * 36 : 0), 21, "#8fc773");
  poly(g, "#e9c58a", [0, 870, 300, 825, 700, 890, 1100, 830, W, 870, W, H, 0, H]);
  for (let i = 0; i < 24; i++) {
    const x = 30 + i * 68 + R() * 30, h = 90 + R() * 170, c = ["#2fae7a", "#57c98a", "#1f8f78"][i % 3];
    g.strokeStyle = c; g.lineWidth = 13; g.lineCap = "round"; g.beginPath(); g.moveTo(x, 940);
    for (let k = 1; k <= 5; k++) g.lineTo(x + Math.sin(t * 1.6 + i + k * 0.9) * 6 * k + (k % 2 ? 12 : -12), 940 - (h * k) / 5);
    g.stroke();
  }
  const branch = (x, y, len, a, w, c, d) => {
    const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
    line(g, c, w, x, y, x2, y2);
    if (d > 0) { branch(x2, y2, len * 0.74, a - 0.55, w * 0.72, c, d - 1); branch(x2, y2, len * 0.74, a + 0.55, w * 0.72, c, d - 1); } else disc(g, x2, y2, w, c);
  };
  for (const [x, y, c] of [[180, 940, "#ff5d8f"], [640, 965, "#ff8a3d"], [980, 930, "#b56cff"], [1420, 945, "#ff5d5d"]]) branch(x, y, 76, -Math.PI / 2, 24, c, 3);
  for (const [x, y, r, c] of [[390, 930, 64, "#f4a6c9"], [820, 965, 78, "#ffd166"], [1220, 955, 58, "#6ee7d8"]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, Math.PI, TAU); g.fill(); for (let i = 0; i < 16; i++) disc(g, x + Math.cos(i * 2.1) * r * 0.65, y - Math.abs(Math.sin(i * 1.3)) * r * 0.8, 6, "rgba(255,255,255,.6)"); }
  for (let i = 0; i < 55; i++) { const x = R() * W + Math.sin(t * 2 + i) * 9, y = wrap(R() * H - t * (30 + R() * 45), H), r = 3 + R() * 9; g.strokeStyle = "rgba(225,252,255,.7)"; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
}

export function antartica(g, t) {
  sky(g, 0, 560, ["#2b4d94", "#7d9fd6", "#ffcfc4", "#ffe9c9"]);
  disc(g, 330, 380, 80, "#fff2d0"); glow(g, 330, 380, 260, "rgba(255,230,190,.6)");
  const R = rng(111);
  for (let i = 0; i < 7; i++) cloud(g, wrap(R() * 1900 + t * (7 + i), 1900) - 150, 50 + R() * 170, 0.7 + R() * 0.8, "#f3d9e8");
  for (const [x, y, w] of [[150, 330, 260], [700, 260, 330], [1240, 300, 300], [1560, 390, 220]]) { poly(g, "#dbe8ff", [x - w, 560, x - w * 0.3, y + 70, x, y, x + w * 0.4, y + 100, x + w, 560]); poly(g, "#a9c1ee", [x, y, x + w * 0.4, y + 100, x + w, 560, x + w * 0.1, 560]); }
  sky(g, 560, H, ["#3b7fb0", "#123a6b"]);
  for (let i = 0; i < 130; i++) { const y = 570 + R() * 420, x = wrap(R() * W + t * (5 + R() * 12), W); alpha(g, 0.35, () => line(g, ["#ffe0d0", "#bfe4ff"][i % 2], 3, x, y, x + 12 + R() * 40, y)); }
  const wx = 1120, wy = 690 + Math.sin(t * 0.9) * 18;
  oval(g, wx, wy + 30, 190, 62, "#1c2f57"); poly(g, "#1c2f57", [wx + 150, wy + 10, wx + 260, wy - 60, wx + 250, wy + 5, wx + 305, wy + 30, wx + 190, wy + 50]); disc(g, wx - 120, wy + 12, 8, "#fff");
  sky(g, wy + 46, wy + 100, ["rgba(46,104,156,.9)", "rgba(46,104,156,0)"]);
  for (let i = 0; i < 14; i++) { const p = wrap(t * 0.6 + i / 14, 1); alpha(g, 1 - p, () => disc(g, wx - 90 + Math.sin(i * 4) * p * 60, wy - 20 - p * 130 + p * p * 60, 7, "#e8f8ff")); }
  const floe = (x, y, w) => { const b = Math.sin(t * 1.3 + x) * 5; poly(g, "#f4f9ff", [x - w, y + b, x - w * 0.6, y - 34 + b, x + w * 0.7, y - 30 + b, x + w, y + b]); poly(g, "#a9c8ee", [x - w, y + b, x + w, y + b, x + w * 0.75, y + 44 + b, x - w * 0.7, y + 40 + b]); return b; };
  const penguin = (x, y, s, k) => {
    g.save(); g.translate(x, y); g.rotate(Math.sin(t * 3 + k) * 0.08); g.scale(s, s);
    oval(g, 0, -52, 34, 54, "#1d2540"); oval(g, 0, -42, 23, 40, "#fff8ee");
    oval(g, -34, -52, 9, 32, "#1d2540", 0.3 + Math.sin(t * 5 + k) * 0.2); oval(g, 34, -52, 9, 32, "#1d2540", -0.3 - Math.sin(t * 5 + k) * 0.2);
    disc(g, -10, -80, 7, "#fff"); disc(g, 10, -80, 7, "#fff"); disc(g, -9, -80, 3.5, "#141a2e"); disc(g, 9, -80, 3.5, "#141a2e");
    poly(g, "#ffa53b", [-9, -68, 9, -68, 0, -54]); oval(g, -14, 2, 14, 6, "#ffa53b"); oval(g, 14, 2, 14, 6, "#ffa53b");
    g.restore();
  };
  let b = floe(330, 870, 300); penguin(170, 838 + b, 1.15, 1); penguin(300, 836 + b, 1.5, 2); penguin(440, 838 + b, 0.95, 3);
  b = floe(1300, 920, 250); penguin(1230, 888 + b, 1.3, 4); penguin(1390, 890 + b, 0.85, 5);
  b = floe(780, 965, 160); penguin(780, 933 + b, 1.05, 6);
  for (let i = 0; i < 150; i++) alpha(g, 0.85, () => disc(g, wrap(R() * W + Math.sin(t + i) * 24, W), wrap(R() * H + t * (18 + R() * 30), H), 1.5 + R() * 3.5, "#fff"));
}

export function globos(g, t) {
  sky(g, 0, 640, ["#5a6fd0", "#b893d6", "#ffc59a", "#ffe6b0"]);
  disc(g, 800, 560, 130, "#fff0b0"); glow(g, 800, 560, 420, "rgba(255,225,160,.55)");
  const R = rng(121);
  for (let i = 0; i < 7; i++) cloud(g, wrap(R() * 1900 + t * (8 + i), 1900) - 150, 60 + R() * 250, 0.6 + R(), i % 2 ? "#ffe0d8" : "#f4c4d6");
  ridge(g, 640, 150, "#8b78ad", 123);
  ridge(g, 700, 90, "#6f8f77", 127);
  const fields = ["#8fbf52", "#d9b84a", "#6fa84a", "#c98a45", "#a8c964", "#b8734a"];
  for (let row = 0; row < 6; row++) {
    const y = 705 + row * 52, y2 = y + 56;
    for (let col = -2; col < 11; col++) poly(g, fields[Math.floor(R() * 6)], [col * 180 + row * 34, y, (col + 1) * 180 + row * 34, y, (col + 1) * 180 + row * 34 + 34, y2, col * 180 + row * 34 + 34, y2]);
    for (let i = 0; i < 9; i++) { const x = R() * W; disc(g, x, y + 6, 13 + row * 2, "#3f6b3f"); disc(g, x + 10 + row, y + 12, 9 + row, "#4f7f46"); }
  }
  const balloon = (x, y, s, a, b, k) => {
    g.save(); g.translate(x + Math.sin(t * 0.4 + k) * 18, y + Math.sin(t * 0.7 + k * 2) * 16); g.scale(s, s);
    const shape = () => { g.beginPath(); g.moveTo(0, 96); g.bezierCurveTo(-128, 30, -108, -112, 0, -112); g.bezierCurveTo(108, -112, 128, 30, 0, 96); g.closePath(); };
    shape(); g.fillStyle = a; g.fill();
    g.save(); shape(); g.clip(); for (const w of [72, 30]) oval(g, 0, -8, w, 120, w > 50 ? b : a); oval(g, 0, -8, 10, 120, b); alpha(g, 0.18, () => oval(g, 60, 0, 60, 130, "#2a1b4a")); g.restore();
    line(g, "#4a3550", 3, -22, 88, -16, 130); line(g, "#4a3550", 3, 22, 88, 16, 130);
    glow(g, 0, 108, 26 + Math.sin(t * 9 + k) * 6, "rgba(255,190,60,.95)");
    g.fillStyle = "#8a5a36"; g.fillRect(-20, 128, 40, 28); g.fillStyle = "#6e4429"; g.fillRect(-23, 128, 46, 7);
    g.restore();
  };
  [[1290, 300, 1.55, "#e4574b", "#fff1d6"], [330, 250, 1.3, "#2f9fb8", "#ffd45c"], [790, 210, 1, "#8c5fc7", "#ffb3c7"], [560, 470, 0.66, "#f0a33c", "#7a3f8f"], [1050, 460, 0.55, "#3fae7c", "#f7f0d8"], [120, 520, 0.5, "#ee6f91", "#fff1d6"], [1510, 540, 0.45, "#f4d35e", "#e4574b"]].forEach(([x, y, s, a, b], k) => balloon(x, y, s, a, b, k));
  for (let i = 0; i < 9; i++) bird(g, wrap(i * 90 + t * 40, 1700) - 50, 90 + (i % 3) * 34 + i * 5, 0.8, Math.sin(t * 6 + i), "#4a3550");
}

export function cosmos(g, t) {
  sky(g, 0, H, ["#0a0822", "#1d1245", "#3a1c63", "#150d36"]);
  for (const [x, y, r, c] of [[300, 300, 420, "rgba(190,70,200,.35)"], [1150, 620, 500, "rgba(60,140,230,.30)"], [900, 120, 330, "rgba(255,130,110,.22)"]]) glow(g, x, y, r, c);
  const R = rng(131);
  for (let i = 0; i < 520; i++) { const x = R() * W, y = R() * H, r = R() * 2.4 + 0.5; alpha(g, 0.55 + 0.45 * Math.sin(t * 2.5 + i), () => disc(g, x, y, r, ["#fff", "#cfe4ff", "#ffe6c4"][i % 3])); }
  const planet = (x, y, r, c, band, k) => {
    glow(g, x, y, r * 1.7, "rgba(255,255,255,.14)");
    disc(g, x, y, r, c);
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip();
    for (let i = -3; i <= 3; i++) alpha(g, 0.55, () => oval(g, x + Math.sin(t * 0.3 + i + k) * r * 0.25, y + i * r * 0.28, r * 1.3, r * 0.07 + (i % 2 ? 4 : 0), band, -0.18));
    alpha(g, 0.4, () => disc(g, x + r * 0.55, y + r * 0.45, r * 1.05, "#0b0620"));
    g.restore();
  };
  const ring = (from, to) => { for (let i = 0; i < 4; i++) { g.strokeStyle = ["#ffd9a0", "#f2a7c0", "#a9d8ff", "#ffe9c9"][i]; g.lineWidth = 12 - i * 2; g.beginPath(); g.ellipse(430, 600, 330 + i * 24, 82 + i * 7, -0.28, from, to); g.stroke(); } };
  ring(Math.PI, TAU); planet(430, 600, 215, "#e8895a", "#ffd08a", 1); ring(0, Math.PI);
  planet(1260, 270, 150, "#3fa7c9", "#b6f0e0", 2);
  planet(930, 840, 92, "#a45fd0", "#f0b8ff", 3);
  planet(1500, 800, 190, "#c2476b", "#ff9c8a", 4);
  disc(g, 1260 + Math.cos(t * 0.6) * 240, 270 + Math.sin(t * 0.6) * 90, 30, "#d9d4ee");
  disc(g, 110, 130, 56, "#d5cde6"); disc(g, 92, 112, 13, "#b4aacb"); disc(g, 128, 150, 17, "#b4aacb");
  g.save(); g.translate(830 + Math.sin(t * 0.8) * 30, 350 + Math.cos(t * 0.9) * 22); g.rotate(0.75 + Math.sin(t * 0.8) * 0.06); g.scale(1.25, 1.25);
  const f = 46 + Math.sin(t * 22) * 14;
  poly(g, "#ff8a3d", [-26, 74, 0, 90 + f, 26, 74]); poly(g, "#ffe25c", [-14, 74, 0, 80 + f * 0.55, 14, 74]);
  poly(g, "#e4574b", [-38, 20, -72, 82, -34, 68]); poly(g, "#e4574b", [38, 20, 72, 82, 34, 68]);
  g.fillStyle = "#f4f0ff"; g.beginPath(); g.moveTo(0, -112); g.bezierCurveTo(54, -62, 52, 30, 32, 76); g.lineTo(-32, 76); g.bezierCurveTo(-52, 30, -54, -62, 0, -112); g.fill();
  poly(g, "#e4574b", [0, -112, 27, -76, -27, -76]);
  disc(g, 0, -34, 25, "#8c7bb8"); disc(g, 0, -34, 18, "#8fe4f4"); disc(g, -6, -41, 6, "#fff");
  g.restore();
  for (let i = 0; i < 4; i++) { const p = wrap(t * 0.22 + i * 0.27 + 0.2, 1), x = 1650 - p * 1100 - i * 90, y = -40 + p * 620 + i * 60; const G = g.createLinearGradient(x, y, x + 150, y - 84); G.addColorStop(0, "#fff"); G.addColorStop(1, "rgba(255,255,255,0)"); line(g, G, 5, x, y, x + 150, y - 84); disc(g, x, y, 6, "#fff"); }
}

export function parque(g, t) {
  sky(g, 0, H, ["#1b1c55", "#5b3a86", "#d46a8c", "#ffb27c"]);
  const R = rng(141);
  for (let i = 0; i < 160; i++) alpha(g, 0.4 + 0.5 * Math.sin(t * 2 + i), () => disc(g, R() * W, R() * 380, R() * 2.2 + 0.5, "#fff"));
  for (let i = 0; i < 6; i++) cloud(g, wrap(R() * 1900 + t * (8 + i), 1900) - 150, 90 + R() * 260, 0.7 + R(), "#9a5f99");
  ridge(g, 760, 80, "#4b2f66", 143);
  const cx = 470, cy = 450, r = 320, a0 = t * 0.18;
  line(g, "#2c2152", 24, cx - 190, 860, cx, cy, cx + 190, 860);
  g.strokeStyle = "#ffd9f0"; g.lineWidth = 9; for (const k of [1, 0.82]) { g.beginPath(); g.arc(cx, cy, r * k, 0, TAU); g.stroke(); }
  const colors = ["#ff6b6b", "#ffd45c", "#57d6b0", "#6fc3ff", "#c58bff", "#ff8fc0"];
  for (let i = 0; i < 12; i++) {
    const a = a0 + (i * TAU) / 12, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    line(g, "#e9c4e6", 4, cx, cy, x, y);
    poly(g, colors[i % 6], [x - 34, y + 14, x + 34, y + 14, x + 24, y + 56, x - 24, y + 56]);
    g.fillStyle = colors[i % 6]; g.beginPath(); g.arc(x, y + 8, 36, Math.PI, TAU); g.fill();
    g.fillStyle = "#fff3c4"; g.fillRect(x - 24, y + 16, 48, 14);
  }
  for (let i = 0; i < 36; i++) { const a = a0 + (i * TAU) / 36; disc(g, cx + Math.cos(a) * r * 0.91, cy + Math.sin(a) * r * 0.91, 6, Math.sin(t * 6 + i) > 0 ? "#fff6b0" : "#ff9fd0"); }
  disc(g, cx, cy, 34, "#ffd45c"); disc(g, cx, cy, 15, "#c2456b");
  const track = (x) => 560 + Math.sin((x - 800) / 120) * 120 + Math.sin((x - 800) / 57) * 30;
  for (let x = 860; x <= W; x += 52) line(g, "#3a2a62", 7, x, track(x), x, 860);
  g.strokeStyle = "#ffd45c"; g.lineWidth = 12; g.beginPath(); for (let x = 830; x <= W + 20; x += 12) x === 830 ? g.moveTo(x, track(x)) : g.lineTo(x, track(x)); g.stroke();
  for (let i = 0; i < 4; i++) { const x = 830 + wrap(t * 150 + 250 - i * 68, 900), y = track(x), ang = Math.atan2(track(x + 6) - track(x - 6), 12); g.save(); g.translate(x, y); g.rotate(ang); disc(g, -11, -47, 12, "#ffd9b8"); disc(g, 15, -47, 12, "#c98a64"); g.fillStyle = colors[i]; g.fillRect(-30, -40, 60, 32); disc(g, -18, -6, 9, "#1c1440"); disc(g, 18, -6, 9, "#1c1440"); g.restore(); }
  poly(g, "#352457", [0, 850, W, 830, W, H, 0, H]);
  const tent = (x, y, w, h, c) => { for (let i = 0; i < 8; i++) { const a = x - w / 2 + (i * w) / 8; poly(g, i % 2 ? "#fff3e0" : c, [x, y - h - 80, a, y - h, a + w / 8, y - h]); g.fillStyle = i % 2 ? "#f1dcc8" : c; g.fillRect(a, y - h, w / 8 + 0.5, h); disc(g, a + w / 16, y - h, w / 16, i % 2 ? "#fff3e0" : c); } poly(g, "#4a2440", [x - w * 0.12, y, x, y - h * 0.75, x + w * 0.12, y]); line(g, "#2c2152", 5, x, y - h - 80, x, y - h - 135); poly(g, "#ffd45c", [x, y - h - 135, x + 52, y - h - 122 + Math.sin(t * 5) * 6, x, y - h - 108]); };
  tent(930, 940, 300, 140, "#e4574b"); tent(1360, 965, 250, 120, "#3f8fc4"); tent(170, 970, 210, 100, "#8c5fc7");
  for (let row = 0; row < 2; row++) for (let i = 0; i < 40; i++) { const x = i * 42, y = 700 + row * 190 + Math.sin((i % 10) / 9 * Math.PI) * 34; if (row === 1 && (x < 320 || x > 700)) continue; line(g, "#2c2152", 2, x, y, x + 42, 700 + row * 190 + Math.sin(((i + 1) % 10) / 9 * Math.PI) * 34); if (row === 1) { glow(g, x, y + 8, 18, "rgba(255,240,170,.7)"); disc(g, x, y + 8, 6, colors[(i + Math.floor(t * 3)) % 6]); } }
  for (let i = 0; i < 9; i++) { const x = 590 + R() * 200 + Math.sin(t + i) * 14, y = wrap(900 - R() * 700 - t * (25 + i * 3), 1000); line(g, "#f7dcee", 2, x, y + 30, x + Math.sin(t * 2 + i) * 9, y + 90); oval(g, x, y, 25, 31, colors[i % 6]); disc(g, x - 8, y - 10, 6, "rgba(255,255,255,.7)"); }
}

export function faro(g, t) {
  sky(g, 0, 660, ["#121a42", "#2f3c74", "#8a5c8f", "#f09a7a"]);
  const R = rng(151);
  for (let i = 0; i < 220; i++) alpha(g, 0.45 + 0.45 * Math.sin(t * 2 + i), () => disc(g, R() * W, R() * 330, R() * 2 + 0.5, "#fff"));
  disc(g, 260, 190, 66, "#fdeec9"); disc(g, 290, 170, 60, "#252f62");
  for (let i = 0; i < 9; i++) cloud(g, wrap(R() * 1900 + t * (10 + i), 1900) - 150, 130 + R() * 320, 0.8 + R() * 1.1, i % 2 ? "#4a4580" : "#64507f");
  const lx = 1180, ly = 266, ang = t * 0.7 + 3.3;
  for (const d of [0, Math.PI]) { const k = Math.cos(ang + d), len = 1150 * Math.abs(k), s = Math.sign(k) || 1; const G = g.createLinearGradient(lx, ly, lx + s * len, ly); G.addColorStop(0, "rgba(255,240,180,.55)"); G.addColorStop(1, "rgba(255,240,180,0)"); poly(g, G, [lx, ly - 14, lx + s * len, ly - 110, lx + s * len, ly + 90, lx, ly + 14]); }
  sky(g, 640, H, ["#41609a", "#0e1d44"]);
  const boatX = wrap(420 + t * 18, 1800) - 100, bob = Math.sin(t * 1.8) * 7;
  g.save(); g.translate(boatX, 700 + bob); g.rotate(Math.sin(t * 1.8) * 0.05); poly(g, "#c2453f", [-90, 0, 90, 0, 62, 36, -66, 36]); line(g, "#2a1d38", 6, 0, 0, 0, -130); poly(g, "#fdf3e0", [7, -126, 7, -14, 82, -14]); poly(g, "#e8d3c4", [-9, -106, -9, -14, -62, -14]); disc(g, 0, -134, 6, "#ffe25c"); g.restore();
  for (let row = 0; row < 7; row++) {
    const y = 720 + row * 44, c = ["#33528c", "#2c4880", "#253f73", "#1f3666", "#192e59", "#14264c", "#0f1e40"][row];
    g.fillStyle = c; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y);
    for (let x = 0; x <= W; x += 80) g.quadraticCurveTo(x + 40, y - 30 + Math.sin(x / 190 + t * 2 + row) * 12, x + 80, y + Math.sin((x + 80) / 130 + t * 1.6 + row) * 9);
    g.lineTo(W, H); g.fill();
    for (let i = 0; i < 16; i++) { const x = wrap(R() * W + t * (12 + row * 4), W); alpha(g, 0.5, () => line(g, "#cfe0ff", 3, x, y + 6, x + 16 + R() * 26, y + 6)); }
  }
  poly(g, "#2a2140", [880, H, 960, 800, 1050, 700, 1120, 640, 1280, 630, 1360, 720, 1480, 750, 1540, 880, W, 920, W, H]);
  poly(g, "#3d3157", [1050, 700, 1120, 640, 1200, 700, 1130, 860, 960, 800]);
  poly(g, "#f4ede2", [lx - 72, 650, lx - 44, 310, lx + 44, 310, lx + 72, 650]);
  for (const [y0, y1] of [[370, 440], [510, 580]]) { const w = (y) => 44 + ((y - 310) / 340) * 28; poly(g, "#d0453f", [lx - w(y0), y0, lx + w(y0), y0, lx + w(y1), y1, lx - w(y1), y1]); }
  g.fillStyle = "#2a2140"; g.fillRect(lx - 62, 296, 124, 18); g.fillRect(lx - 16, 590, 32, 60);
  g.fillStyle = "#ffe58a"; g.fillRect(lx - 34, 234, 68, 62); g.fillStyle = "#2a2140"; for (const x of [-12, 10]) g.fillRect(lx + x, 234, 4, 62);
  poly(g, "#d0453f", [lx - 48, 236, lx, 186, lx + 48, 236]); disc(g, lx, 184, 9, "#2a2140");
  glow(g, lx, ly, 90 + Math.sin(t * 3) * 14, "rgba(255,236,150,.8)");
  g.fillStyle = "#8c4a4a"; g.fillRect(1270, 560, 150, 80); poly(g, "#5a2f48", [1255, 565, 1345, 505, 1435, 565]); for (const x of [1292, 1370]) { g.fillStyle = "#ffd36b"; g.fillRect(x, 585, 30, 30); }
  for (let i = 0; i < 34; i++) { const p = wrap(t * 0.7 + i * 0.13, 1); alpha(g, (1 - p) * 0.9, () => disc(g, 930 + i * 19 + Math.sin(i) * 20, 920 - (i % 5) * 26 - p * 46, 3 + (i % 4) * 2, "#eaf6ff")); }
  for (let i = 0; i < 6; i++) bird(g, wrap(i * 270 + t * 52, 1700) - 50, 380 + ((i * 61) % 160), 1, Math.sin(t * 5 + i), "#f3e6ee");
}

export function fiesta(g, t) {
  sky(g, 0, H, ["#0b0f2e", "#1c1d52", "#43276a", "#7d3b6e"]);
  const R = rng(161);
  for (let i = 0; i < 220; i++) alpha(g, 0.45 + 0.45 * Math.sin(t * 2 + i), () => disc(g, R() * W, R() * 480, R() * 2 + 0.4, "#fff"));
  const colors = ["#ff6b81", "#ffd45c", "#5ce1c4", "#6fc3ff", "#c58bff", "#ffa25c"];
  [[260, 200, 150], [640, 300, 115], [950, 160, 170], [1330, 260, 140], [460, 110, 90], [1150, 380, 85], [1500, 110, 80]].forEach(([x, y, r], k) => {
    const p = wrap(t * 0.35 + 0.72 + k * 0.19, 1), c = colors[k % 6];
    if (p < 0.16) { const q = p / 0.16; line(g, c, 5, x, 640 - (640 - y) * q + 46, x, 640 - (640 - y) * q); return; }
    const q = Math.min(1, (p - 0.16) / 0.6), e = 1 - (1 - q) ** 3;
    alpha(g, p > 0.82 ? (1 - p) / 0.18 : 1, () => {
      glow(g, x, y, r * 1.2, c + "55");
      for (let i = 0; i < 28; i++) { const a = (i * TAU) / 28, d = r * e * (i % 2 ? 1 : 0.68), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d + q * q * 30; line(g, c, 4, x + Math.cos(a) * d * 0.62, y + Math.sin(a) * d * 0.62 + q * q * 18, px, py); disc(g, px, py, 5, "#fff5d8"); }
    });
  });
  for (const [x, y, w] of [[140, 430, 330], [560, 390, 380], [1010, 420, 400], [1450, 400, 340]]) { poly(g, "#2c2560", [x - w, 700, x, y, x + w, 700]); poly(g, "#c9c4ee", [x, y, x + w * 0.2, y + (700 - y) * 0.2, x + w * 0.05, y + (700 - y) * 0.16, x - w * 0.08, y + (700 - y) * 0.24, x - w * 0.2, y + (700 - y) * 0.2]); }
  const skyline = (base, min, max, body, seed) => {
    const S = rng(seed);
    for (let x = -10; x < W; ) {
      const w = 60 + S() * 90, h = min + S() * (max - min);
      g.fillStyle = body; g.fillRect(x, base - h, w, h + 200);
      for (let yy = base - h + 16; yy < base - 14; yy += 30) for (let xx = x + 11; xx < x + w - 18; xx += 24) { const on = S(); if (on < 0.5) { g.fillStyle = on < 0.04 && Math.sin(t * 2 + xx + yy) > 0 ? "#6fc3ff" : "#ffd97a"; g.fillRect(xx, yy, 11, 15); } }
      if (S() < 0.3) { line(g, body, 5, x + w / 2, base - h, x + w / 2, base - h - 34); disc(g, x + w / 2, base - h - 36, 5, Math.sin(t * 3 + x) > 0 ? "#ff5d6c" : "#5a2a46"); }
      x += w + 6;
    }
  };
  skyline(720, 90, 220, "#241d4d", 163);
  g.fillStyle = "#1a1440"; g.fillRect(1020, 340, 76, 420); g.fillRect(1035, 300, 46, 40); for (let y = 356; y < 700; y += 24) { g.fillStyle = `hsl(${(y + t * 90) % 360} 80% 70%)`; g.fillRect(1032, y, 52, 7); }
  skyline(820, 70, 190, "#140f33", 167);
  g.fillStyle = "#0d0a24"; g.fillRect(0, 820, W, 180);
  g.fillStyle = "#2a2450"; g.fillRect(0, 862, W, 100);
  for (let x = 0; x < W; x += 110) { g.fillStyle = "#c9c4ee"; g.fillRect(x + 20, 908, 56, 7); }
  for (let i = 0; i < 12; i++) { const dir = i % 2 ? 1 : -1, x = wrap(R() * 1900 + dir * t * (120 + R() * 90), 1900) - 150, y = dir > 0 ? 942 : 888, c = colors[i % 6]; alpha(g, 0.4, () => line(g, dir > 0 ? "#ff5d6c" : "#fff0b0", 7, x - dir * 46, y, x - dir * 150, y)); g.fillStyle = c; g.fillRect(x - 46, y - 14, 92, 26); g.fillRect(x - 24, y - 32, 50, 20); disc(g, x - 26, y + 14, 10, "#05040f"); disc(g, x + 26, y + 14, 10, "#05040f"); disc(g, x + dir * 45, y - 2, 5, "#fff6c8"); }
  for (let i = 0; i < 17; i++) { const x = i * 100 + 30; line(g, "#4b4385", 5, x, 860, x, 790); glow(g, x, 790, 34, "rgba(255,225,140,.75)"); disc(g, x, 790, 7, "#fff1b8"); }
}
