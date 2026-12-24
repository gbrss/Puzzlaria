// Música ambiental compuesta en el momento: un colchón suave, un bajo y notas sueltas.
// Cada categoría tiene su propio ánimo; al completar la imagen se vuelve más luminosa.
import { audioContext } from "./audio.js";

const MAJOR = [0, 2, 4, 7, 9], MINOR = [0, 3, 5, 7, 10];
// root: nota base (MIDI) · bpm · voz de la melodía · acordes en semitonos sobre la base
const MOODS = {
  Chile: { root: 57, scale: MINOR, bpm: 69, voice: "cuerda", chords: [[0, 7, 15], [-2, 5, 14], [-4, 3, 12], [-5, 2, 10]] },
  Naturaleza: { root: 60, scale: MAJOR, bpm: 63, voice: "madera", chords: [[0, 7, 16], [-3, 4, 12], [-7, 5, 9], [-5, 2, 11]] },
  Fantasía: { root: 58, scale: MAJOR, bpm: 72, voice: "caja", chords: [[0, 4, 11], [-3, 7, 12], [-7, 5, 9], [-5, 2, 11]] },
  Animales: { root: 60, scale: MAJOR, bpm: 78, voice: "madera", chords: [[0, 4, 7], [-7, 5, 9], [-3, 4, 12], [-5, 2, 11]] },
  "Bajo el mar": { root: 55, scale: MAJOR, bpm: 56, voice: "campana", chords: [[0, 7, 14], [-3, 4, 12], [-7, 5, 16], [-5, 7, 14]] },
  Espacio: { root: 50, scale: MINOR, bpm: 50, voice: "campana", chords: [[0, 7, 14], [-4, 8, 15], [-2, 5, 14], [-7, 5, 12]] },
  Ciudades: { root: 58, scale: MAJOR, bpm: 74, voice: "cuerda", chords: [[0, 4, 11], [-3, 7, 12], [-10, 5, 9], [-5, 5, 11]] },
  Cuentos: { root: 60, scale: MAJOR, bpm: 66, voice: "caja", chords: [[0, 7, 16], [-5, 2, 11], [-3, 4, 12], [-7, 5, 9]] },
  Dinosaurios: { root: 53, scale: MINOR, bpm: 62, voice: "madera", chords: [[0, 7, 15], [-4, 3, 12], [-2, 5, 14], [-5, 3, 10]] },
  Transportes: { root: 57, scale: MAJOR, bpm: 82, voice: "cuerda", chords: [[0, 4, 7], [-5, 2, 11], [-3, 4, 12], [-7, 5, 9]] },
  Dulces: { root: 62, scale: MAJOR, bpm: 84, voice: "caja", chords: [[0, 4, 7], [-3, 4, 12], [-7, 5, 9], [-5, 2, 11]] },
  Navidad: { root: 60, scale: MAJOR, bpm: 68, voice: "campana", chords: [[0, 7, 16], [-3, 4, 12], [-7, 5, 9], [-5, 2, 11]] },
};
const VOICES = {
  cuerda: { type: "triangle", parts: [[1, 1], [2, 0.35], [3, 0.12]], decay: 1.5 },
  madera: { type: "sine", parts: [[1, 1], [4, 0.18]], decay: 0.8 },
  caja: { type: "sine", parts: [[1, 1], [2, 0.3], [5.4, 0.1]], decay: 2.1 },
  campana: { type: "sine", parts: [[1, 1], [2.76, 0.3], [5.4, 0.12]], decay: 3 },
};
const hz = (note) => 440 * 2 ** ((note - 69) / 12);

/** Prepara salida, filtro y eco en un contexto de audio. */
export function studio(ctx, target = ctx.destination) {
  const out = ctx.createGain(), echo = ctx.createDelay(1.5), back = ctx.createGain(), wet = ctx.createGain(), soft = ctx.createBiquadFilter();
  soft.type = "lowpass"; soft.frequency.value = 2600;
  echo.delayTime.value = 0.42; back.gain.value = 0.38; wet.gain.value = 0.4;
  out.connect(target);
  soft.connect(out); soft.connect(echo); echo.connect(back); back.connect(echo); echo.connect(wet); wet.connect(out);
  return { ctx, out, input: soft };
}

