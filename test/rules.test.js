import test from "node:test";
import assert from "node:assert/strict";
import { SIZES, newPieces, scatter, hint, isComplete, rotate, snap, rng, geometry, setSpin, tally, moveTo, joinedCount, settle } from "../shared/rules.js";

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
