import test from "node:test";
import assert from "node:assert/strict";
import { SIZES, newPieces, scatter, hint, isComplete, rotate, snap, rng, geometry, setSpin, tally, moveTo, joinedCount, settle, tidy, W, H, regrid, turned } from "../shared/rules.js";

test("con pistas se completa cualquier tamaño, con y sin giro", () => {
  for (const n of Object.keys(SIZES).map(Number)) {
    for (const spin of [false, true]) {
      const pieces = newPieces(n);
      scatter(pieces, n, spin, 1.6, rng(n));
      for (let i = 0; i < n * 2 && !isComplete(pieces); i++) hint(pieces, n);
      assert.ok(isComplete(pieces), `${n} giro=${spin}`);
      assert.equal(new Set(pieces.map((p) => p.rot)).size, 1);
    }
  }
});

test("dos vecinas cercanas se unen, con distinto giro no", () => {
  const { pw } = geometry(12);
  const pieces = newPieces(12);
  scatter(pieces, 12, false, 1, rng(1));
  Object.assign(pieces[0], { x: 0, y: 0 });
  Object.assign(pieces[1], { x: pw + 5, y: 3 });
  rotate(pieces, 1);
  assert.equal(snap(pieces, 12, pieces[1].g).joined, false);
  rotate(pieces, 1);
  rotate(pieces, 1);
  rotate(pieces, 1);
  assert.equal(snap(pieces, 12, pieces[1].g).joined, true);
  assert.equal(pieces[1].x, pw);
});

test("no une con un grupo que otro tiene tomado", () => {
  const pieces = newPieces(12);
  scatter(pieces, 12, false, 1, rng(2));
  Object.assign(pieces[0], { x: 0, y: 0 });
  Object.assign(pieces[1], { x: geometry(12).pw, y: 0 });
  assert.equal(snap(pieces, 12, 1, (g) => g !== 0).joined, false);
});

test("cambiar el giro conserva lo armado", () => {
  const { pw } = geometry(12);
  const pieces = newPieces(12);
  scatter(pieces, 12, false, 1, rng(3));
  Object.assign(pieces[0], { x: 0, y: 0 });
  moveTo(pieces, 1, pw, 0);
  snap(pieces, 12, 1);
  rotate(pieces, 0);
  const before = joinedCount(pieces);
  setSpin(pieces, false);
  assert.ok(pieces.every((p) => p.rot === 0));
  assert.equal(joinedCount(pieces), before);
  assert.equal(pieces[1].x - pieces[0].x, pw);
  setSpin(pieces, true, rng(4));
  assert.deepEqual([pieces[0].rot, pieces[1].rot], [0, 0]);
  assert.ok(pieces.some((p) => p.rot));
});

test("la votación necesita más de la mitad de los conectados", () => {
  assert.equal(tally({ 1: true }, [1]).result, "yes");
  assert.equal(tally({ 1: true }, [1, 2]).result, null);
  assert.equal(tally({ 1: true, 2: false }, [1, 2]).result, "no");
  assert.equal(tally({ 1: true, 2: true }, [1, 2, 3]).result, "yes");
  assert.equal(tally({ 1: true, 2: false }, [1, 2, 3]).result, null);
  assert.equal(tally({ 9: true }, [1, 2]).result, null); // quien se fue no cuenta
});

test("una pieza del borde en su lugar queda anclada; una del centro no", () => {
  const { pw, ph } = geometry(12);
  const pieces = newPieces(12);
  scatter(pieces, 12, false, 1, rng(5));
  Object.assign(pieces[5], { x: 1.5 * pw + 6, y: 1.5 * ph }); // centro (columna 1, fila 1)
  assert.equal(settle(pieces, 12, 5).anchored, false);
  Object.assign(pieces[0], { x: pw / 2 + 9, y: ph / 2 - 7 });
  assert.equal(settle(pieces, 12, 0).anchored, true);
  assert.deepEqual([pieces[0].x, pieces[0].y], [pw / 2, ph / 2]);
  moveTo(pieces, 0, 900, 900);
  rotate(pieces, 0);
  assert.deepEqual([pieces[0].x, pieces[0].y, pieces[0].rot], [pw / 2, ph / 2, 0]);
  setSpin(pieces, true, rng(6));
  assert.equal(pieces[0].rot, 0);
  assert.equal(joinedCount(pieces), 1);
});

test("lo que se une a lo anclado queda anclado, sin mover el ancla", () => {
  const { pw, ph } = geometry(12);
  const pieces = newPieces(12);
  scatter(pieces, 12, false, 1, rng(7));
  Object.assign(pieces[0], { x: pw / 2, y: ph / 2 });
  settle(pieces, 12, 0);
  Object.assign(pieces[1], { x: 1.5 * pw + 8, y: ph / 2 + 5 });
  assert.equal(settle(pieces, 12, 1).joined, true);
  assert.ok(pieces[1].fixed);
  assert.deepEqual([pieces[0].x, pieces[1].x, pieces[1].y], [pw / 2, 1.5 * pw, ph / 2]);
});

