import { Board } from "../game/board.js";
import { sceneById } from "../game/scenes.js";
import { sfx, soundOn, toggleSound } from "../game/audio.js";
import { newPieces, scatter, rng, SIZES, moveTo, joinedCount, setSpin, geometry, HINT_EVERY, TIDY_EVERY, regrid, BUZZ_EVERY } from "../../shared/rules.js";
import { social } from "./social.js";
import { picker } from "./picker.js";
import { allItems, livePreview, still } from "./preview.js";
import { album, collect } from "./album.js";
import { openGuide, closeGuide, guideSeen } from "./guide.js";
import { playMusic, toggleMusic, musicOn } from "../game/music.js";
import { sharePostcard, whatsapp } from "./share.js";
import { dailyState, finishDaily, playerId, save as saveDaily } from "./streak.js";
import { installButton } from "./install.js";

const $ = (s) => document.querySelector(s);
const read = (area, key) => { try { return JSON.parse(area.getItem("puzzlaria:" + key)); } catch { return null; } };
const write = (area, key, value) => { try { value === null ? area.removeItem("puzzlaria:" + key) : area.setItem("puzzlaria:" + key, JSON.stringify(value)); } catch {} };
const local = (k, v) => (v === undefined ? read(localStorage, k) : write(localStorage, k, v));
const clock = (ms, tenths) => {
  const s = Math.max(0, ms) / 1000;
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}${tenths ? "." + Math.floor((s * 10) % 10) : ""}`;
};
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const dot = (color) => { const i = el("i"); i.style.background = color; return i; };

const roomCode = location.pathname.match(/^\/sala\/([A-Za-z0-9]{5})/)?.[1].toUpperCase();
let custom = [];
const nameOf = (id) => sceneById(id)?.name || custom.find((i) => i.id === id)?.title || "Rompecabezas";
const tagOf = (id) => sceneById(id)?.tag || "Fantasía";
const artOf = (id) => (id.startsWith("u-") ? `/img/${id}` : `/thumbs/${id}.jpg`);
const customReady = fetch("/api/images").then((r) => r.json()).then((d) => (custom = d.images || [])).catch(() => {});

async function sourceFor(id) {
  const scene = sceneById(id);
  if (scene) return { draw: scene.draw };
  const res = await fetch(`/img/${id}`);
  if (!res.ok) throw new Error("La imagen ya no está disponible");
  return { bitmap: await createImageBitmap(await res.blob()) };
}

function toast(text, ms = 2600) {
  const t = $("#toast");
  t.textContent = text;
  t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => (t.hidden = true), ms);
}

/* ---------- galería ---------- */
const gallery = picker({
  items: () => allItems(custom),
  done: (id) => !!album()[id],
  wishes() {
    const map = new Map();
    for (const p of room?.players || []) {
      if (!p.wish || !p.online) continue;
      if (!map.has(p.wish)) map.set(p.wish, []);
      map.get(p.wish).push(p);
    }
    return map;
  },
});
customReady.then(() => gallery.refresh());

/** El anfitrión elige; los demás piden la que les gustaría. */
function chooseImage() {
  if (!roomCode) {
    return gallery.open({ current: game.img, label: "Armar esta", onPick: (img) => location.assign("/jugar/?" + new URLSearchParams({ img, n: game.n, spin: game.spin })) });
  }
  if (isHost()) return gallery.open({ current: room.cfg.img, onPick: (img) => send({ t: "config", ...room.cfg, img }) });
  gallery.open({
    current: player(room.you)?.wish || room.cfg.img, heading: "¿Cuál te gustaría armar?", label: "Pedir esta",
    onPick: (img) => { if (send({ t: "wish", img })) toast(`Le avisamos al anfitrión: «${nameOf(img)}»`); },
  });
}

/* ---------- pantalla encendida ---------- */
let awake = null, asking = false;
/** Mientras haya partida o sala abierta, el teléfono no apaga la pantalla. */
async function stayAwake() {
  const wanted = !document.hidden && (roomCode ? !!room : !!board.pieces && !board.done);
  if (!wanted) return awake?.release().catch(() => {});
  if (awake || asking || !navigator.wakeLock) return;
  asking = true;
  try {
    awake = await navigator.wakeLock.request("screen");
    awake.addEventListener("release", () => (awake = null));
  } catch {} // sin batería o sin permiso: se juega igual
  asking = false;
}
document.addEventListener("visibilitychange", stayAwake);
addEventListener("pointerup", stayAwake);

/* ---------- mesa y barra ---------- */
let mode = "solo";
const EVERY = { hint: HINT_EVERY, tidy: TIDY_EVERY, buzz: BUZZ_EVERY };
const until = { hint: 0, tidy: 0, buzz: 0 }; // en salas, cuándo vuelven a estar disponibles
let game = null; // datos de la partida en curso
const board = new Board($("#table"), $("#tray"), {
  onChange: () => (mode === "solo" ? soloChange() : raceChange()),
  onComplete: () => (mode === "solo" ? soloWin() : raceWin()),
  onGrab: (i) => { if (game) game.started = true; if (mode === "coop") send({ t: "grab", i }); },
  onDragMove: (i, x, y) => { if (mode === "coop") throttledMove(i, x, y); },
  onDrop: (i, x, y) => { if (mode === "coop") { pendingMove = null; send({ t: "drop", i, x: Math.round(x), y: Math.round(y) }); } },
  onRotate: (i) => { if (mode === "coop") send({ t: "rotate", i }); },
});

// En una sala, la lista de jugadores ocupa el costado: las piezas se acomodan al lado.
if (roomCode) board.side = 186;

function status(joined = board.joined) {
  if (!game) return;
  $("#count").textContent = `${joined}/${game.n}`;
  $("#bar").style.width = `${(joined / game.n) * 100}%`;
}
function header(sub) {
  $("#name").textContent = nameOf(game.img);
  $("#sub").textContent = sub;
}
function controls() {
  const playing = !board.done;
  $("#tools").hidden = !playing;
  $("#turn").hidden = !game.spin;
  $("#hint").hidden = mode === "carrera"; // en carrera no hay atajos
  $("#trayBtn").hidden = mode === "coop";
  $("#trayBtn").setAttribute("aria-pressed", board.useTray);
}

const menu = $("#menu");
function showMenu(open) {
  menu.hidden = !open;
  $("#menuBtn").setAttribute("aria-expanded", open);
}
$("#menuBtn").onclick = () => showMenu(menu.hidden);
$("#sound").setAttribute("aria-checked", soundOn());
$("#sound").onclick = () => { $("#sound").setAttribute("aria-checked", toggleSound()); sfx.pop(); };
$("#music").setAttribute("aria-checked", musicOn());
$("#music").onclick = () => $("#music").setAttribute("aria-checked", toggleMusic());
installButton($("#install"), (text) => { showMenu(false); toast(text, 8000); });
$("#full").hidden = !document.documentElement.requestFullscreen;
$("#full").onclick = () => {
  showMenu(false);
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
};
$("#help").onclick = () => { showMenu(false); openGuide(); };
$("#l-help").onclick = () => openGuide();
$("#see").onclick = () => {
  const peek = $("#peek");
  if (!board.image) return;
  if (peek.hidden) peek.src = board.image.toDataURL("image/jpeg", 0.88);
  peek.hidden = !peek.hidden;
  $("#see").setAttribute("aria-pressed", !peek.hidden);
};
$("#peek").onclick = () => $("#see").click();
$("#fit").onclick = () => board.fit();
$("#turn").onclick = () => board.selected && !board.selected.fixed ? board.turn(board.selected) : toast("Primero toca una pieza suelta");
$("#trayBtn").onclick = () => {
  if (board.locked) return;
  board.setTray(!board.useTray);
  local("tray", board.useTray);
  $("#trayBtn").setAttribute("aria-pressed", board.useTray);
  saveLocal();
};
$("#hint").onclick = () => {
  if (board.locked || waitFor("hint")) return;
  game.started = true;
  game.assisted = true;
  if (mode === "coop") return send({ t: "hint" });
  game.hintAt = game.time;
  board.hint();
  paintWaits();
};
$("#tidy").onclick = () => {
  if (board.locked || waitFor("tidy")) return;
  if (mode === "coop") return send({ t: "tidy", aspect: board.playAspect() });
  if (!board.tidy()) return toast("No quedan piezas sueltas");
  game.started = true;
  if (roomCode) until.tidy = performance.now() + TIDY_EVERY;
  else game.tidyAt = game.time;
  $("#trayBtn").setAttribute("aria-pressed", false);
  saveLocal();
  paintWaits();
};
/** Milisegundos que faltan para volver a usar la pista o reagrupar. */
function waitFor(kind) {
  if (roomCode) return Math.max(0, until[kind] - performance.now());
  const at = game?.[kind + "At"];
  return at == null ? 0 : Math.max(0, at + EVERY[kind] - game.time);
}
function paintWaits() {
  for (const button of document.querySelectorAll("[data-cool]")) {
    const kind = button.dataset.cool;
    const s = Math.ceil(waitFor(kind) / 1000);
    const text = s ? s + "s" : "";
    if ((button.dataset.wait || "") === text) continue;
    if (s) button.dataset.wait = text;
    else delete button.dataset.wait;
    button.disabled = !!s;
  }
}
addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!$("#peek").hidden) $("#see").click();
  showMenu(false);
  $("#who").hidden = true;
});
// Tocar afuera cierra lo que esté abierto; si fue sobre la mesa, ese toque no mueve piezas.
document.addEventListener("pointerdown", (e) => {
  let closed = false;
  if (!menu.hidden && !e.target.closest("#menu, #menuBtn")) { showMenu(false); closed = true; }
  if (!$("#who").hidden && !e.target.closest("#who")) { $("#who").hidden = true; closed = true; }
  if (!$("#peek").hidden && !e.target.closest("#peek, #see")) {
    $("#see").click();
    closed = true;
  }
  if (!e.target.closest("[data-keep]") && lounge?.dismiss(e.target)) closed = true;
  if (!$("#result").hidden && !e.target.closest("#result, #chat, #chatBtn, #feed, [data-keep]")) {
    $("#r-hide").click();
    closed = true;
  }
  if (closed && e.target === board.cv) e.stopPropagation();
}, true);

const wantsTray = (n) => local("tray") ?? (innerWidth < 760 && n >= 24);
const packPieces = () => board.pieces.map((p) => [Math.round(p.x), Math.round(p.y), p.rot, p.g, p.tray ? 1 : 0, p.fixed ? 1 : 0]);
const unpack = (n, rows) => newPieces(n).map((p, i) => {
  const [x, y, rot, g, tray, fixed] = rows[i];
  return Object.assign(p, { x, y, rot, g, tray: !!tray, fixed: !!fixed });
});

async function build(cfg, seed, saved, { remote = false, pieces: given = null, same = false } = {}) {
  const source = await sourceFor(cfg.img);
  const useTray = !remote && wantsTray(cfg.n);
  let pieces = given || (saved ? unpack(cfg.n, saved) : null);
  const fresh = !pieces;
  // Puede haber un avance guardado de antes de que se votara quitar el giro.
  if (!fresh && !cfg.spin) setSpin(pieces, false);
  if (fresh) {
    pieces = newPieces(cfg.n);
    for (const p of pieces) p.tray = useTray;
  }
  $("#result").hidden = $("#r-show").hidden = $("#peek").hidden = true;
  $("#tray").hidden = !useTray;
  if (fresh) {
    // Primero se mide la mesa y después se reparten las piezas según su forma.
    board.pieces = null;
    board.geo = { n: cfg.n };
    board.done = false;
    board.resize();
    const tray = pieces.map((p) => p.tray);
    scatter(pieces, cfg.n, cfg.spin, board.playAspect(), rng(same ? seed : seed + Math.floor(Math.random() * 1e6)));
    pieces.forEach((p, i) => (p.tray = tray[i]));
    // El reparto depende de la pantalla; en el del día, los giros son iguales para todos.
    if (same && cfg.spin) {
      const turns = rng(seed + 1);
      for (const p of pieces) p.rot = Math.floor(turns() * 4);
    }
  }
  playMusic(tagOf(cfg.img));
  board.setup({ source, n: cfg.n, seed, pieces, spin: !!cfg.spin, useTray: pieces.some((p) => p.tray) || useTray, remote });
}

/* ---------- final ---------- */
let result = null; // lo que se comparte
$("#r-card").onclick = async () => {
  const button = $("#r-card");
  button.disabled = true;
  try {
    const done = await sharePostcard(result, (g) => (board.source.draw ? board.source.draw(g, 2.4) : g.drawImage(board.image, 0, 0)));
    if (done === "saved") toast("Postal guardada en tus descargas");
  } catch {
    toast("No se pudo crear la postal");
  }
  button.disabled = false;
};
function showResult({ title, sub, rows = [], rank = false, actions = true, share = null }) {
  const panel = $("#result");
  result = share && { img: game.img, name: nameOf(game.img), n: game.n, spin: game.spin, who: local("name") || "", ...share };
  $("#r-share").hidden = !result;
  if (result) $("#r-wa").href = whatsapp(result);
  playMusic(tagOf(game.img), true);
  $("#r-title").textContent = title;
  $("#r-sub").textContent = sub;
  $("#r-rank").hidden = !rank;
  $("#r-list").replaceChildren(...rows.map((r, i) => el("li", {}, el("b", { textContent: r.pos ?? i + 1 }), el("span", { textContent: r.name }), r.value)));
  $("#r-actions").hidden = !actions;
  $("#tools").hidden = true;
  if ($("#r-show").hidden) panel.hidden = false;
}
// La imagen terminada se acomoda sobre el panel, aunque este cambie de alto.
new ResizeObserver(() => {
  const panel = $("#result");
  if (!panel.offsetHeight) return;
  board.donePadding = Math.min(panel.offsetHeight + 20, innerHeight * 0.5);
  board.fit();
}).observe($("#result"));
$("#r-hide").onclick = () => {
  $("#result").hidden = true;
  $("#r-show").hidden = false;
  board.donePadding = 74;
  board.fit();
};
$("#r-show").onclick = () => {
  $("#result").hidden = false;
  $("#r-show").hidden = true;
};

/* =================== individual =================== */
const saveKey = () => (game.day ? `day:${game.day}` : `game:${game.img}:${game.n}:${game.spin}`);
function saveLocal() {
  if (!game || !board.pieces || board.done) return;
  if (mode === "solo" && game.started) local(saveKey(), { p: packPieces(), t: game.time, seed: game.seed, token: game.token, assisted: game.assisted, hintAt: game.hintAt, tidyAt: game.tidyAt });
  if (mode === "carrera") write(sessionStorage, `room:${roomCode}:${game.round}`, packPieces());
}

/** Reto recibido por enlace: el tiempo que hay que superar. */
function rivalFrom(q) {
  const ms = Number(q.get("reto"));
  if (!(ms >= 1000 && ms < 86400000)) return null;
  return { ms, name: (q.get("de") || "").replace(/[<>\s]+/g, " ").trim().slice(0, 18) || "Tu amigo" };
}

async function solo() {
  const q = new URLSearchParams(location.search);
  if (q.has("dia")) return playDaily(q);
  const img = q.get("img"), n = Number(q.get("n")) || 24, spin = q.get("spin") === "0" ? 0 : 1;
  await customReady;
  if (!SIZES[n] || !(sceneById(img) || custom.some((i) => i.id === img))) return location.replace("/#galeria");
  game = { img, n, spin, time: 0, started: false, assisted: false, token: null, seed: 1 + Math.floor(Math.random() * 1e9), rival: rivalFrom(q) };
  await openSolo({ img, n, spin }, `Individual · ${n} piezas`);
}

async function playDaily(q) {
  const today = await (await fetch("/api/daily")).json();
  game = { ...today, time: 0, started: false, assisted: false, token: null, rival: q.get("dia") === today.day ? rivalFrom(q) : null };
  const { done } = dailyState(today.day);
  if (!done) return openSolo({ daily: true, pid: playerId() }, `Del día · ${today.n} piezas`);
  // Ya lo armó hoy: se muestra terminado, con la tabla al día.
  const pieces = newPieces(game.n), { pw, ph } = geometry(game.n);
  for (const p of pieces) Object.assign(p, { x: (p.c + 0.5) * pw, y: (p.r + 0.5) * ph, g: 0, fixed: true });
  await build(game, game.seed, null, { pieces });
  game.finalMs = done.ms;
  game.token = done.token;
  game.assisted = done.assisted;
  header(`Del día · ${game.n} piezas`);
  board.finish();
  controls();
  status();
  dailyResult(done, today.top);
}

async function openSolo(start, sub) {
  let saved = local(saveKey());
  if (saved?.p?.length === game.n) Object.assign(game, { time: saved.t, seed: saved.seed, token: saved.token, assisted: saved.assisted, hintAt: saved.hintAt, tidyAt: saved.tidyAt, started: true });
  else saved = null;
  await build(game, game.seed, saved?.p, { same: !!game.day });
  header(game.rival ? `Reto de ${game.rival.name} · ${clock(game.rival.ms)}` : sub);
  controls();
  status();
  if (!game.token) {
    fetch("/api/start", { method: "POST", body: JSON.stringify(start) })
      .then((r) => r.json()).then((d) => (game.token = d.token)).catch(() => {});
  }
  stayAwake();
  if (!saved && !guideSeen()) openGuide(); // el reloj parte con la primera jugada
  else if (!saved && game.rival) toast(`${game.rival.name} lo armó en ${clock(game.rival.ms, true)}. ¡Tu turno!`, 4500);
}

function soloChange() {
  game.started = true;
  status();
  saveLocal();
}

function soloWin() {
  const ms = Math.round(game.time);
  local(saveKey(), null);
  board.finish();
  status();
  game.finalMs = ms;
  collect(game.img, { n: game.n, ms: game.assisted ? 0 : ms, solo: true });
  stayAwake();
  $("#r-name").value = local("name") || "";
  if (game.day) {
    const state = finishDaily(game.day, { ms, assisted: game.assisted, token: game.token });
    return dailyResult(state);
  }
  const duel = game.rival && (ms < game.rival.ms ? `Le ganaste a ${game.rival.name} por ${clock(game.rival.ms - ms, true)}` : `${game.rival.name} sigue arriba por ${clock(ms - game.rival.ms, true)}`);
  showResult({
    title: game.rival ? (ms < game.rival.ms ? "¡Reto superado!" : "¡Completo!") : "¡Completo!",
    sub: [`${nameOf(game.img)} · ${game.n} piezas · ${clock(ms, true)}`, duel, game.assisted && "con pistas, fuera del ranking"].filter(Boolean).join(" · "),
    rank: !game.assisted && !!game.token,
    share: { ms },
  });
}

/** Final del rompecabezas del día: racha, puesto y tabla. */
function dailyResult(state, top = []) {
  const ranked = state.rank > 0;
  $("#r-name").value = local("name") || "";
  $("#r-again").hidden = true;
  showResult({
    title: ranked ? `Puesto ${state.rank} de hoy` : "¡El de hoy, listo!",
    sub: [`${clock(state.ms, true)}`, `🔥 ${state.streak} ${state.streak === 1 ? "día" : "días seguidos"}`, state.assisted ? "con pistas, fuera del ranking" : "mañana hay otro"].join(" · "),
    rows: top.slice(0, 5).map((r) => ({ name: r.name, value: clock(r.ms, true) })),
    rank: !ranked && !state.assisted && !!state.token,
    share: { ms: state.ms, day: game.day },
  });
}

$("#r-rank").onsubmit = async (e) => {
  e.preventDefault();
  const name = $("#r-name").value.trim();
  if (!name) return;
  local("name", name);
  const button = e.target.querySelector("button");
  button.disabled = true;
  try {
    const res = await fetch(game.day ? "/api/daily" : "/api/scores", { method: "POST", body: JSON.stringify({ token: game.token, name, ms: game.finalMs }) });
    const out = await res.json();
    if (!res.ok) throw new Error(out.error);
    if (game.day) {
      const state = { ...dailyState(game.day).done, rank: out.rank, ms: out.ms };
      saveDaily(state);
      dailyResult(state, out.top);
    } else {
      const { top } = await (await fetch("/api/scores?" + new URLSearchParams({ img: game.img, n: game.n, spin: game.spin }))).json();
      showResult({ title: `Puesto ${out.rank}`, sub: `${nameOf(game.img)} · ${game.n} piezas`, rows: top.slice(0, 5).map((r) => ({ name: r.name, value: clock(r.ms, true) })), share: { ms: game.finalMs } });
    }
  } catch (error) {
    toast(error.message || "No se pudo guardar");
  }
  button.disabled = false;
};

/* =================== salas =================== */
let socket = null, room = null, building = null, queue = [], retry = 0, pendingMove = null, moveTimer = 0, lastCursor = 0;
let key = read(sessionStorage, "key");
if (!key) write(sessionStorage, "key", (key = crypto.randomUUID()));

/** Devuelve true si el mensaje salió. */
const send = (message) => socket?.readyState === 1 && (socket.send(JSON.stringify(message)), true);
function throttledMove(i, x, y) {
  pendingMove = { t: "move", i, x: Math.round(x), y: Math.round(y) };
  if (moveTimer) return;
  moveTimer = setTimeout(() => {
    moveTimer = 0;
    if (pendingMove) send(pendingMove);
    pendingMove = null;
  }, 55);
}
board.hooks.onCursor = (x, y) => {
  if (mode !== "coop" || performance.now() - lastCursor < 110) return;
  lastCursor = performance.now();
  send({ t: "cursor", x: Math.round(x), y: Math.round(y) });
};

const lounge = roomCode ? social({ send, toast, onMessage: () => sfx.turn(), onReaction: () => sfx.pop() }) : null;

/** Tocar a otro jugador abre su tarjeta. */
function aimable(node, p) {
  if (p.muted) node.append(el("s", { textContent: "🔇", title: "Silenciado por el anfitrión" }));
  if (p.id === room.you || !p.online) return node;
  node.setAttribute("role", "button");
  node.tabIndex = 0;
  node.title = `Opciones para ${p.name}`;
  node.dataset.keep = "";
  node.onclick = () => openWho(p.id);
  node.onkeydown = (e) => { if (e.key === "Enter") openWho(p.id); };
  return node;
}

// A quién no quiero escuchar yo, sin que los demás lo noten.
const ignored = new Set(read(sessionStorage, "ignored:" + roomCode) || []);
function openWho(id) {
  const p = player(id), box = $("#who");
  if (!p) return (box.hidden = true);
  box.dataset.id = id;
  $("#w-name").replaceChildren(dot(p.color), p.name);
  const row = (icon, label, act, bad) => {
    const b = el("button", { type: "button", className: bad ? "bad" : "" }, el("i", { textContent: icon }), el("span", { textContent: label }));
    b.onclick = () => act(b);
    return b;
  };
  const shut = (act) => () => { box.hidden = true; act(); };
  const mine = ignored.has(id);
  const rows = [
    row("🎭", "Enviar emoji o sticker", shut(() => lounge.aim(id))),
    row(mine ? "🔔" : "🔕", mine ? "Volver a escucharlo" : "Silenciar solo para mí", shut(() => {
      mine ? ignored.delete(id) : ignored.add(id);
      write(sessionStorage, "ignored:" + roomCode, [...ignored]);
      toast(mine ? `Vuelves a ver los mensajes de ${p.name}` : `No verás mensajes, stickers ni zumbidos de ${p.name}`);
    })),
  ];
  if (isHost()) {
    rows.push(el("hr"),
      row(p.muted ? "🔈" : "🔇", p.muted ? "Quitar silencio en la sala" : "Silenciar en la sala", shut(() => send({ t: "mute", id, on: !p.muted }))),
      row("★", "Hacer anfitrión", shut(() => send({ t: "host", id }))),
      row("🚪", "Sacar de la sala", (b) => {
        if (b.dataset.sure) return shut(() => { send({ t: "kick", id }); if (!room.closed) toast("Si quieres que no entre nadie más, cierra la sala", 4500); })();
        b.dataset.sure = 1;
        b.lastChild.textContent = "¿Seguro? Toca otra vez";
      }, true),
      row(room.closed ? "🔓" : "🔒", room.closed ? "Abrir la sala a gente nueva" : "Cerrar la sala a gente nueva", shut(() => send({ t: "close", on: !room.closed }))));
  }
  $("#w-list").replaceChildren(...rows);
  box.hidden = false;
}

const player = (id) => room?.players.find((p) => p.id === id);
const isHost = () => room && room.host === room.you;
const inviteUrl = () => `${location.origin}/sala/${roomCode}`;
const modeName = () => (room.cfg.mode === "coop" ? "En equipo" : "Carrera");

/** No se puede entrar (o seguir) en la sala: se explica y se ofrece volver al inicio. */
function turnedAway(title, text) {
  write(sessionStorage, "in:" + roomCode, null);
  room = null;
  closeGuide();
  gallery.close();
  stayAwake();
  live.stop();
  playMusic(null);
  document.body.classList.add("away");
  $("#lobby").hidden = $("#l-join").hidden = false;
  $("#l-room").hidden = $("#l-pick").hidden = $("#l-live").hidden = true;
  $("#l-join h2").textContent = title;
  $("#l-what").textContent = text;
  $("#l-form").replaceWith(el("a", { className: "btn gold wide", href: "/", textContent: "Ir al inicio" }));
  if (!$("#l-art").getAttribute("src")) $("#l-art").src = "/og.jpg";
}

async function enterRoom() {
  $("#lobby").hidden = false;
  $("#tools").hidden = true;
  const res = await fetch("/api/rooms/" + roomCode);
  if (!res.ok) return turnedAway("Esa sala no existe", "Puede que haya expirado. Crea una nueva desde el inicio.");
  const info = await res.json();
  mode = info.mode;
  await customReady;
  $("#l-art").src = artOf(info.img);
  $("#l-what").textContent = `${nameOf(info.img)} · ${info.n} piezas · ${info.mode === "coop" ? "en equipo" : "carrera"}`;
  $("#l-name").value = local("name") || "";
  const go = () => {
    $("#l-join").hidden = true;
    connect();
  };
  $("#l-form").onsubmit = (e) => {
    e.preventDefault();
    const name = $("#l-name").value.trim();
    if (!name) return;
    local("name", name);
    write(sessionStorage, "in:" + roomCode, true);
    go();
  };
  if (read(sessionStorage, "in:" + roomCode)) go();
}

function connect() {
  const q = new URLSearchParams({ key, name: local("name") || "Anónimo" });
  socket = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/${roomCode}?${q}`);
  socket.onopen = () => (retry = 0);
  socket.onmessage = (e) => {
    const message = JSON.parse(e.data);
    // Mientras se arma la mesa, los mensajes esperan su turno.
    if (building) return queue.push(message);
    handle(message);
  };
  socket.onclose = (e) => {
    if (e.code === 4001) return turnedAway("La sala está llena", "Caben hasta 8 personas a la vez. Prueba en un rato o crea otra sala.");
    if (e.code === 4003) return turnedAway("Saliste de la sala", "El anfitrión te sacó de esta sala.");
    if (e.code === 4004) return turnedAway("La sala está cerrada", "El anfitrión ya no deja entrar a gente nueva.");
    toast("Reconectando…");
    setTimeout(connect, Math.min(8000, 800 * 2 ** retry++));
  };
}
setInterval(() => send({ t: "ping" }), 25000);

