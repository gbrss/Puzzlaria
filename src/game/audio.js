let ctx = null;
let on = true;
try { on = localStorage.getItem("puzzlaria:sound") !== "0"; } catch {}

export const soundOn = () => on;
export function toggleSound() {
  on = !on;
  try { localStorage.setItem("puzzlaria:sound", on ? "1" : "0"); } catch {}
  return on;
}

/** Un solo contexto de audio para efectos y música. */
export function audioContext() {
  try {
    ctx ||= new AudioContext();
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, duration = 0.09, volume = 0.1, delay = 0, type = "triangle") {
  if (!on) return;
  try {
    if (!audioContext()) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(at);
    osc.stop(at + duration);
  } catch {}
}

export const sfx = {
  snap() { tone(523, 0.1); tone(784, 0.16, 0.09, 0.07); },
  drop() { tone(196, 0.05, 0.06); },
  lock() { tone(392, 0.1, 0.11); tone(587, 0.12, 0.09, 0.06); tone(988, 0.2, 0.08, 0.13); },
  pop() { tone(660, 0.07, 0.08); tone(990, 0.1, 0.07, 0.05); },
  turn() { tone(330, 0.05, 0.07); },
  buzz() { for (let i = 0; i < 16; i++) tone(i % 2 ? 148 : 112, 0.075, 0.16, i * 0.055 + (i > 7 ? 0.14 : 0), "sawtooth"); },
  tick() { tone(440, 0.12, 0.09); },
  go() { tone(880, 0.3, 0.11); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.55, 0.1, 0.1 + i * 0.11)); },
};
