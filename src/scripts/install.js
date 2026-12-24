// Instalar Puzzlaria como app: aviso del navegador en Android y computador, instrucciones en iPhone.
let ask = null;
const listeners = new Set();
const standalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export const canInstall = () => !standalone() && (!!ask || ios);
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); ask = e; listeners.forEach((f) => f()); });
addEventListener("appinstalled", () => { ask = null; listeners.forEach((f) => f()); });

/** Muestra el botón solo cuando se puede instalar. */
export function installButton(button, tell) {
  const paint = () => (button.hidden = !canInstall());
  listeners.add(paint);
  paint();
  button.addEventListener("click", async () => {
    if (!ask) return tell("En tu iPhone: toca Compartir ⬆️ y luego «Agregar a inicio»");
    ask.prompt();
    await ask.userChoice.catch(() => {});
    ask = null;
    paint();
  });
}
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