function handle(m) {
  if (m.t === "state") return onState(m);
  if (!room) return;
  if (m.t === "chat") { if (!ignored.has(m.message.id)) lounge.add(m.message); }
  else if (m.t === "react") { if (!ignored.has(m.from)) lounge.react(m); }
  else if (m.t === "muted") toast("El anfitrión te silenció");
  else if (m.t === "buzz") {
    if (m.name) return ignored.has(m.from) ? undefined : buzzed(m.name);
    until.buzz = performance.now() + m.left;
    paintWaits();
    if (m.left === BUZZ_EVERY) toast("📳 Zumbido enviado", 1600);
  }
  else if (m.t === "hint" || m.t === "tidy") {
    until[m.t] = performance.now() + m.left;
    paintWaits();
    if (m.list && board.pieces && mode === "coop") {
      const from = board.positions();
      board.apply(m.list);
      if (!board.drag) board.fit();
      board.glide(from);
    }
    if (m.by && m.by !== room.you) toast(`${player(m.by)?.name || "Alguien"} ${m.t === "hint" ? "usó la pista" : "reagrupó las piezas"}`);
  }
  else if (m.t === "vote") lounge.setVote(m.vote, m.result);
  else if (m.t === "slow") lounge.slow();
  else if (m.t === "wait") toast(`Espera ${m.s} s para proponer otro cambio`);
  else if (m.t === "players") {
    const before = new Map(room.players.map((p) => [p.id, p.wish]));
    Object.assign(room, { players: m.players, host: m.host, closed: m.closed, status: m.status });
    const fan = isHost() && m.players.find((p) => p.wish && p.id !== room.you && p.wish !== before.get(p.id));
    if (fan) toast(`❤ ${fan.name} quiere armar «${nameOf(fan.wish)}»`, 4000);
    gallery.refresh();
    drawRoom();
  } else if (m.t === "locks") setLocks(m.locks);
  else if (!board.pieces || mode !== "coop") return;
  else if (m.t === "pieces") {
    board.apply(m.list, { celebrate: m.joined ?? false });
    status(m.total);
  } else if (m.t === "move") {
    if (board.drag?.p?.g !== board.pieces[m.i].g) {
      moveTo(board.pieces, m.i, m.x, m.y);
      board.raise(board.pieces[m.i].g);
      board.dirty = true;
    }
  } else if (m.t === "cursor") {
    const p = player(m.id);
    if (p) board.cursors.set(m.id, { x: m.x, y: m.y, color: p.color, name: p.name, at: performance.now() });
  } else if (m.t === "deny") {
    board.release();
    board.apply(m.pieces);
    setLocks(m.locks);
  } else if (m.t === "done") {
    room.status = "done";
    room.teamMs = m.teamMs;
    board.release();
    board.apply(m.pieces);
    board.finish();
    roomResult();
  }
}

