// Lo social de una sala: chat grupal, emojis y stickers, y votaciones para cambiar la partida.
import { stickerCanvas } from "../game/stickers.js";
import { EMOJIS, STICKERS } from "../../shared/reactions.js";
const $ = (s) => document.querySelector(s);
// Lo que salta alrededor de cada emoji animado.
const BITS = {
  pulgar: ["✦", "#ffd98a"], aplauso: ["✦", "#ffe9b0"], amor: ["❤", "#ff5c7c"], risa: ["ha", "#ffd98a"], fuego: ["●", "#ff8a2e"],
  fiesta: ["■", ""], sorpresa: ["!", "#6fc3ff"], pena: ["💧", "#6fc3ff"], pensando: ["?", "#c58bff"], cohete: ["★", "#ffd98a"],
};
const PARTY = ["#f2b84b", "#ff6b81", "#5ce1c4", "#6fc3ff", "#c58bff"];
const make = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

function emoji(id) {
  const box = make("span", { className: "emo " + id }, make("b", { textContent: EMOJIS[id] }));
  const [char, color] = BITS[id];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    const bit = make("i", { textContent: char });
    const fall = id === "pena" ? 50 : id === "fuego" ? -40 : 0;
    bit.style.cssText = `--x:${Math.cos(a) * 68}px;--y:${Math.sin(a) * 58 + fall}px;--d:${(i % 3) * 0.28}s;--c:${color || PARTY[i % 5]}`;
    box.append(bit);
  }
  return box;
}

