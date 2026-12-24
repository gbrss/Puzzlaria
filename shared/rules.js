// Reglas del rompecabezas. Las usan el navegador y el servidor (modo cooperativo),
// así ambos calculan exactamente lo mismo.
export const W = 1600;
export const H = 1000;
export const HINT_EVERY = 60_000; // una pista por minuto
export const TIDY_EVERY = 30_000; // reagrupar, cada 30 segundos
export const BUZZ_EVERY = 15_000; // zumbido a los demás, cada 15 segundos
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

/** Casillas en torno al tablero para `count` piezas, en la grilla que las deja verse más grandes. */
function around(n, count, aspect, free = () => true) {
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
          const outside = Math.abs(x - W / 2) > (W + pw) / 2 + pw * 0.15 || Math.abs(y - H / 2) > (H + ph) / 2 + ph * 0.15;
          if (outside && free(x, y)) slots.push([x, y]);
        }
      }
      if (slots.length < count) continue;
      const k = Math.min(aspect / Math.max(W, w * cw), 1 / Math.max(H, h * ch)) - slots.length * 1e-9;
      if (!best || k > best.k) best = { k, slots };
    }
  }
  return best?.slots ?? null;
}

/** Reparte las piezas fuera del tablero, buscando que se vean lo más grandes posible. */
export function scatter(pieces, n, spin, aspect, rand) {
  const { pw, ph } = geometry(n);
  const slots = around(n, pieces.length, aspect);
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

/**
 * Ordena las piezas sueltas (también las de la bandeja) alrededor del tablero, sin girarlas.
 * Los bloques armados, lo anclado y lo que alguien tiene tomado no se mueven. Devuelve las movidas.
 */
export function tidy(pieces, n, aspect, skip = () => false) {
  const { pw, ph } = geometry(n);
  const size = new Map();
  for (const p of pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
  const loose = pieces.filter((p) => !p.fixed && size.get(p.g) === 1 && !skip(p.g));
  if (!loose.length) return loose;
  const moving = new Set(loose);
  const busy = pieces.filter((p) => !moving.has(p) && !p.tray);
  const free = (x, y) => !busy.some((q) => Math.abs(q.x - x) < pw * 1.1 && Math.abs(q.y - y) < ph * 1.1);
  const ring = ([x, y]) => Math.max(Math.abs(x - W / 2) / W, Math.abs(y - H / 2) / H);
  const angle = (x, y) => Math.atan2((y - H / 2) / H, (x - W / 2) / W);
  // Las casillas más pegadas al tablero, y cada pieza hacia la de su mismo lado.
  const slots = (around(n, loose.length, aspect, free) || around(n, loose.length, aspect))
    .sort((a, b) => ring(a) - ring(b)).slice(0, loose.length)
    .sort((a, b) => angle(...a) - angle(...b));
  [...loose].sort((a, b) => angle(a.x, a.y) - angle(b.x, b.y)).forEach((p, i) => {
    [p.x, p.y] = slots[i];
    p.tray = false;
  });
  return loose;
}

/**
 * Pasa la partida a otra cantidad de piezas conservando lo armado y lo anclado.
 * Cada pieza nueva hereda el bloque que cubría la mayor parte de su casilla: lo anclado sigue
 * en su lugar, los bloques sueltos quedan donde estaban y el resto se reparte alrededor.
 * Devuelve las piezas nuevas, sin girar las sueltas (de eso se encarga setSpin).
 */
export function regrid(old, from, to, aspect, rand = Math.random) {
  const a = geometry(from), b = geometry(to);
  const next = newPieces(to);
  const size = new Map();
  for (const p of old) size.set(p.g, (size.get(p.g) || 0) + 1);
  const overlap = (i, pw, j, qw) => Math.max(0, Math.min((i + 1) * pw, (j + 1) * qw) - Math.max(i * pw, j * qw)) / qw;

  // Bloques con avance, y qué parte de cada casilla nueva cubría cada uno.
  const blocks = new Map();
  for (const p of old) {
    if (size.get(p.g) < 2 && !p.fixed) continue;
    let block = blocks.get(p.g);
    if (!block) blocks.set(p.g, (block = { ref: p, fixed: !!p.fixed, count: 0, cover: new Array(b.n).fill(0) }));
    block.count++;
    for (const q of next) block.cover[q.i] += overlap(p.c, a.pw, q.c, b.pw) * overlap(p.r, a.ph, q.r, b.ph);
  }
  const list = [...blocks.values()].sort((x, y) => y.count - x.count);
  const owner = next.map((q) => {
    let best = null;
    for (const block of list) if (block.cover[q.i] > (best?.cover[q.i] ?? 0.5 - 1e-9)) best = block;
    return best;
  });

  // Al pasar a piezas más grandes un bloque chico puede no llenar ninguna: se redondea a su favor.
  const target = Math.ceil((joinedCount(old) * b.n) / a.n);
  const near = (p, q) => Math.abs(p.c - q.c) + Math.abs(p.r - q.r) === 1;
  for (const block of list) {
    if (owner.filter(Boolean).length >= target) break;
    const mine = next.filter((q) => owner[q.i] === block);
    if (block.fixed ? mine.length : mine.some((p) => mine.some((q) => near(p, q)))) continue;
    const open = next.filter((q) => !owner[q.i] || owner[q.i] === block);
    const options = block.fixed ? open.map((p) => [p]) : open.flatMap((p) => open.filter((q) => p.i < q.i && near(p, q)).map((q) => [p, q]));
    let best = null, score = 0;
    for (const cells of options) {
      const sum = cells.reduce((s, q) => s + block.cover[q.i], 0);
      if (sum > score) [best, score] = [cells, sum];
    }
    for (const q of best || []) owner[q.i] = block;
  }

  // El avance nunca baja: si el redondeo quitó algo, se suma la vecina que más cubría cada bloque.
  for (let taken = owner.filter(Boolean).length; taken < target; taken++) {
    let best = null, by = null, score = 0;
    for (const q of next) {
      if (owner[q.i]) continue;
      for (const p of next) {
        const block = owner[p.i];
        if (block && near(p, q) && block.cover[q.i] > score) [best, by, score] = [q, block, block.cover[q.i]];
      }
    }
    if (!best) break;
    owner[best.i] = by;
  }

  // Casillas vecinas del mismo bloque (o ancladas todas) forman un grupo.
  const key = (i) => (owner[i] && (owner[i].fixed ? "fixed" : owner[i]));
  const clusters = () => {
    const seen = new Set(), found = [];
    for (const start of next) {
      if (!key(start.i) || seen.has(start)) continue;
      const cells = [start];
      seen.add(start);
      for (const p of cells) {
        for (const q of next) if (!seen.has(q) && near(p, q) && key(q.i) === key(start.i)) seen.add(q), cells.push(q);
      }
      found.push(cells);
    }
    return found;
  };
  let groups = clusters();
  // Nunca se entrega terminado: la última pieza la ponen los jugadores.
  if (groups.length === 1 && groups[0].length === b.n) {
    const cover = (i) => owner[i].cover[i];
    owner[next.reduce((low, q) => (cover(q.i) <= cover(low) ? q.i : low), 0)] = null;
    groups = clusters();
  }

  for (const p of next) Object.assign(p, { x: rand() * W, y: rand() * H });
  for (const cells of groups) {
    const block = owner[cells[0].i];
    if (!block.fixed && cells.length < 2) continue;
    const { ref } = block;
    const [rx, ry] = block.fixed ? [0, 0] : turned((ref.c + 0.5) * a.pw, (ref.r + 0.5) * a.ph, ref.rot);
    const rot = block.fixed ? 0 : ref.rot;
    for (const p of cells) {
      const [x, y] = turned((p.c + 0.5) * b.pw, (p.r + 0.5) * b.ph, rot);
      Object.assign(p, { x: (block.fixed ? 0 : ref.x - rx) + x, y: (block.fixed ? 0 : ref.y - ry) + y, rot, g: cells[0].i });
      if (block.fixed) p.fixed = true;
    }
  }
  tidy(next, to, aspect);
  return next;
}

/** Mueve todo el grupo de la pieza i para que esa pieza quede en (x, y). */
export function moveTo(pieces, i, x, y) {
  const p = pieces[i];
  if (p.fixed) return;
  const dx = x - p.x;
  const dy = y - p.y;
  for (const m of members(pieces, p.g)) {
    m.x += dx;
    m.y += dy;
  }
}

/** Gira el grupo 90° alrededor de la pieza i. */
export function rotate(pieces, i) {
  const { x, y, g, fixed } = pieces[i];
  if (fixed) return;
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
        let dx = q.x - ox - p.x;
        let dy = q.y - oy - p.y;
        if (Math.hypot(dx, dy) > tol) continue;
        // Lo anclado no se mueve: si es el propio grupo, se acerca el otro.
        let moving = g, target = q.g;
        const fixed = p.fixed || q.fixed;
        if (p.fixed) [moving, target, dx, dy] = [q.g, g, -dx, -dy];
        for (const m of members(pieces, moving)) {
          m.x += dx;
          m.y += dy;
          m.g = target;
          if (fixed) m.fixed = true;
        }
        g = target;
        again = joined = true;
        break;
      }
      if (again) break;
    }
  }
  return { joined, g };
}