function setLocks(locks) {
  board.locks.clear();
  for (const [g, id] of Object.entries(locks)) if (id !== room.you) board.locks.set(+g, player(id)?.color || "#fff");
  board.dirty = true;
}

async function onState(m) {
  room = m;
  mode = m.cfg.mode;
  const n = m.cfg.n;
  game = { ...m.cfg, round: m.round, started: true };
  room.startAt = performance.now() + m.startIn;
  until.hint = performance.now() + m.hintIn;
  until.tidy = performance.now() + m.tidyIn;
  until.buzz = performance.now() + m.buzzIn;
  header(`${modeName()} · Sala ${roomCode}`);
  lounge.state({ ...m, chat: m.chat.filter((c) => !ignored.has(c.id)) });
  drawRoom();
  stayAwake();
  if (m.status === "lobby") return void (guideSeen() || openGuide());
  // Empieza la partida: nada debe quedar tapando la mesa.
  if (m.status === "playing") { gallery.close(); closeGuide(); $("#who").hidden = true; }
  const same = board.round === m.round && !!board.pieces;
  // La votación pudo cambiar la cantidad de piezas; quien ya terminó su carrera se queda como está.
  const resized = same && board.geo.n !== n && !(mode === "carrera" && board.done);
  if (!same || resized) {
    building = true;
    try {
      const remote = mode === "coop";
      let pieces = remote && m.pieces ? unpack(n, m.pieces.map(([, x, y, rot, g, fixed]) => [x, y, rot, g, 0, fixed])) : null;
      let saved = remote ? null : resized ? packPieces() : read(sessionStorage, `room:${roomCode}:${m.round}`);
      if (resized) board.release();
      if (saved && saved.length !== n) {
        // En carrera cada navegador traduce su propio avance a las piezas nuevas.
        if (SIZES[saved.length]) {
          const tray = resized ? board.useTray : wantsTray(n);
          pieces = regrid(unpack(saved.length, saved), saved.length, n, board.geo ? board.playAspect() : 1.3);
          setSpin(pieces, !!m.cfg.spin);
          for (const p of pieces) p.tray = tray && !p.fixed && pieces.filter((q) => q.g === p.g).length === 1;
        }
        saved = null;
      }
      await build(m.cfg, m.seed, saved, { remote, pieces });
      board.round = m.round;
      if (!remote) {
        saveLocal();
        send({ t: "progress", joined: board.joined });
      }
    } catch (error) {
      toast(error.message, 6000);
    }
    building = null;
  } else {
    // Misma ronda: puede que la votación haya cambiado el giro.
    const spin = !!m.cfg.spin;
    if (mode === "coop" && m.pieces) {
      board.release();
      board.spin = spin;
      board.apply(m.pieces);
      board.fit();
    } else if (spin !== board.spin) {
      board.release();
      board.spin = spin;
      if (!board.done) {
        setSpin(board.pieces, spin);
        board.renderTray();
        board.dirty = true;
        saveLocal();
      }
    }
  }
  setLocks(m.locks);
  controls();
  status(mode === "coop" ? joinedCount(board.pieces) : board.done ? n : board.joined);
  if (mode === "coop" && m.status === "done") {
    board.finish();
    roomResult();
  }
  drawRoom();
  queue.splice(0).forEach(handle);
}

