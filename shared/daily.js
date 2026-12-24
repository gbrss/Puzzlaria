// Rompecabezas del día: el mismo para todos, con la fecha de Chile.
import { SCENES } from "./catalog.js";

const ZONE = "America/Santiago";
const DAY = 86400000;
// Domingo a sábado: parte suave el lunes y se pone difícil el fin de semana.
const WEEK = [[96, 0], [24, 0], [24, 0], [24, 1], [24, 1], [48, 0], [48, 1]];

/** Fecha AAAA-MM-DD en Chile. */
export const dayOf = (ms = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);
export const isDay = (text) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text + "T00:00:00Z"));
const number = (day) => Math.round(Date.parse(day + "T00:00:00Z") / DAY);
export const daysBetween = (a, b) => number(b) - number(a);

export function dailyFor(day) {
  const k = number(day);
  const [, month, date] = day.split("-").map(Number);
  const xmas = SCENES.filter((s) => s.tag === "Navidad");
  // Del 18 al 25 de diciembre, una de Navidad cada día; el resto del año pasan todas antes de repetirse.
  const scene = month === 12 && date >= 18 && date <= 25 ? xmas[(date - 18) % xmas.length] : SCENES[(k * 37 + 5) % SCENES.length];
  const [n, spin] = WEEK[(k + 4) % 7];
  return { day, img: scene.id, n, spin, seed: 1 + ((k * 7919) % 1e9) };
}

/** Milisegundos hasta la medianoche de Chile. */
export function untilTomorrow(ms = Date.now()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(ms).map((p) => [p.type, +p.value]));
  return DAY - ((parts.hour % 24) * 3600 + parts.minute * 60 + parts.second) * 1000;
}