export function social({ send, toast, onMessage, onReaction }) {
  const chat = $("#chat"), list = $("#c-list"), button = $("#chatBtn"), badge = $("#c-badge"), bubble = $("#bubble");
  let you = 0, seen = null, last = 0, unread = 0, open = false, inline = false;
  let vote = null, voteKey = 0, config = null, pick = null;
  let tab = "msg", target = 0, people = [];

  /* ---------- chat ---------- */
  const visible = () => open || inline;
  const reading = () => visible() && tab === "msg";
  const bottom = () => (list.scrollTop = list.scrollHeight);

  function show() {
    chat.hidden = !visible();
    chat.classList.toggle("inline", inline);
    button.setAttribute("aria-expanded", open);
    if (visible()) bubble.hidden = true;
    if (reading()) {
      unread = 0;
      chat.querySelector('[data-tab="msg"]').classList.remove("new");
      bottom();
    }
    badge.hidden = !unread;
    badge.textContent = Math.min(unread, 9) + (unread > 9 ? "+" : "");
  }

  function line(m) {
    const li = document.createElement("li");
    if (m.sys) {
      li.className = "sys";
      li.textContent = m.text;
      return li;
    }
    if (m.id === you) li.className = "mine";
    else {
      const who = document.createElement("b");
      who.textContent = m.name;
      who.style.color = m.color;
      li.append(who);
    }
    li.append(m.text);
    return li;
  }

  function add(m) {
    if (m.seq <= last) return;
    last = m.seq;
    const stick = list.scrollHeight - list.scrollTop - list.clientHeight < 40 || m.id === you;
    list.append(line(m));
    while (list.children.length > 60) list.firstChild.remove();
    if (stick) bottom();
    if (m.sys || m.id === you) return;
    onMessage?.();
    if (reading()) return;
    unread++;
    badge.hidden = false;
    badge.textContent = Math.min(unread, 9) + (unread > 9 ? "+" : "");
    // Con el panel abierto en emojis o stickers, basta un punto en la pestaña «Chat».
    if (visible()) return chat.querySelector('[data-tab="msg"]').classList.add("new");
    bubble.querySelector("b").textContent = m.name;
    bubble.querySelector("b").style.color = m.color;
    bubble.querySelector("span").textContent = m.text;
    bubble.hidden = false;
    clearTimeout(add.timer);
    add.timer = setTimeout(() => (bubble.hidden = true), 4500);
  }

  const say = (text) => text.trim() && send({ t: "chat", text: text.trim() });
  button.onclick = () => { open = !open; show(); };
  bubble.onclick = () => { open = true; setTab("msg"); show(); };
  $("#c-close").onclick = () => { open = false; show(); };
  $("#c-form").onsubmit = (e) => {
    e.preventDefault();
    const input = $("#c-text");
    if (say(input.value)) input.value = "";
  };

  /* ---------- emojis y stickers ---------- */
  const grids = {};
  function grid(kind) {
    return (grids[kind] ||= Object.keys(kind === "e" ? EMOJIS : STICKERS).map((id) => {
      const b = make("button", { type: "button", title: kind === "e" ? id : STICKERS[id] }, kind === "e" ? EMOJIS[id] : stickerCanvas(id, 84));
      b.setAttribute("aria-label", b.title);
      b.onclick = () => {
        if (!send({ t: "react", kind, id, to: target })) return;
        // En el celular el panel se cierra para que se vea la animación.
        if (!inline && innerWidth < 760) { open = false; show(); }
      };
      return b;
    }));
  }

  function recipients() {
    if (target && !people.some((p) => p.id === target)) target = 0;
    $("#rx-to").replaceChildren(...[{ id: 0, name: "Toda la sala" }, ...people].map((p) => {
      const b = make("button", { type: "button" });
      if (p.id) {
        const i = make("i");
        i.style.background = p.color;
        b.append(i);
      }
      b.append(p.name);
      b.setAttribute("aria-pressed", p.id === target);
      b.onclick = () => { target = p.id; recipients(); };
      return b;
    }));
  }

  function setTab(next) {
    tab = next;
    for (const b of chat.querySelectorAll("[data-tab]")) b.setAttribute("aria-selected", b.dataset.tab === tab);
    $("#pane-msg").hidden = tab !== "msg";
    $("#pane-react").hidden = tab === "msg";
    if (tab === "msg") return show();
    $("#rx-grid").className = tab;
    $("#rx-grid").replaceChildren(...grid(tab));
  }
  for (const b of chat.querySelectorAll("[data-tab]")) b.onclick = () => setTab(b.dataset.tab);
  setTab("msg");

  function react(r) {
    const mine = r.from === you;
    const label = mine ? `Tú → ${r.toName || "la sala"}` : `${r.name} → ${r.to ? "ti" : "la sala"}`;
    const caption = make("small", { textContent: label });
    caption.style.color = mine ? "" : r.color;
    const card = make("div", { className: "rx" + (mine ? " mine" : "") }, r.kind === "e" ? emoji(r.id) : stickerCanvas(r.id, 160, true), caption);
    const box = $("#reactions");
    box.append(card);
    while (box.children.length > (innerWidth < 520 ? 2 : 4)) box.firstChild.remove();
    setTimeout(() => card.classList.add("out"), 3000);
    setTimeout(() => card.remove(), 3400);
    if (!mine) onReaction?.();
  }

  /* ---------- proponer ---------- */
  const sheet = $("#propose");
  function paint() {
    for (const [id, key] of [["#p-n", "n"], ["#p-spin", "spin"]]) {
      for (const b of $(id).children) b.setAttribute("aria-pressed", +b.value === pick[key]);
    }
    $("#p-send").disabled = pick.n === config.n && pick.spin === config.spin;
  }
  for (const [id, key] of [["#p-n", "n"], ["#p-spin", "spin"]]) {
    for (const b of $(id).children) b.onclick = () => { pick[key] = +b.value; paint(); };
  }
  $("#voteBtn").onclick = () => {
    if (vote) return toast("Ya hay una votación abierta");
    sheet.hidden = !sheet.hidden;
    if (sheet.hidden) return;
    pick = { n: config.n, spin: config.spin };
    paint();
  };
  $("#p-cancel").onclick = () => (sheet.hidden = true);
  $("#p-send").onclick = () => {
    sheet.hidden = true;
    send({ t: "propose", ...pick });
  };

  /* ---------- votar ---------- */
  const banner = $("#vote"), yes = $("#v-yes"), no = $("#v-no");
  function setVote(next, result) {
    if (result === "yes") toast("Votación aprobada");
    else if (result === "no" || result === "timeout") toast("La votación no pasó");
    vote = next;
    banner.hidden = !vote;
    if (!vote) return;
    sheet.hidden = true;
    const mine = vote.votes[you];
    const changes = [vote.n !== config.n && `${vote.n} piezas`, vote.spin !== config.spin && (vote.spin ? "con giro" : "sin giro")].filter(Boolean);
    $("#v-who").textContent = vote.name;
    $("#v-what").textContent = changes.join(" · ");
    $("#v-note").textContent = vote.n !== config.n ? "Si pasa, se arma de nuevo desde cero." : "El avance se conserva.";
    $("#v-count").textContent = `${vote.yes} de ${vote.need} votos`;
    for (const [b, value] of [[yes, true], [no, false]]) {
      if (mine === undefined) b.removeAttribute("aria-pressed");
      else b.setAttribute("aria-pressed", mine === value);
    }
    if (voteKey !== vote.key) {
      voteKey = vote.key;
      if (mine === undefined) onMessage?.();
      $("#v-time").animate([{ transform: `scaleX(${Math.min(1, vote.left / 30000)})` }, { transform: "scaleX(0)" }], { duration: Math.max(0, vote.left), fill: "forwards" });
    }
  }
  yes.onclick = () => send({ t: "vote", yes: true });
  no.onclick = () => send({ t: "vote", yes: false });

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    sheet.hidden = true;
    if (open) { open = false; show(); }
  });

  return {
    add,
    react,
    setVote,
    /** Jugadores conectados, para elegir a quién enviar. */
    players(list, me) {
      people = list.filter((p) => p.online && p.id !== me);
      recipients();
    },
    /** Abre los stickers con ese jugador ya elegido. */
    aim(id) {
      target = id;
      recipients();
      setTab("s");
      open = !inline;
      show();
      if (inline) chat.scrollIntoView({ behavior: "smooth", block: "nearest" });
    },
    slow: () => toast("Más despacio, un mensaje a la vez"),
    /** Llega con cada foto completa de la sala. */
    state(room) {
      you = room.you;
      config = room.cfg;
      button.hidden = false;
      if (seen !== you) {
        // Primera vez: el historial no cuenta como mensajes nuevos.
        seen = you;
        last = 0;
        list.replaceChildren();
        for (const m of room.chat) {
          last = m.seq;
          list.append(line(m));
        }
        bottom();
      } else room.chat.forEach(add);
      setVote(room.vote);
    },
    /** En la sala de espera el chat va dentro de la tarjeta; en la mesa, flotando. */
    place(lobby) {
      button.hidden = lobby;
      if (inline === lobby) return;
      inline = lobby;
      if (lobby) {
        sheet.hidden = banner.hidden = true;
        open = false;
        $("#l-chat").append(chat);
      } else document.body.append(chat);
      show();
    },
    /** El botón para proponer solo sirve mientras se está armando. */
    canPropose(can) {
      $("#voteBtn").hidden = !can;
      if (!can) sheet.hidden = true;
    },
  };
}