function raceChange() {
  if (mode !== "carrera") return;
  status();
  saveLocal();
  send({ t: "progress", joined: board.joined });
}
function raceWin() {
  if (mode !== "carrera") return;
  board.finish();
  lounge.canPropose(false);
  status();
  const elapsed = performance.now() - room.startAt;
  send({ t: "finish" });
  showResult({ title: "¡Terminaste!", sub: `${clock(elapsed, true)} · esperando los tiempos…`, actions: false });
}

const live = livePreview($("#l-live"));
function drawRoom() {
  const lobby = room.status === "lobby";
  $("#lobby").hidden = !lobby;
  lounge.place(lobby);
  lounge.players(room.players, room.you);
  lounge.canPropose(room.status === "playing" && !board.done);
  const alone = !room.players.some((p) => p.online && p.id !== room.you);
  $("#buzz").hidden = $("#l-buzz").hidden = alone;
  $("#l-join").hidden = true;
  $("#l-room").hidden = false;
  if (lobby) {
    playMusic(null);
    board.pieces = null;
    board.done = false;
    board.round = null;
    board.cv.getContext("2d").clearRect(0, 0, board.cv.width, board.cv.height);
    $("#tray").hidden = $("#tools").hidden = $("#result").hidden = $("#r-show").hidden = $("#players").hidden = true;
    $("#countdown").hidden = true;
    if ($("#l-art").dataset.img !== room.cfg.img) {
      $("#l-art").dataset.img = room.cfg.img;
      $("#l-art").src = artOf(room.cfg.img);
      const item = allItems(custom).find((i) => i.id === room.cfg.img);
      $("#l-live").hidden = still || !item?.draw;
      live.show(item?.draw ? item : null);
    }
    $("#l-pick").hidden = false;
    $("#l-pick span").textContent = isHost() ? "Elegir imagen" : "Pedir otra";
    $("#l-close").hidden = !isHost();
    $("#l-close").textContent = room.closed ? "🔒 Sala cerrada · abrir" : "🔓 Sala abierta · cerrar";
    $("#l-code").textContent = roomCode;
    $("#l-info").textContent = `${modeName()} · ${nameOf(room.cfg.img)} · ${room.cfg.n} piezas · ${room.cfg.spin ? "con" : "sin"} giro`;
    $("#l-whats").href = "https://wa.me/?text=" + encodeURIComponent(`Armemos «${nameOf(room.cfg.img)}» en Puzzlaria: ${inviteUrl()}`);
    $("#l-players").replaceChildren(...room.players.filter((p) => p.online).map((p) =>
      aimable(el("li", {}, dot(p.color), p.name + (p.id === room.host ? " ★" : "") + (p.id === room.you ? " (tú)" : "")), p)));
    $("#l-host").hidden = !isHost();
    $("#l-wait").hidden = isHost();
    for (const [id, key] of [["#l-n", "n"], ["#l-spin", "spin"]]) for (const b of $(id).children) b.setAttribute("aria-pressed", +b.value === room.cfg[key]);
    return;
  }
  live.stop();
  delete $("#l-art").dataset.img;
  const list = room.players.filter((p) => p.online || p.joined);
  const panel = $("#players");
  panel.hidden = board.done;
  panel.replaceChildren(...list.map((p) => {
    const row = el("div", { className: "pl" + (p.online ? "" : " off") }, dot(p.color), el("span", { textContent: p.name + (p.id === room.you ? " (tú)" : "") }));
    row.append(el("em", { textContent: room.cfg.mode === "carrera" ? (p.ms ? clock(p.ms, true) : `${Math.round((p.joined / room.cfg.n) * 100)}%`) : "" }));
    if (room.cfg.mode === "carrera") {
      const fill = el("b");
      fill.style.cssText = `width:${(p.joined / room.cfg.n) * 100}%;background:${p.color}`;
      row.append(el("u", {}, fill));
    }
    return aimable(row, p);
  }), $("#buzz"));
  if (room.cfg.mode === "carrera" && (player(room.you)?.ms || room.status === "done")) roomResult();
  if (room.cfg.mode === "coop" && board.done) roomResult();
}

