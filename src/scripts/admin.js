import { sceneById } from "../game/scenes.js";

const $ = (s) => document.querySelector(s);
const msg = (text) => ($("#msg").textContent = text);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

async function call(path, options) {
  const res = await fetch("/api/admin" + path, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || "Algo falló"), { status: res.status });
  return data;
}

/** Borrar pide un segundo toque: así no hay borrados por accidente. */
function danger(label, action) {
  const button = el("button", { className: "btn small", textContent: label, type: "button" });
  button.onclick = async () => {
    if (button.dataset.sure) return action().then(load).catch((e) => msg(e.message));
    button.dataset.sure = 1;
    button.textContent = "¿Seguro? Toca otra vez";
    setTimeout(() => { delete button.dataset.sure; button.textContent = label; }, 3000);
  };
  return button;
}

async function load() {
  try {
    const [{ images }, { scores }] = await Promise.all([call("/images"), call("/scores")]);
    $("#login").hidden = true;
    $("#panel").hidden = $("#out").hidden = false;
    $("#images").replaceChildren(...(images.length ? images.map((image) => {
      const toggle = el("button", { className: "btn small", textContent: image.published ? "Ocultar" : "Publicar", type: "button" });
      toggle.onclick = () => call(`/images/${image.id}`, { method: "PATCH", body: JSON.stringify({ published: !image.published }) }).then(load);
      const info = el("div", {}, el("b", { textContent: `${image.title} · ${image.tag}` }), toggle, danger("Borrar", () => call(`/images/${image.id}`, { method: "DELETE" })));
      // Las ocultas no se sirven como públicas en la galería, pero aquí se siguen viendo.
      return el("article", {}, el("img", { src: `/img/${image.id}-thumb`, alt: "" }), info);
    }) : [el("p", { textContent: "Todavía no has subido imágenes. Las ilustraciones incluidas siempre están disponibles." })]));
    const titles = new Map(images.map((i) => [i.id, i.title]));
    $("#scores").replaceChildren(...(scores.length ? scores.map((s) => el("li", {},
      el("span", { textContent: `${s.name} · ${(s.ms / 1000).toFixed(1)} s · ${s.n} piezas · ${sceneById(s.img)?.name || titles.get(s.img) || s.img}${s.day ? ` · del día ${s.day}` : ""}` }),
      danger("Quitar", () => call(`/scores/${s.id}`, { method: "DELETE" })))) : [el("li", { textContent: "Sin tiempos todavía." })]));
  } catch (error) {
    if (error.status !== 401) return msg(error.message);
    $("#login").hidden = false;
    $("#panel").hidden = $("#out").hidden = true;
  }
}

$("#login").onsubmit = async (e) => {
  e.preventDefault();
  msg("");
  try {
    await call("/login", { method: "POST", body: JSON.stringify({ password: $("#password").value }) });
    $("#password").value = "";
    load();
  } catch (error) {
    msg(error.message);
  }
};
$("#out").onclick = () => call("/logout", { method: "POST" }).then(load);

const crop = $("#crop");
$("#file").onchange = async () => {
  const file = $("#file").files[0];
  if (!file) return;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const k = Math.max(1600 / bitmap.width, 1000 / bitmap.height);
    crop.getContext("2d").drawImage(bitmap, (1600 - bitmap.width * k) / 2, (1000 - bitmap.height * k) / 2, bitmap.width * k, bitmap.height * k);
    crop.hidden = false;
    msg("");
  } catch {
    msg("No pude leer esa imagen. Prueba con JPG, PNG o WebP.");
  }
};
const jpeg = (canvas, q) => new Promise((done) => canvas.toBlob(done, "image/jpeg", q));
$("#upload").onsubmit = async (e) => {
  e.preventDefault();
  if (crop.hidden) return;
  const button = e.target.querySelector("button");
  button.disabled = true;
  msg("Subiendo…");
  try {
    const small = el("canvas", { width: 480, height: 300 });
    small.getContext("2d").drawImage(crop, 0, 0, 480, 300);
    const form = new FormData();
    form.set("file", await jpeg(crop, 0.82), "imagen.jpg");
    form.set("thumb", await jpeg(small, 0.8), "mini.jpg");
    form.set("title", $("#title").value);
    form.set("tag", $("#tag").value);
    await call("/images", { method: "POST", body: form });
    e.target.reset();
    crop.hidden = true;
    msg("Publicada");
    load();
  } catch (error) {
    msg(error.message);
  }
  button.disabled = false;
};
load();