/**
 * Ancla el grupo g al marco si tiene una pieza del borde derecha y en su lugar.
 * Desde ahí no se mueve ni gira, y lo que se le una queda anclado también.
 */
export function anchor(pieces, n, g) {
  const { cols, rows, pw, ph } = geometry(n);
  const tol = Math.min(pw, ph) * 0.22;
  const list = members(pieces, g);
  if (list.some((p) => p.fixed)) return false;
  const dx = (p) => (p.c + 0.5) * pw - p.x;
  const dy = (p) => (p.r + 0.5) * ph - p.y;
  const p = list.find((m) => !m.tray && !m.rot && (!m.c || !m.r || m.c === cols - 1 || m.r === rows - 1) && Math.hypot(dx(m), dy(m)) <= tol);
  if (!p) return false;
  const x = dx(p), y = dy(p);
  for (const m of list) {
    m.x += x;
    m.y += y;
    m.fixed = true;
  }
  return true;
}

/** Lo que pasa al soltar o girar: anclar si toca el marco y unir las vecinas. */
export function settle(pieces, n, g, canJoin) {
  let anchored = anchor(pieces, n, g);
  const result = snap(pieces, n, g, canJoin);
  anchored = anchor(pieces, n, result.g) || anchored;
  if (anchored) snap(pieces, n, result.g, canJoin);
  return { g: result.g, joined: result.joined, anchored };
}