function roomResult() {
  const host = isHost();
  let title, sub, rows;
  if (room.cfg.mode === "coop") {
    title = "¡Lo lograron!";
    sub = `${nameOf(room.cfg.img)} · ${room.cfg.n} piezas en ${clock(room.teamMs, true)}`;
    rows = room.players.filter((p) => p.online).map((p) => ({ pos: "★", name: p.name, value: "" }));
  } else {
    const ranked = room.players.filter((p) => p.ms).sort((a, b) => a.ms - b.ms);
    const rest = room.players.filter((p) => !p.ms && p.online);
    const mine = ranked.findIndex((p) => p.id === room.you);
    title = mine === 0 ? "¡Ganaste!" : mine > 0 ? `Llegaste en el puesto ${mine + 1}` : "Carrera terminada";
    sub = `${nameOf(room.cfg.img)} · ${room.cfg.n} piezas`;
    rows = [...ranked.map((p) => ({ name: p.name, value: clock(p.ms, true) })), ...rest.map((p) => ({ pos: "…", name: p.name, value: "armando" }))];
  }
  $("#players").hidden = true;
  const over = room.status === "done";
  $("#r-again").hidden = !host;
  $("#r-other").textContent = host ? "🖼 Otra imagen" : "❤ Pedir otra imagen";
  // Una sola vez por partida, aunque se recargue la página.
  if (read(sessionStorage, "got:" + roomCode) !== room.round) {
    const ms = room.cfg.mode === "coop" ? room.teamMs : player(room.you)?.ms;
    if (ms) {
      write(sessionStorage, "got:" + roomCode, room.round);
      collect(room.cfg.img, { n: room.cfg.n, ms });
    }
  }
  const mine = room.cfg.mode === "coop" ? room.teamMs : player(room.you)?.ms;
  showResult({ share: over && mine ? { ms: mine, team: room.cfg.mode === "coop" } : null, title, sub: over && !host ? sub + " · el anfitrión puede lanzar otra" : sub, rows, actions: over });
}