function pluck(s, note, at, volume, voice) {
  for (const [ratio, level] of voice.parts) {
    const osc = s.ctx.createOscillator(), gain = s.ctx.createGain(), long = voice.decay / Math.sqrt(ratio);
    osc.type = ratio === 1 ? voice.type : "sine";
    osc.frequency.value = hz(note) * ratio;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(volume * level, at + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + long);
    osc.connect(gain); gain.connect(s.input);
    osc.start(at); osc.stop(at + long + 0.02);
  }
}
function pad(s, note, at, long, volume) {
  for (const cents of [-6, 6]) {
    const osc = s.ctx.createOscillator(), gain = s.ctx.createGain();
    osc.type = "triangle"; osc.frequency.value = hz(note); osc.detune.value = cents;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(volume, at + long * 0.35);
    gain.gain.linearRampToValueAtTime(0, at + long * 1.12);
    osc.connect(gain); gain.connect(s.input);
    osc.start(at); osc.stop(at + long * 1.15);
  }
}

/** Compone un compás y devuelve cuánto dura. */
export function bar(s, tag, k, at, state, bright = false, random = Math.random) {
  const mood = MOODS[tag] || MOODS.Fantasía, beat = 60 / mood.bpm, long = beat * 4;
  const chord = mood.chords[Math.floor(k / 2) % mood.chords.length], voice = VOICES[mood.voice];
  if (k % 2 === 0) for (const step of chord) pad(s, mood.root + step, at, long * 2, 0.016);
  pluck(s, mood.root + chord[0] - 12, at, 0.05, VOICES.madera);
  // Cada cuatro compases la melodía descansa.
  const rest = !bright && k % 8 === 7;
  state.step ??= 5;
  for (let i = 0; i < 8; i++) {
    const chance = bright ? 0.72 : i % 4 === 0 ? 0.6 : i % 2 === 0 ? 0.36 : 0.16;
    if (rest || random() > chance) continue;
    state.step = Math.max(2, Math.min(bright ? 13 : 11, state.step + Math.round((random() - 0.5) * 4.4)));
    const note = mood.root + 12 * Math.floor(state.step / 5) + mood.scale[state.step % 5];
    pluck(s, note, at + i * beat / 2 + random() * 0.018, (bright ? 0.05 : 0.04) * (i % 4 ? 0.75 : 1), voice);
  }
  return long;
}

let on = true, tag = null, set = null, timer = 0, next = 0, k = 0, state = {}, bright = false;
try { on = localStorage.getItem("puzzlaria:music") !== "0"; } catch {}
export const musicOn = () => on;

function tick() {
  const { ctx } = set;
  if (ctx.state !== "running") return void (next = 0);
  if (next < ctx.currentTime) next = ctx.currentTime + 0.12;
  while (next < ctx.currentTime + 1.2) next += bar(set, tag, k++, next, state, bright);
}
function fade(to, seconds) {
  if (!set) return;
  const { gain } = set.out, now = set.ctx.currentTime;
  gain.cancelScheduledValues(now);
  gain.setValueAtTime(gain.value, now);
  gain.linearRampToValueAtTime(to, now + seconds);
}
function sync() {
  const play = on && tag && !document.hidden;
  if (play && !timer) {
    // El navegador solo deja sonar después de un toque.
    const ctx = audioContext();
    if (!ctx || !navigator.userActivation?.hasBeenActive && ctx.state !== "running") return;
    if (!set) { set = studio(ctx); set.out.gain.value = 0; }
    next = 0;
    timer = setInterval(tick, 250);
    tick();
    fade(2.2, 2.5);
  } else if (!play && timer) {
    clearInterval(timer);
    timer = 0;
    fade(0, 0.8);
  }
}
/** Suena la música de esa categoría (o ninguna, con null). */
export function playMusic(next, shine = false) {
  if (tag !== next) { k = 0; state = {}; }
  tag = next;
  bright = shine;
  sync();
}
export function toggleMusic() {
  on = !on;
  try { localStorage.setItem("puzzlaria:music", on ? "1" : "0"); } catch {}
  sync();
  return on;
}
if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", sync);
  addEventListener("pointerup", sync);
  addEventListener("keyup", sync);
}
