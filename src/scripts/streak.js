// Racha del rompecabezas del día y su mejor resultado, guardados en este navegador.
import { daysBetween } from "../../shared/daily.js";
const KEY = "puzzlaria:daily";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

export function dailyState(today) {
  const s = read();
  const alive = s.last && daysBetween(s.last, today) <= 1;
  return { streak: alive ? s.streak : 0, best: s.best || 0, done: s.last === today ? s : null };
}
export function finishDaily(today, { ms, assisted, token }) {
  const s = read();
  if (s.last === today) return s;
  const streak = s.last && daysBetween(s.last, today) === 1 ? s.streak + 1 : 1;
  const next = { last: today, streak, best: Math.max(s.best || 0, streak), ms, assisted, token, rank: 0 };
  save(next);
  return next;
}
export const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} };
/** Identificador anónimo de este navegador: solo sirve para que cada quien tenga un tiempo por día. */
export function playerId() {
  try {
    let id = localStorage.getItem("puzzlaria:pid");
    if (!id) localStorage.setItem("puzzlaria:pid", (id = crypto.randomUUID()));
    return id;
  } catch {
    return crypto.randomUUID();
  }
}