$("#r-again").onclick = () => {
  if (roomCode) return send({ t: "start" });
  local(saveKey(), null);
  location.reload();
};
$("#r-other").onclick = $("#l-pick").onclick = chooseImage;
$("#l-start").onclick = () => send({ t: "start" });
for (const [id, key] of [["#l-n", "n"], ["#l-spin", "spin"]]) {
  $(id).onclick = (e) => { if (e.target.value) send({ t: "config", ...room.cfg, [key]: +e.target.value }); };
}
$("#l-close").onclick = () => send({ t: "close", on: !room.closed });
$("#l-copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(inviteUrl());
    toast("Enlace copiado");
  } catch {
    toast(inviteUrl(), 8000);
  }
};
// En el celular la tira de jugadores puede ocupar varias líneas: los avisos van debajo de ella.
new ResizeObserver(() => {
  const { height, bottom } = $("#players").getBoundingClientRect();
  if (height) document.documentElement.style.setProperty("--below", `${Math.round(bottom) + 8}px`);
  else document.documentElement.style.removeProperty("--below");
  // Y las piezas también parten debajo de ella.
  const top = height ? Math.round(bottom) + 8 : 0;
  if (Math.abs((board.top || 0) - top) < 4) return;
  board.top = top;
  if (board.pieces && !board.drag) board.fit();
}).observe($("#players"));

