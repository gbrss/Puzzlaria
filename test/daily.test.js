import test from "node:test";
import assert from "node:assert/strict";
import { dailyFor, dayOf, isDay, untilTomorrow, daysBetween } from "../shared/daily.js";
import { SCENES } from "../shared/catalog.js";
import { SIZES } from "../shared/rules.js";

test("la fecha es la de Chile", () => {
  assert.equal(dayOf(Date.parse("2026-12-24T02:30:00Z")), "2026-12-23");
  assert.equal(dayOf(Date.parse("2026-12-24T03:30:00Z")), "2026-12-24");
  assert.equal(untilTomorrow(Date.parse("2026-12-25T02:59:00Z")), 60000);
  assert.ok(isDay("2026-12-24") && !isDay("2026-99-24") && !isDay("1"));
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
});

test("durante un año todos los días son válidos y no se repite antes de dar la vuelta", () => {
  const start = Date.parse("2027-01-01T12:00:00Z"), seen = [];
  for (let i = 0; i < 365; i++) {
    const d = dailyFor(dayOf(start + i * 86400000));
    assert.ok(SCENES.some((s) => s.id === d.img) && SIZES[d.n] && [0, 1].includes(d.spin) && d.seed > 0);
    seen.push(d.img);
  }
  assert.equal(new Set(seen.slice(0, SCENES.length)).size, SCENES.length);
});

test("en Navidad toca una de Navidad y el lunes es suave", () => {
  assert.equal(SCENES.find((s) => s.id === dailyFor("2026-12-24").img).tag, "Navidad");
  assert.deepEqual([dailyFor("2026-12-28").n, dailyFor("2026-12-28").spin], [24, 0]);
  assert.deepEqual(dailyFor("2026-12-24"), dailyFor("2026-12-24"));
});
