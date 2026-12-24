// Reglas del rompecabezas. Las usan el navegador y el servidor (modo cooperativo),
// así ambos calculan exactamente lo mismo.
export const W = 1600;
export const H = 1000;
export const SIZES = { 12: [4, 3], 24: [6, 4], 48: [8, 6], 96: [12, 8] };

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function geometry(n) {
  const [cols, rows] = SIZES[n];
  return { n: +n, cols, rows, pw: W / cols, ph: H / rows };
}

export function turned(x, y, r) {
  return [[x, y], [-y, x], [-x, -y], [y, -x]][r & 3];
}

export function newPieces(n) {
  const { cols } = geometry(n);
  return Array.from({ length: +n }, (_, i) => ({ i, c: i % cols, r: Math.floor(i / cols), x: 0, y: 0, rot: 0, g: i }));
}

export const members = (pieces, g) => pieces.filter((p) => p.g === g);

/** Reparte las piezas fuera del tablero, buscando que se vean lo más grandes posible. */
export function scatter(pieces, n, spin, aspect, rand) {
  const { pw, ph } = geometry(n);
  const cw = pw * 1.5;
  const ch = ph * 1.5;
  let best = null;
  for (let w = Math.ceil(W / cw); w <= 22; w++) {
    for (let h = Math.ceil(H / ch); h <= 22; h++) {
      const slots = [];
      for (let i = 0; i < w; i++) {
        for (let j = 0; j < h; j++) {
          const x = W / 2 + (i - (w - 1) / 2) * cw;
          const y = H / 2 + (j - (h - 1) / 2) * ch;
          if (Math.abs(x - W / 2) > (W + pw) / 2 + pw * 0.15 || Math.abs(y - H / 2) > (H + ph) / 2 + ph * 0.15) slots.push([x, y]);
        }
      }
      if (slots.length < pieces.length) continue;
      const k = Math.min(aspect / Math.max(W, w * cw), 1 / Math.max(H, h * ch)) - slots.length * 1e-9;
      if (!best || k > best.k) best = { k, slots };
    }
  }
  const slots = best.slots;
  for (let i = slots.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [slots[i], slots[j]] = [slots[j], slots[i]];
  }
  pieces.forEach((p, i) => {
    p.x = Math.round(slots[i][0] + (rand() - 0.5) * pw * 0.1);
    p.y = Math.round(slots[i][1] + (rand() - 0.5) * ph * 0.1);
    p.rot = spin ? Math.floor(rand() * 4) : 0;
    p.g = p.i;
  });
}

/** Mueve todo el grupo de la pieza i para que esa pieza quede en (x, y). */
export function moveTo(pieces, i, x, y) {
  const p = pieces[i];
  const dx = x - p.x;
  const dy = y - p.y;
  for (const m of members(pieces, p.g)) {
    m.x += dx;
    m.y += dy;
  }
}

/** Gira el grupo 90° alrededor de la pieza i. */
export function rotate(pieces, i) {
  const { x, y, g } = pieces[i];
  for (const m of members(pieces, g)) {
    const [dx, dy] = turned(m.x - x, m.y - y, 1);
    m.x = x + dx;
    m.y = y + dy;
    m.rot = (m.rot + 1) & 3;
  }
}

const neighbours = (a, b) => Math.abs(a.c - b.c) + Math.abs(a.r - b.r) === 1;

/**
 * Une el grupo g con todas las vecinas que estén bien puestas y con el mismo giro.
 * canJoin permite excluir grupos que otro jugador tiene tomados.
 */
export function snap(pieces, n, g, canJoin = () => true) {
  const { pw, ph } = geometry(n);
  const tol = Math.min(pw, ph) * 0.22;
  let joined = false;
  let again = true;
  while (again) {
    again = false;
    for (const p of members(pieces, g)) {
      for (const q of pieces) {
        if (q.g === g || q.tray || q.rot !== p.rot || !neighbours(p, q) || !canJoin(q.g)) continue;
        const [ox, oy] = turned((q.c - p.c) * pw, (q.r - p.r) * ph, p.rot);
        const dx = q.x - ox - p.x;
        const dy = q.y - oy - p.y;
        if (Math.hypot(dx, dy) > tol) continue;
        for (const m of members(pieces, g)) {
          m.x += dx;
          m.y += dy;
          m.g = q.g;
        }
        g = q.g;
        again = joined = true;
        break;
      }
      if (again) break;
    }
  }
  return { joined, g };
}

/** Pista: trae una vecina al grupo más grande. Devuelve el grupo resultante o null. */
export function hint(pieces, n, canUse = () => true) {
  const { pw, ph } = geometry(n);
  const size = new Map();
  for (const p of pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
  const bases = [...pieces].filter((p) => !p.tray && canUse(p.g)).sort((a, b) => size.get(b.g) - size.get(a.g));
  const list = bases.length ? bases : [pieces[0]];
  for (const p of list) {
    const q = pieces.find((o) => o.g !== p.g && canUse(o.g) && neighbours(p, o));
    if (!q) continue;
    p.tray = false;
    const turns = (p.rot - q.rot + 4) & 3;
    const { x: qx, y: qy, g: qg } = q;
    const [ox, oy] = turned((q.c - p.c) * pw, (q.r - p.r) * ph, p.rot);
    for (const m of members(pieces, qg)) {
      const [dx, dy] = turned(m.x - qx, m.y - qy, turns);
      m.x = p.x + ox + dx;
      m.y = p.y + oy + dy;
      m.rot = (m.rot + turns) & 3;
      m.tray = false;
    }
    return snap(pieces, n, qg, canUse).g;
  }
  return null;
}

/** Cantidad de piezas que ya están unidas a alguna otra. */
export function joinedCount(pieces) {
  const size = new Map();
  for (const p of pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
  return [...size.values()].reduce((sum, v) => sum + (v > 1 ? v : 0), 0);
}

export const isComplete = (pieces) => pieces.every((p) => p.g === pieces[0].g);