/* ---------- zumbido ---------- */
for (const button of [$("#buzz"), $("#l-buzz")]) {
  button.onclick = () => {
    if (!waitFor("buzz")) send({ t: "buzz" });
  };
}
const TITLE = document.title;
let buzzedAt = -1e9;
function buzzed(name) {
  if (document.hidden) document.title = `📳 ¡${name} te llama!`;
  // Si varios zumban a la vez, se sacude una sola vez.
  if (performance.now() - buzzedAt < 2500) return toast(`📳 ${name} también te llama`);
  buzzedAt = performance.now();
  sfx.buzz();
  try { navigator.vibrate?.([350, 120, 350, 120, 500]); } catch {}
  const alarm = $("#alarm");
  $("#alarm-who").textContent = `${name} te está llamando`;
  alarm.hidden = false;
  clearTimeout(buzzed.timer);
  buzzed.timer = setTimeout(() => (alarm.hidden = true), 2200);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const steps = Array.from({ length: 22 }, (_, i) => {
    const fade = 1 - i / 22;
    return { transform: `translate(${(i % 2 ? -14 : 14) * fade}px, ${(i % 3 - 1) * 8 * fade}px) rotate(${(i % 2 ? -0.9 : 0.9) * fade}deg)` };
  });
  document.body.animate([...steps, { transform: "none" }], { duration: 1100 });
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) document.title = TITLE; });