/** Pista: trae una vecina al grupo más grande. Devuelve el grupo resultante o null. */
export function hint(pieces, n, canUse = () => true) {
  const { pw, ph } = geometry(n);
  const size = new Map();
  for (const p of pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
  const bases = [...pieces].filter((p) => !p.tray && canUse(p.g)).sort((a, b) => !!b.fixed - !!a.fixed || size.get(b.g) - size.get(a.g));
  const list = bases.length ? bases : [pieces[0]];
  for (let p of list) {
    let q = pieces.find((o) => o.g !== p.g && canUse(o.g) && neighbours(p, o));
    if (!q) continue;
    if (q.fixed && !p.fixed) [p, q] = [q, p];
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
      if (p.fixed) m.fixed = true;
    }
    return settle(pieces, n, qg, canUse).g;
  }
  return null;
}

/** Cantidad de piezas ya armadas: unidas a otra o ancladas al marco. */
export function joinedCount(pieces) {
  const size = new Map();
  for (const p of pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
  return pieces.reduce((sum, p) => sum + (size.get(p.g) > 1 || p.fixed ? 1 : 0), 0);
}

export const isComplete = (pieces) => pieces.every((p) => p.g === pieces[0].g);

/** Activa o quita el giro sin deshacer lo armado. */
export function setSpin(pieces, spin, rand = Math.random) {
  for (const g of new Set(pieces.map((p) => p.g))) {
    const list = members(pieces, g);
    if (spin) {
      // Solo se giran las sueltas: los bloques ya armados quedan derechos.
      if (list.length === 1 && !list[0].fixed) list[0].rot = Math.floor(rand() * 4);
      continue;
    }
    const turns = (4 - list[0].rot) & 3;
    if (!turns) continue;
    // Cada bloque se endereza sobre su propio centro, para que no salte de lugar.
    const xs = list.map((p) => p.x), ys = list.map((p) => p.y);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    for (const m of list) {
      const [dx, dy] = turned(m.x - cx, m.y - cy, turns);
      m.x = cx + dx;
      m.y = cy + dy;
      m.rot = 0;
    }
  }
}

/** Resultado de una votación: gana con más de la mitad de los conectados. */
export function tally(votes, online) {
  const ids = [...new Set(online)];
  const yes = ids.filter((id) => votes[id] === true).length;
  const no = ids.filter((id) => votes[id] === false).length;
  const need = Math.floor(ids.length / 2) + 1;
  const result = !ids.length || ids.length - no < need ? "no" : yes >= need ? "yes" : null;
  return { yes, no, need, result };
}
