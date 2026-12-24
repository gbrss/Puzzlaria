// Stickers de Puzzlaria: una pieza con cara, dibujada en un lienzo de 240×240.
import { piecePath } from "./board.js";
import { STICKERS } from "../../shared/reactions.js";

const TAU = Math.PI * 2;
const INK = "#2a1c33";

const dot = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
const line = (g, points, width = 6, color = INK) => {
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.lineWidth = width;
  g.strokeStyle = color;
  g.lineCap = g.lineJoin = "round";
  g.stroke();
};
const curve = (g, x0, y0, cx, cy, x1, y1, width = 6, color = INK) => {
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.lineWidth = width;
  g.strokeStyle = color;
  g.lineCap = "round";
  g.stroke();
};
function heart(g, x, y, s, fill) {
  g.beginPath();
  g.moveTo(x, y + s);
  g.bezierCurveTo(x - s * 1.6, y - s * 0.1, x - s * 0.8, y - s * 1.3, x, y - s * 0.4);
  g.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.6, y - s * 0.1, x, y + s);
  g.fillStyle = fill;
  g.fill();
}
function star(g, x, y, r, fill, turn = 0) {
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = turn + (i * TAU) / 8, k = i % 2 ? r * 0.4 : r;
    g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k);
  }
  g.fillStyle = fill;
  g.fill();
}
function drop(g, x, y, s, fill = "#7fd4ff") {
  g.beginPath();
  g.moveTo(x, y - s * 1.7);
  g.quadraticCurveTo(x + s, y - s * 0.4, x + s, y);
  g.arc(x, y, s, 0, Math.PI);
  g.quadraticCurveTo(x - s, y - s * 0.4, x, y - s * 1.7);
  g.fillStyle = fill;
  g.fill();
}
function words(g, text, x, y, size, fill = "#fff6dd") {
  g.font = `800 ${size}px "Fraunces Variable", Georgia, serif`;
  const width = g.measureText(text).width;
  if (width > 220) g.font = `800 ${(size * 220) / width}px "Fraunces Variable", Georgia, serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  g.lineWidth = 10;
  g.strokeStyle = INK;
  g.strokeText(text, x, y);
  g.fillStyle = fill;
  g.fillText(text, x, y);
}

const body = piecePath(100, 100, 1, 1, -1, -1);

/** La mascota: cuerpo con borde de sticker, mejillas, ojos y boca. */
function piece(g, { x = 120, y = 112, tilt = 0, squash = 0, colors, eyes, mouth, t }) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(1 + squash, 1 - squash);
  g.save();
  g.shadowColor = "rgba(0,0,0,.45)";
  g.shadowBlur = 16;
  g.shadowOffsetY = 8;
  g.lineJoin = "round";
  g.lineWidth = 14;
  g.strokeStyle = "#fff";
  g.stroke(body);
  g.restore();
  const fill = g.createLinearGradient(-50, -70, 40, 60);
  fill.addColorStop(0, colors[0]);
  fill.addColorStop(1, colors[1]);
  g.fillStyle = fill;
  g.fill(body);
  g.lineWidth = 2;
  g.strokeStyle = "rgba(0,0,0,.25)";
  g.stroke(body);

  g.globalAlpha = 0.45;
  dot(g, -31, 8, 9, "#ff4f7b");
  dot(g, 31, 8, 9, "#ff4f7b");
  g.globalAlpha = 1;

  const blink = t % 3.2 > 3.05;
  for (const side of [-1, 1]) {
    const ex = side * 19, ey = -9;
    if (eyes === "open" && !blink) {
      dot(g, ex, ey, 9, INK);
      dot(g, ex + 3, ey - 3, 3.2, "#fff");
    } else if (eyes === "happy") curve(g, ex - 9, ey + 3, ex, ey - 12, ex + 9, ey + 3);
    else if (eyes === "love") heart(g, ex, ey, 9 + Math.sin(t * 9) * 1.5, "#e8234f");
    else if (eyes === "dizzy") {
      line(g, [[ex - 7, ey - 7], [ex + 7, ey + 7]]);
      line(g, [[ex + 7, ey - 7], [ex - 7, ey + 7]]);
    } else if (eyes === "laugh") line(g, [[ex - side * 8, ey - 8], [ex + side * 6, ey - 1], [ex - side * 8, ey + 5]]);
    else if (eyes === "worried") {
      dot(g, ex, ey + 1, 7.5, INK);
      dot(g, ex + 2, ey - 2, 3, "#fff");
      line(g, [[ex - side * 11, ey - 19], [ex + side * 8, ey - 13]], 4.5);
    } else curve(g, ex - 9, ey, ex, ey + 9, ex + 9, ey); // cerrados
  }

  if (mouth === "smile") curve(g, -16, 14, 0, 33, 16, 14);
  else if (mouth === "open" || mouth === "big") {
    const h = mouth === "big" ? 24 + Math.sin(t * 18) * 4 : 17;
    g.beginPath();
    g.moveTo(-19, 12);
    g.quadraticCurveTo(0, 13, 19, 12);
    g.bezierCurveTo(16, 12 + h * 1.35, -16, 12 + h * 1.35, -19, 12);
    g.fillStyle = INK;
    g.fill();
    g.save();
    g.clip();
    dot(g, 0, 14 + h, 11, "#ff6b81");
    g.restore();
  } else if (mouth === "o") dot(g, 0, 22, 7 + Math.sin(t * 2.4) * 2.5, INK);
  else if (mouth === "wavy") line(g, [[-15, 22], [-8, 17], [0, 23], [8, 17], [15, 22]], 5);
  g.restore();
}

/** Manito de la mascota: palma y dedos, con el mismo borde blanco de sticker. */
function hand(g, color, [px, py, r], fingers) {
  dot(g, px, py, r + 5, "#fff");
  for (const [x0, y0, x1, y1, w] of fingers) line(g, [[x0, y0], [x1, y1]], w + 10, "#fff");
  dot(g, px, py, r, color);
  for (const [x0, y0, x1, y1, w] of fingers) line(g, [[x0, y0], [x1, y1]], w, color);
}

const art = {
  buena(g, t) {
    const up = Math.sin(t * 5) * 5;
    piece(g, { colors: ["#8ff0d2", "#26b497"], eyes: "happy", mouth: "smile", t, x: 108, tilt: -0.08, y: 112 + up * 0.4 });
    const y = 118 + up;
    hand(g, "#4fd1b3", [188, y, 16], [[182, y - 8, 186, y - 36, 13]]);
    for (let i = 0; i < 3; i++) curve(g, 186, y - 5 + i * 8, 196, y - 7 + i * 8, 203, y - 5 + i * 8, 2.5, "#1b7a66");
    for (const [x, y, k] of [[46, 52, 0], [200, 46, 2], [36, 150, 4]]) star(g, x, y, 11 + Math.sin(t * 6 + k) * 5, "#ffd98a", t);
  },
  vamos(g, t) {
    for (let i = 0; i < 4; i++) {
      const x = 62 - ((t * 110 + i * 31) % 58);
      line(g, [[x, 64 + i * 28], [x + 26, 64 + i * 28]], 7, "#ffd98a");
    }
    const hop = Math.abs(Math.sin(t * 8));
    piece(g, { colors: ["#ffd07a", "#f08a2e"], eyes: "open", mouth: "open", t, x: 134, y: 120 - hop * 16, tilt: 0.18, squash: (1 - hop) * 0.07 });
  },
  ayuda(g, t) {
    piece(g, { colors: ["#a9d8ff", "#4b8fe0"], eyes: "worried", mouth: "wavy", t, tilt: Math.sin(t * 3) * 0.05 });
    g.save();
    g.translate(42, 96);
    g.rotate(Math.sin(t * 10) * 0.35 - 0.25);
    hand(g, "#6fb0f0", [0, -12, 13], [[-9, -18, -14, -36, 8], [-2, -21, -3, -42, 8], [6, -20, 9, -40, 8], [11, -15, 18, -30, 8], [-10, -8, -21, -16, 8]]);
    g.restore();
    drop(g, 184, 62 + ((t * 30) % 22), 9);
    words(g, "?", 190, 36 + Math.sin(t * 4) * 4, 46, "#ffd98a");
  },
  amor(g, t) {
    for (let i = 0; i < 6; i++) {
      const k = (t * 0.55 + i / 6) % 1;
      g.globalAlpha = 1 - k;
      heart(g, 36 + ((i * 67) % 172) + Math.sin(k * 8 + i) * 8, 170 - k * 150, 8 + (i % 3) * 3, "#ff5c7c");
    }
    g.globalAlpha = 1;
    const beat = Math.max(0, Math.sin(t * 7)) * 0.06;
    piece(g, { colors: ["#ffb3c7", "#ee5d86"], eyes: "love", mouth: "smile", t, squash: -beat });
  },
  fiesta(g, t) {
    const colors = ["#f2b84b", "#ff6b81", "#5ce1c4", "#6fc3ff", "#c58bff"];
    for (let i = 0; i < 26; i++) {
      const k = (t * 0.45 + ((i * 0.137) % 1)) % 1;
      g.save();
      g.translate(20 + ((i * 53) % 200), 10 + k * 170);
      g.rotate(t * 4 + i);
      g.fillStyle = colors[i % 5];
      g.fillRect(-5, -2.5, 10, 5);
      g.restore();
    }
    const hop = Math.abs(Math.sin(t * 6)) * 10;
    piece(g, { colors: ["#dcb8ff", "#9253e0"], eyes: "happy", mouth: "open", t, y: 120 - hop });
    g.save();
    g.translate(128, 40 - hop);
    g.rotate(0.24);
    g.beginPath();
    g.moveTo(-22, 20);
    g.lineTo(2, -30);
    g.lineTo(24, 20);
    g.closePath();
    g.fillStyle = "#ffd98a";
    g.fill();
    g.lineWidth = 5;
    g.strokeStyle = "#fff";
    g.stroke();
    line(g, [[-12, 4], [15, 4]], 6, "#ff6b81");
    dot(g, 2, -32, 8, "#ff6b81");
    g.restore();
  },
  risa(g, t) {
    const shake = Math.sin(t * 22);
    piece(g, { colors: ["#ffe58a", "#f2ae24"], eyes: "laugh", mouth: "big", t, x: 120 + shake * 3, tilt: Math.sin(t * 6) * 0.12 });
    for (const side of [-1, 1]) {
      const k = (t * 1.6) % 1;
      g.globalAlpha = 1 - k;
      drop(g, 120 + side * (58 + k * 36), 100 + k * k * 50, 8);
      g.globalAlpha = 1;
    }
  },
  ups(g, t) {
    piece(g, { colors: ["#ffc7a8", "#ee7a57"], eyes: "dizzy", mouth: "o", t, tilt: Math.sin(t * 2.6) * 0.16 });
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + (i * TAU) / 3;
      star(g, 120 + Math.cos(a) * 64, 40 + Math.sin(a) * 15, 11, "#ffd98a", a);
    }
  },
  dormido(g, t) {
    const breathe = Math.sin(t * 2) * 0.035;
    piece(g, { colors: ["#c3c7f5", "#7276c9"], eyes: "closed", mouth: "o", t, tilt: -0.14, squash: breathe });
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.45 + i / 3) % 1;
      g.globalAlpha = Math.sin(k * Math.PI);
      words(g, "z", 172 + k * 34 + Math.sin(k * 6) * 5, 72 - k * 58, 24 + k * 24, "#cfe6ff");
    }
    g.globalAlpha = 1;
  },
  apurate(g, t) {
    piece(g, { colors: ["#ff9d9d", "#dd4257"], eyes: "open", mouth: "open", t, x: 98, tilt: Math.sin(t * 16) * 0.05 });
    const x = 186, y = 72, ring = Math.sin(t * 30) * 0.12;
    g.save();
    g.translate(x, y);
    g.rotate(ring);
    for (const side of [-1, 1]) dot(g, side * 22, -26, 10, "#ffd98a");
    dot(g, 0, 0, 35, "#fff");
    dot(g, 0, 0, 27, "#ffd98a");
    dot(g, 0, 0, 21, "#fff8e6");
    line(g, [[0, 0], [0, -15]], 4.5);
    line(g, [[0, 0], [Math.cos(t * 6) * 15, Math.sin(t * 6) * 15]], 3.5, "#dd4257");
    g.restore();
  },
};

/** Dibuja el sticker en el instante t (segundos). */
export function drawSticker(g, id, t) {
  g.clearRect(0, 0, 240, 240);
  g.save();
  art[id](g, t);
  words(g, STICKERS[id], 120, 212, 34);
  g.restore();
}

/** Crea un lienzo con el sticker; con animate = true se mueve hasta que sale de la página. */
export function stickerCanvas(id, size, animate = false) {
  const canvas = document.createElement("canvas");
  const k = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.height = Math.round(size * k);
  canvas.style.width = canvas.style.height = size + "px";
  const g = canvas.getContext("2d");
  g.scale((size * k) / 240, (size * k) / 240);
  drawSticker(g, id, 0.6);
  document.fonts?.ready.then(() => drawSticker(g, id, 0.6));
  if (animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const start = performance.now();
    const frame = (now) => {
      if (!canvas.isConnected) return;
      drawSticker(g, id, Math.max(0, now - start) / 1000);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  return canvas;
}
