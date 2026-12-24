import test from "node:test";
import assert from "node:assert/strict";
import { SIZES, newPieces, scatter, hint, isComplete, rotate, snap, rng, geometry } from "../shared/rules.js";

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