test("reagrupar ordena las sueltas alrededor, sin tocar lo armado ni lo anclado", () => {
  for (const n of Object.keys(SIZES).map(Number)) {
    const { pw, ph } = geometry(n);
    const pieces = newPieces(n);
    scatter(pieces, n, true, 1, rng(n + 1));
    Object.assign(pieces[0], { x: pw / 2, y: ph / 2, rot: 0 });
    settle(pieces, n, 0);
    Object.assign(pieces[2], { x: 700, y: 400, rot: 0 });
    Object.assign(pieces[3], { x: 700 + pw, y: 400, rot: 0 });
    snap(pieces, n, 3);
    for (const p of pieces.slice(4)) Object.assign(p, { x: W / 2, y: H / 2, tray: p.i % 2 === 0 });
    const keep = [0, 2, 3].map((i) => [pieces[i].x, pieces[i].y]);
    const turns = pieces.map((p) => p.rot);
    const moved = tidy(pieces, n, 0.6);
    assert.equal(moved.length, n - 3);
    assert.deepEqual([0, 2, 3].map((i) => [pieces[i].x, pieces[i].y]), keep);
    assert.deepEqual(pieces.map((p) => p.rot), turns);
    for (const p of moved) {
      assert.ok(!p.tray && (p.x < 0 || p.x > W || p.y < 0 || p.y > H), `${n}: fuera del tablero`);
      for (const q of pieces) if (q !== p) assert.ok(Math.abs(p.x - q.x) >= pw * 1.1 || Math.abs(p.y - q.y) >= ph * 1.1, `${n}: sin encimarse`);
    }
  }
});

const counts = Object.keys(SIZES).map(Number);
// Cada grupo debe verse como un trozo de imagen: mismo giro y mismo desplazamiento.
function coherent(pieces, n) {
  const { pw, ph } = geometry(n);
  const shift = new Map();
  for (const p of pieces) {
    const [hx, hy] = turned((p.c + 0.5) * pw, (p.r + 0.5) * ph, p.rot);
    const at = `${p.rot} ${Math.round(p.x - hx)} ${Math.round(p.y - hy)} ${!!p.fixed}`;
    assert.equal(shift.get(p.g) ?? at, at, `${n}: grupo descuadrado`);
    shift.set(p.g, at);
    if (p.fixed) assert.equal(at, "0 0 0 true", `${n}: lo anclado va en su sitio`);
  }
}
function finishes(pieces, n) {
  for (let i = 0; i < n * 2 && !isComplete(pieces); i++) hint(pieces, n);
  assert.ok(isComplete(pieces), `${n}: se puede terminar`);
}

test("cambiar la cantidad de piezas conserva lo armado, con cualquier par de tamaños", () => {
  for (const from of counts) {
    for (const to of counts) {
      if (from === to) continue;
      for (const [seed, share] of [[1, 0.1], [2, 0.5], [3, 0.9]]) {
        const old = newPieces(from);
        scatter(old, from, true, 1.3, rng(seed));
        for (let i = 0; i < from * 3 && joinedCount(old) < from * share; i++) hint(old, from);
        const done = joinedCount(old) / from;
        const next = regrid(old, from, to, 1.3, rng(seed + 9));
        const now = joinedCount(next) / to;
        assert.equal(next.length, to);
        assert.ok(!isComplete(next), `${from}→${to}: no llega terminado`);
        assert.ok(now > 0 && now >= done - 1 / to - 1e-9 && now <= done + 0.35, `${from}→${to}: ${done.toFixed(2)} → ${now.toFixed(2)}`);
        assert.equal(next.some((p) => p.fixed), old.some((p) => p.fixed), `${from}→${to}: anclado`);
        coherent(next, to);
        finishes(next, to);
      }
    }
  }
});

test("de 24 a 96 piezas no se pierde nada y los bloques sueltos no se mueven", () => {
  const old = newPieces(24);
  scatter(old, 24, false, 1.3, rng(5));
  const { pw, ph } = geometry(24);
  Object.assign(old[0], { x: pw / 2, y: ph / 2 });
  settle(old, 24, 0);
  Object.assign(old[8], { x: -700, y: 300, rot: 1 });
  Object.assign(old[9], { x: -700, y: 300 + pw, rot: 1 });
  snap(old, 24, 8);
  const next = regrid(old, 24, 96, 1.3, rng(6));
  assert.deepEqual(next.filter((p) => p.fixed).map((p) => p.i), [0, 1, 12, 13]);
  const block = next.filter((p) => !p.fixed && next.filter((q) => q.g === p.g).length > 1);
  assert.equal(block.length, 8);
  assert.ok(block.every((p) => p.rot === 1 && p.x < -500), "se queda donde estaba");
  coherent(next, 96);
});

test("con todo armado menos una pieza, cambiar de tamaño no lo termina solo", () => {
  for (const [from, to] of [[96, 12], [48, 12], [24, 96]]) {
    const old = newPieces(from);
    const { pw, ph } = geometry(from);
    for (const p of old) Object.assign(p, { x: (p.c + 0.5) * pw, y: (p.r + 0.5) * ph, g: 0, fixed: true });
    Object.assign(old[from - 1], { x: -500, y: -500, g: from - 1, fixed: false });
    const next = regrid(old, from, to, 1.3, rng(1));
    assert.ok(!isComplete(next) && joinedCount(next) >= to * 0.7, `${from}→${to}`);
    finishes(next, to);
  }
});

test("quien iba con 2 de 12 no pierde porcentaje al pasar a 24", () => {
  const old = newPieces(12);
  scatter(old, 12, false, 1.3, rng(1));
  const { pw, ph } = geometry(12);
  Object.assign(old[0], { x: pw / 2, y: ph / 2 });
  Object.assign(old[1], { x: pw * 1.5, y: ph / 2 });
  settle(old, 12, 0);
  settle(old, 12, 1);
  assert.equal(joinedCount(old), 2);
  assert.equal(joinedCount(regrid(old, 12, 24, 1.3, rng(2))), 4);
});