/* ---------- reloj ---------- */
let last = performance.now(), shown = -1;
setInterval(() => {
  const now = performance.now(), dt = now - last;
  last = now;
  for (const [id, c] of board.cursors) if (now - c.at > 4000) { board.cursors.delete(id); board.dirty = true; }
  if (!game) return;
  paintWaits();
  if (!roomCode) {
    if (game.started && !board.done && !document.hidden && board.pieces) {
      game.time += Math.min(dt, 1000);
      if (Math.floor(game.time / 3000) !== shown) { shown = Math.floor(game.time / 3000); saveLocal(); }
    }
    $("#time").textContent = clock(board.done ? game.finalMs : game.time);
    return;
  }
  if (!room || room.status === "lobby") return ($("#time").textContent = "0:00");
  const left = room.startAt - now;
  const box = $("#countdown"), number = box.firstElementChild;
  board.frozen = left > 0;
  if (left > 0 || (left > -900 && !box.hidden)) {
    box.hidden = false;
    const text = left > 0 ? String(Math.min(3, Math.ceil(left / 1000))) : "¡Ya!";
    if (number.textContent !== text) {
      number.textContent = text;
      number.classList.remove("tick");
      void number.offsetWidth;
      number.classList.add("tick");
      left > 0 ? sfx.tick() : sfx.go();
    }
  } else {
    box.hidden = true;
    number.textContent = "";
  }
  const mine = player(room.you)?.ms;
  const total = room.cfg.mode === "coop" ? (room.status === "done" ? room.teamMs : -left) : mine || -left;
  $("#time").textContent = clock(total);
}, 100);
addEventListener("pagehide", saveLocal);

if (roomCode) {
  enterRoom().catch(() => toast("No se pudo conectar con la sala", 6000));
} else solo().catch((e) => toast(e.message, 6000));
