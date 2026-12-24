// Galería para elegir imagen sin salir de la partida: vista viva, categorías y sorteo.
import { sfx } from "../game/audio.js";
import { livePreview, mixed, still, thumbOf } from "./preview.js";

const make = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

/** items(): imágenes disponibles · done(id): ya armada · wishes(): Map imagen → [{name, color}] */
export function picker({ items, done = () => false, wishes = () => new Map() }) {
  let root, canvas, live, thumb, title, note, chips, grid, action, dice;
  let list = [], tag = "Todas", chosen = null, onPick = null, rolling = 0, back = null;

  function build() {
    canvas = make("canvas", { width: 960, height: 600 });
    live = livePreview(canvas);
    thumb = make("img", { alt: "" });
    title = make("b");
    note = make("small");
    chips = make("div", { className: "pk-chips" });
    grid = make("div", { className: "pk-grid" });
    dice = make("button", { type: "button", className: "btn", id: "pk-dice" }, make("i", { textContent: "🎲" }), "Sorpresa");
    action = make("button", { type: "button", className: "btn gold", id: "pk-go" });
    const step = (d, label) => {
      const b = make("button", { type: "button", className: "pk-step", textContent: d < 0 ? "‹" : "›" });
      b.setAttribute("aria-label", label);
      b.onclick = () => move(d);
      return b;
    };
    const stage = make("div", { className: "pk-stage" }, thumb, canvas, step(-1, "Imagen anterior"), step(1, "Imagen siguiente"), make("p", {}, title, note));
    const close = make("button", { type: "button", className: "ico", textContent: "✕" });
    close.setAttribute("aria-label", "Cerrar galería");
    close.onclick = api.close;
    const panel = make("div", { className: "pk glass" },
      make("header", {}, make("h2", { id: "pk-title" }), close),
      make("div", { className: "pk-left" }, stage, make("div", { className: "pk-foot" }, dice, action)),
      make("div", { className: "pk-right" }, chips, grid));
    root = make("section", { id: "picker", className: "overlay" }, panel);
    root.dataset.keep = "";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-labelledby", "pk-title");
    root.onclick = (e) => e.target === root && api.close();
    // Deslizar la vista grande pasa a la siguiente.
    let x0 = null;
    stage.onpointerdown = (e) => (x0 = e.clientX);
    stage.onpointerup = (e) => {
      if (x0 !== null && Math.abs(e.clientX - x0) > 45) move(e.clientX < x0 ? 1 : -1);
      x0 = null;
    };
    root.onkeydown = (e) => {
      if (e.key === "Escape") api.close();
      else if (e.key === "ArrowRight") move(1);
      else if (e.key === "ArrowLeft") move(-1);
      else return;
      e.stopPropagation();
    };
    dice.onclick = roll;
    action.onclick = () => {
      if (rolling || !chosen) return;
      const pick = onPick, id = chosen.id;
      api.close();
      pick(id);
    };
    document.body.append(root);
  }

  const cards = () => [...grid.children];
  function select(item, { alive = true, dir = 0, scroll = true } = {}) {
    chosen = item;
    thumb.src = thumbOf(item.id);
    title.textContent = item.name;
    const fans = wishes().get(item.id) || [];
    note.textContent = fans.length ? `❤ La quiere ${fans.map((f) => f.name).join(", ")}` : done(item.id) ? `${item.tag} · ✓ Ya la armaste` : item.tag;
    canvas.classList.toggle("on", alive);
    if (alive) live.show(item);
    else live.stop();
    for (const c of cards()) c.setAttribute("aria-pressed", c.dataset.id === item.id);
    if (scroll) {
      const card = grid.querySelector('[aria-pressed="true"]');
      if (card) grid.scrollTo({ top: card.offsetTop - grid.offsetTop - grid.clientHeight / 2 + card.offsetHeight / 2, behavior: still || !alive ? "auto" : "smooth" });
    }
    if (dir && !still) thumb.parentNode.animate([{ transform: `translateX(${dir * 26}px) scale(0.985)`, opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" });
  }
  function move(d) {
    if (rolling || !list.length) return;
    const i = list.findIndex((x) => x.id === chosen?.id);
    select(list[(i + d + list.length) % list.length], { dir: d });
    sfx.drop();
  }

  /** Sorteo: recorre la galería cada vez más lento hasta detenerse. */
  function roll() {
    if (rolling || list.length < 2) return;
    const fresh = list.filter((i) => i.id !== chosen?.id && !done(i.id));
    const pool = fresh.length ? fresh : list.filter((i) => i.id !== chosen?.id);
    const winner = pool[Math.floor(Math.random() * pool.length)];
    if (still) return select(winner);
    const steps = 17;
    action.disabled = dice.disabled = true;
    root.classList.add("rolling");
    let k = 0;
    const next = () => {
      const last = k === steps;
      select(last ? winner : list[Math.floor(Math.random() * list.length)], { alive: last });
      if (last) {
        rolling = 0;
        action.disabled = dice.disabled = false;
        root.classList.remove("rolling");
        return sfx.snap();
      }
      sfx.drop();
      rolling = setTimeout(next, 45 + (++k / steps) ** 3 * 330);
    };
    next();
  }

  function draw() {
    const all = items(), loved = wishes();
    const counts = new Map([["Todas", all.length]]);
    for (const i of all) counts.set(i.tag, (counts.get(i.tag) || 0) + 1);
    if (!counts.has(tag)) tag = "Todas";
    chips.replaceChildren(...[...counts.keys()].map((name) => {
      const b = make("button", { type: "button", textContent: name });
      b.setAttribute("aria-pressed", name === tag);
      b.onclick = () => { if (!rolling) { tag = name; draw(); grid.scrollTop = 0; } };
      return b;
    }));
    list = tag === "Todas" ? mixed(all) : all.filter((i) => i.tag === tag);
    // Las que pidió alguien van primero.
    list.sort((a, b) => (loved.get(b.id)?.length || 0) - (loved.get(a.id)?.length || 0));
    grid.replaceChildren(...list.map((item) => {
      const card = make("button", { type: "button", className: "pk-card" }, make("img", { alt: "", loading: "lazy", decoding: "async", src: thumbOf(item.id) }), make("span", { textContent: item.name }));
      card.dataset.id = item.id;
      card.setAttribute("aria-pressed", item.id === chosen?.id);
      if (done(item.id)) card.append(make("em", { textContent: "✓", title: "Ya la armaste" }));
      const fans = loved.get(item.id);
      if (fans) card.append(make("div", { className: "fans" }, "❤", ...fans.map((f) => { const i = make("i", { title: f.name }); i.style.background = f.color; return i; })));
      card.onclick = () => { if (!rolling) { select(item, { dir: 1, scroll: false }); sfx.drop(); } };
      card.ondblclick = () => action.click();
      return card;
    }));
  }

  const api = {
    get isOpen() { return !!root && !root.hidden; },
    open({ current, heading = "Elige la siguiente imagen", label = "Elegir esta", onPick: pick }) {
      if (!root) build();
      back = document.activeElement;
      onPick = pick;
      root.querySelector("#pk-title").textContent = heading;
      action.textContent = label;
      root.hidden = false;
      const all = items();
      chosen = all.find((i) => i.id === current) || all[0];
      draw();
      select(chosen);
      action.focus({ preventScroll: true });
    },
    close() {
      if (!api.isOpen) return;
      clearTimeout(rolling);
      rolling = 0;
      action.disabled = dice.disabled = false;
      root.classList.remove("rolling");
      live.stop();
      root.hidden = true;
      back?.focus?.({ preventScroll: true });
    },
    /** Alguien pidió una imagen o llegaron fotos nuevas. */
    refresh() {
      if (!api.isOpen || rolling) return;
      const top = grid.scrollTop;
      draw();
      grid.scrollTop = top;
    },
  };
  return api;
}
