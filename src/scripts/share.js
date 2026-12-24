// Compartir un resultado: enlace de reto con vista previa y postal con la imagen terminada.
export const time = (ms, tenths) => {
  const s = Math.max(0, ms) / 1000;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}${tenths ? "." + Math.floor((s * 10) % 10) : ""}`;
};

/** result: { img, name, n, spin, ms, who, day } */
export function challengeUrl({ img, n, spin, ms, who, day }) {
  const q = new URLSearchParams(day ? { dia: day } : { img, n, spin });
  if (ms) q.set("reto", Math.round(ms));
  if (who) q.set("de", who);
  return `${location.origin}/jugar/?${q}`;
}
export function challengeText(r) {
  const what = r.day ? `el rompecabezas del día de Puzzlaria, «${r.name}»,` : `«${r.name}» (${r.n} piezas) en Puzzlaria`;
  return `🧩 ${r.team ? "Armamos" : "Armé"} ${what} en ${time(r.ms)}. ${r.team ? "¿Nos ganan?" : "¿Me ganas?"} ${challengeUrl(r)}`;
}
export const whatsapp = (r) => "https://wa.me/?text=" + encodeURIComponent(challengeText(r));

/** Postal vertical con la imagen, el tiempo y la marca. paint(g) dibuja la escena en 1600×1000. */
export async function postcard(r, paint) {
  await Promise.all([document.fonts.load('700 80px "Fraunces Variable"'), document.fonts.load('700 40px "Manrope Variable"')]).catch(() => {});
  const W = 1080, H = 1350, c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d");
  const bg = g.createRadialGradient(W / 2, 420, 60, W / 2, 520, 1000);
  bg.addColorStop(0, "#3a3270"); bg.addColorStop(1, "#0e0c20");
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.font = '700 78px "Fraunces Variable", Georgia, serif';
  const a = g.measureText("Puzzl").width, b = g.measureText("aria").width, x = (W - a - b) / 2;
  g.textAlign = "left"; g.fillStyle = "#f6f1e7"; g.fillText("Puzzl", x, 136); g.fillStyle = "#f2b84b"; g.fillText("aria", x + a, 136);
  const w = 960, h = 600, left = 60, top = 196;
  g.save(); g.shadowColor = "rgba(242,184,75,.55)"; g.shadowBlur = 60; g.fillStyle = "#f2b84b"; g.beginPath(); g.roundRect(left - 8, top - 8, w + 16, h + 16, 40); g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(left, top, w, h, 34); g.clip(); g.translate(left, top); g.scale(w / 1600, h / 1000); paint(g); g.restore();
  g.textAlign = "center"; g.fillStyle = "#f6f1e7";
  let size = 66;
  do g.font = `650 ${size}px "Fraunces Variable", Georgia, serif`; while (g.measureText(r.name).width > 940 && (size -= 4) > 30);
  g.fillText(r.name, W / 2, 910);
  g.fillStyle = "#b4aed0"; g.font = '700 34px "Manrope Variable", sans-serif';
  g.fillText([r.day && "Rompecabezas del día", `${r.n} piezas`, r.spin ? "con giro" : "", r.team ? "en equipo" : r.who].filter(Boolean).join(" · "), W / 2, 966);
  if (r.ms) { g.fillStyle = "#f2b84b"; g.font = '700 150px "Fraunces Variable", Georgia, serif'; g.fillText(time(r.ms, true), W / 2, 1130); }
  g.fillStyle = "#f6f1e7"; g.font = '800 38px "Manrope Variable", sans-serif'; g.fillText(r.ms ? (r.team ? "¿Nos ganan?" : "¿Me ganas?") : "Ármala conmigo", W / 2, 1216);
  g.fillStyle = "#b4aed0"; g.font = '600 30px "Manrope Variable", sans-serif'; g.fillText(location.host, W / 2, 1280);
  return new Promise((done) => c.toBlob(done, "image/jpeg", 0.9));
}

/** Abre el menú de compartir del teléfono; si no existe, descarga la postal. Devuelve qué hizo. */
export async function sharePostcard(r, paint) {
  const file = new File([await postcard(r, paint)], `puzzlaria-${r.img}.jpg`, { type: "image/jpeg" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text: r.ms ? challengeText(r) : `🧩 «${r.name}» en Puzzlaria: ${challengeUrl(r)}` });
      return "shared";
    } catch (error) {
      if (error.name === "AbortError") return "cancelled";
    }
  }
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  return "saved";
}
