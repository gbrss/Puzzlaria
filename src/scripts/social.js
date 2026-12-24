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
  const chat = $("#chat"), list = $("#c-list"), button = $("#chatBtn"), badge = $("#c-badge"), feed = $("#feed");
  let you = 0, seen = null, last = 0, unread = 0, open = false, inline = false;
  let vote = null, voteKey = 0, config = null, pick = null;
  let tab = "msg", target = 0, people = [];
  let replying = null; // mensaje que se está respondiendo

  /* ---------- chat ---------- */
  const visible = () => open || inline;
  const reading = () => visible() && tab === "msg";
  const bottom = () => (list.scrollTop = list.scrollHeight);

  function show() {
    chat.hidden = !visible();
    chat.classList.toggle("inline", inline);
    button.setAttribute("aria-expanded", open);
    if (visible()) feed.replaceChildren();
    if (reading()) {
      unread = 0;
      chat.querySelector('[data-tab="msg"]').classList.remove("new");
      bottom();
    }
    badge.hidden = !unread;
    badge.textContent = Math.min(unread, 9) + (unread > 9 ? "+" : "");
  }

  const whoIs = (q) => (q.id === you ? "Tú" : q.name);

  function quote(q) {
    const who = make("b", { textContent: whoIs(q) });
    who.style.color = q.color;
    const node = make("span", { className: "quote" }, who, make("span", { textContent: q.text }));
    node.style.borderColor = q.color;
    return node;
  }

  /** Prepara (o cancela, con null) la respuesta a un mensaje. */
  function reply(m) {
    replying = m;
    $("#c-re").hidden = !m;
    if (!m) return;
    $("#c-re-who").textContent = m.id === you ? "Respondiendo a tu mensaje" : `Respondiendo a ${m.name}`;
    $("#c-re-who").style.color = m.color;
    $("#c-re-text").textContent = m.text;
    $("#c-text").focus({ preventScroll: true });
    aboveKeyboard();
  }
  $("#c-re-x").onclick = () => reply(null);

  /** Lleva al mensaje citado y lo destaca. */
  function jump(seq) {
    const found = list.querySelector(`[data-seq="${seq}"]`);
    if (!found) return;
    found.scrollIntoView({ behavior: "smooth", block: "center" });
    found.animate([{ filter: "brightness(2)", transform: "scale(1.05)" }, { filter: "none", transform: "none" }], { duration: 900 });
  }

  function line(m) {
    const li = make("li");
    if (m.sys) {
      li.className = "sys";
      li.textContent = m.text;
      return li;
    }
    li.dataset.seq = m.seq;
    if (m.id === you) li.className = "mine";
    else {
      const who = make("b", { textContent: m.name });
      who.style.color = m.color;
      li.append(who);
    }
    if (m.re) {
      const q = quote(m.re);
      q.onclick = (e) => { e.stopPropagation(); jump(m.re.seq); };
      li.append(q);
    }
    const answer = make("button", { type: "button", className: "re", textContent: "↩" });
    answer.setAttribute("aria-label", `Responder a ${whoIs(m)}`);
    li.append(m.text, answer);
    // Tocar el mensaje responde; si se está seleccionando texto, no.
    li.onclick = () => String(getSelection()) || reply(m);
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
    peek(m);
  }

  /** El mensaje se lee sobre la mesa; se va solo, y tocarlo abre el chat. */
  function peek(m) {
    const who = make("b", { textContent: m.name });
    who.style.color = m.color;
    const card = make("button", { type: "button", className: "msg" });
    if (m.re) card.append(make("small", { textContent: m.re.id === you ? `↩ ${m.name} te respondió` : `↩ responde a ${m.re.name}` }));
    card.append(who, m.text, make("i", { textContent: "↩" }));
    // Tocarlo abre el chat listo para contestar.
    card.onclick = () => { open = true; setTab("msg"); show(); reply(m); };
    feed.append(card);
    while (feed.children.length > 3) feed.firstChild.remove();
    // Los mensajes largos se quedan más rato.
    const stay = Math.min(14000, 6000 + m.text.length * 60);
    setTimeout(() => card.classList.add("out"), stay);
    setTimeout(() => card.remove(), stay + 400);
  }

  const say = (text) => text.trim() && send({ t: "chat", text: text.trim(), re: replying?.seq });
  button.onclick = () => { open = !open; show(); };
  $("#c-close").onclick = () => { open = false; show(); };
  $("#c-form").onsubmit = (e) => {
    e.preventDefault();
    const input = $("#c-text");
    if (!say(input.value)) return;
    input.value = "";
    reply(null);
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
    feed.classList.toggle("low", !!vote);
    if (!vote) return;
    sheet.hidden = true;
    const mine = vote.votes[you];
    const changes = [vote.n !== config.n && `${vote.n} piezas`, vote.spin !== config.spin && (vote.spin ? "con giro" : "sin giro")].filter(Boolean);
    $("#v-who").textContent = vote.name;
    $("#v-what").textContent = changes.join(" · ");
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

  /* ---------- teclado del celular ---------- */
  // El teclado tapa la página sin achicarla: se mide lo que queda a la vista y el chat se acomoda ahí.
  const input = $("#c-text"), seenArea = window.visualViewport;
  function aboveKeyboard() {
    if (!seenArea) return;
    const root = document.documentElement;
    const typing = document.activeElement === input && seenArea.scale < 1.05 && innerHeight - seenArea.height > 100;
    root.classList.toggle("typing", typing);
    root.style.setProperty("--seen", `${Math.round(seenArea.height)}px`);
    root.style.setProperty("--shift", `${Math.round(seenArea.offsetTop)}px`);
    if (!typing) return;
    if (inline) chat.scrollIntoView({ block: "end" });
    if (reading()) bottom();
  }
  seenArea?.addEventListener("resize", aboveKeyboard);
  seenArea?.addEventListener("scroll", aboveKeyboard);
  input.addEventListener("focus", aboveKeyboard);
  input.addEventListener("blur", aboveKeyboard);

  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    sheet.hidden = true;
    if (open) { open = false; show(); }
  });

  return {
    add,
    react,
    setVote,
    /** Cierra el chat o la propuesta si se tocó fuera de ellos. Devuelve true si cerró algo. */
    dismiss(target) {
      let closed = false;
      if (!sheet.hidden && !target.closest("#propose, #voteBtn")) closed = sheet.hidden = true;
      if (open && !inline && !target.closest("#chat, #chatBtn, #feed, #players, #vote")) {
        open = false;
        show();
        closed = true;
      }
      return closed;
    },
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
        feed.replaceChildren();
        reply(null);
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
        feed.replaceChildren();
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
