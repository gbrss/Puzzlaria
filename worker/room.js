// Una sala = un Durable Object. Guarda el estado de la partida y reparte los mensajes.
import { DurableObject } from "cloudflare:workers";
import { newPieces, scatter, settle, rotate, moveTo, hint, joinedCount, isComplete, members, rng, setSpin, tally, SIZES, HINT_EVERY, tidy, TIDY_EVERY, regrid, BUZZ_EVERY } from "../shared/rules.js";
import { EMOJIS, STICKERS } from "../shared/reactions.js";
import { gameConfig, imageTitle, cleanName, json, fail } from "./util.js";

const COLORS = ["#f2b84b", "#5ce1c4", "#ff6b81", "#6fc3ff", "#c58bff", "#ffa25c", "#a8e063", "#ff8fc0"];
const MAX_ONLINE = 8;
const MAX_PLAYERS = 24;
const COUNTDOWN = 3500;
const IDLE = 24 * 60 * 60 * 1000;
const VOTE_TIME = 30_000;
const VOTE_PAUSE = 20_000; // espera para volver a proponer si la votación no pasa
const CHAT_KEEP = 50;
const CHAT_MAX = 200;

const clamp = (v) => (Number.isFinite(v) ? Math.max(-20000, Math.min(20000, Math.round(v))) : null);
const pack = (p) => [p.i, Math.round(p.x), Math.round(p.y), p.rot, p.g, p.fixed ? 1 : 0];

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
    this.talk = new WeakMap(); // mensajes recientes de cada conexión
    this.stick = new WeakMap(); // reacciones recientes de cada conexión
    this.paused = new Map(); // jugador → cuándo puede volver a proponer
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
    ctx.blockConcurrencyWhile(async () => {
      this.state = (await ctx.storage.get("state")) || null;
    });
  }

  save() {
    this.ctx.storage.put("state", this.state);
    this.ctx.storage.setAlarm(this.state.vote?.endsAt ?? Date.now() + IDLE);
  }

  async alarm() {
    if (this.state?.vote) {
      if (Date.now() >= this.state.vote.endsAt - 100) this.endVote("timeout");
      return this.save();
    }
    if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + IDLE);
    await this.ctx.storage.deleteAll();
    this.state = null;
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/init") {
      if (this.state) return fail("ocupada", 409);
      const cfg = await request.json();
      this.state = { cfg, status: "lobby", round: 0, seed: 1, startAt: 0, host: null, keys: {}, players: {}, pieces: null, teamMs: 0, nextId: 1 };
      this.save();
      return json({ ok: true });
    }
    if (!this.state) return fail("La sala no existe", 404);
    if (url.pathname === "/info") {
      const { cfg, status } = this.state;
      return json({ ...cfg, status });
    }
    if (request.headers.get("upgrade") !== "websocket") return fail("Se esperaba WebSocket", 426);
    return this.join(url);
  }

  join(url) {
    const key = url.searchParams.get("key") || "";
    const name = cleanName(url.searchParams.get("name"));
    if (!/^[\w-]{16,64}$/.test(key)) return fail("Identificador inválido");
    const state = this.state;
    const [client, server] = Object.values(new WebSocketPair());
    let id = state.keys[key];
    const online = new Set(this.online().map((s) => s.id));
    if ((!id && Object.keys(state.players).length >= MAX_PLAYERS) || (!online.has(id) && online.size >= MAX_ONLINE)) {
      server.accept();
      server.close(4001, "La sala está llena");
      return new Response(null, { status: 101, webSocket: client });
    }
    // El rechazo viaja como cierre del WebSocket: así el navegador sabe el motivo.
    const refuse = (code, reason) => {
      server.accept();
      server.close(code, reason);
      return new Response(null, { status: 101, webSocket: client });
    };
    if (state.banned?.includes(key)) return refuse(4003, "Expulsado");
    if (!id && state.closed) return refuse(4004, "Sala cerrada");
    const isNew = !id;
    if (isNew) {
      id = state.keys[key] = state.nextId++;
      state.players[id] = { name, color: COLORS[(id - 1) % COLORS.length], joined: 0, ms: 0 };
    }
    state.players[id].name = name;
    state.host ??= id;
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, held: null });
    this.save();
    if (isNew) this.say({ sys: true, text: `${name} entró a la sala` }, server);
    this.send(server, this.snapshot(id));
    this.roster(server);
    if (state.vote) this.checkVote();
    return new Response(null, { status: 101, webSocket: client });
  }

  /* ---------- envío ---------- */
  online() {
    return this.ctx.getWebSockets().filter((ws) => ws.readyState === 1).map((ws) => ({ ws, ...ws.deserializeAttachment() }));
  }

  send(ws, message) {
    try {
      ws.send(JSON.stringify(message));
    } catch {}
  }

  broadcast(message, except) {
    for (const ws of this.ctx.getWebSockets()) if (ws !== except) this.send(ws, message);
  }

  hostId(list = this.online()) {
    if (list.some((s) => s.id === this.state.host)) return this.state.host;
    return list.length ? list[0].id : this.state.host;
  }

  players(list = this.online()) {
    const online = new Set(list.map((s) => s.id));
    return Object.entries(this.state.players)
      .map(([id, p]) => ({ id: +id, ...p, online: online.has(+id) }))
      .filter((p) => p.online || p.joined || p.ms);
  }

  locks() {
    return Object.fromEntries(this.online().filter((s) => s.held !== null).map((s) => [s.held, s.id]));
  }

  snapshot(you) {
    const s = this.state;
    return {
      t: "state", you, cfg: s.cfg, status: s.status, round: s.round, seed: s.seed, startIn: s.startAt - Date.now(),
      host: this.hostId(), closed: !!s.closed, players: this.players(), teamMs: s.teamMs,
      pieces: s.pieces?.map(pack) ?? null, locks: this.locks(),
      chat: s.chat || [], vote: this.publicVote(),
      hintIn: Math.max(0, (s.hintAt || 0) + HINT_EVERY - Date.now()),
      tidyIn: Math.max(0, (s.tidyAt || 0) + TIDY_EVERY - Date.now()),
      buzzIn: Math.max(0, (s.players[you]?.buzzAt || 0) + BUZZ_EVERY - Date.now()),
    };
  }

  /* ---------- chat ---------- */
  say(entry, except) {
    const state = this.state;
    const message = { seq: (state.chatSeq = (state.chatSeq || 0) + 1), at: Date.now(), ...entry };
    state.chat = [...(state.chat || []), message].slice(-CHAT_KEEP);
    this.broadcast({ t: "chat", message }, except);
  }

  chat(ws, me, msg) {
    const text = String(msg.text ?? "").replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").replace(/\s+/g, " ").trim().slice(0, CHAT_MAX);
    if (!text) return;
    if (this.tooFast(this.talk, ws)) return;
    const { name, color } = this.state.players[me.id];
    // La cita la arma el servidor a partir del original, así nadie pone palabras en boca de otro.
    const quoted = (this.state.chat || []).find((m) => !m.sys && m.seq === msg.re);
    const re = quoted && { seq: quoted.seq, id: quoted.id, name: quoted.name, color: quoted.color, text: quoted.text.slice(0, 90) };
    this.say({ id: me.id, name, color, text, ...(re && { re }) });
    this.save();
  }

  /** Máximo seis envíos cada ocho segundos. */
  tooFast(log, ws) {
    const now = Date.now();
    const recent = (log.get(ws) || []).filter((at) => now - at < 8000);
    if (recent.length >= 6) {
      this.send(ws, { t: "slow" });
      return true;
    }
    log.set(ws, [...recent, now]);
    return false;
  }

  /** Emoji o sticker para toda la sala (to = 0) o para un solo jugador. */
  react(ws, me, msg) {
    const list = msg.kind === "s" ? STICKERS : msg.kind === "e" ? EMOJIS : null;
    if (!list || !Object.hasOwn(list, msg.id)) return;
    const to = Number(msg.to) || 0;
    const online = this.online();
    if (to && (to === me.id || !online.some((s) => s.id === to))) return;
    if (this.tooFast(this.stick, ws)) return;
    const { name, color } = this.state.players[me.id];
    const out = { t: "react", kind: msg.kind, id: msg.id, from: me.id, name, color, to, toName: to ? this.state.players[to].name : "" };
    for (const s of online) if (!to || s.id === to || s.id === me.id) this.send(s.ws, out);
  }

  /** Sacude a todos los demás; cada jugador puede hacerlo cada 15 segundos. */
  buzz(ws, me) {
    const player = this.state.players[me.id];
    const wait = (player.buzzAt || 0) + BUZZ_EVERY - Date.now();
    if (wait > 0) return this.send(ws, { t: "buzz", left: wait });
    const others = this.online().filter((s) => s.id !== me.id);
    if (!others.length) return;
    player.buzzAt = Date.now();
    for (const s of others) this.send(s.ws, { t: "buzz", from: me.id, name: player.name });
    this.send(ws, { t: "buzz", left: BUZZ_EVERY });
    return this.save();
  }

  /** Imagen que a alguien le gustaría armar después; el anfitrión la ve marcada en la galería. */
  async wish(me, msg) {
    const title = await imageTitle(this.env, msg.img);
    const player = this.state?.players[me.id];
    if (!title || !player || player.wish === msg.img) return;
    player.wish = msg.img;
    this.save();
    this.roster();
  }

  /* ---------- anfitrión ---------- */
  /** Silenciar, pasar el mando, sacar a alguien o cerrar la sala a gente nueva. */
  manage(me, msg) {
    const state = this.state;
    if (msg.t === "close") {
      state.closed = msg.on === true;
      this.say({ sys: true, text: state.closed ? "El anfitrión cerró la sala: no entra nadie nuevo" : "La sala está abierta otra vez" });
    } else {
      const id = Number(msg.id), player = state.players[id];
      if (!player || id === me.id) return;
      if (msg.t === "mute") {
        player.muted = msg.on === true;
        this.say({ sys: true, text: player.muted ? `El anfitrión silenció a ${player.name}` : `${player.name} puede hablar otra vez` });
      } else if (msg.t === "host") {
        if (!this.online().some((s) => s.id === id)) return;
        state.host = id;
        this.say({ sys: true, text: `Ahora ${player.name} es anfitrión` });
      } else {
        for (const [key, value] of Object.entries(state.keys)) {
          if (value !== id) continue;
          state.banned = [...(state.banned || []), key].slice(-60);
          delete state.keys[key];
        }
        const gone = this.online().filter((s) => s.id === id);
        delete state.players[id];
        if (state.vote) delete state.vote.votes[id];
        this.say({ sys: true, text: `El anfitrión sacó a ${player.name}` });
        for (const s of gone) this.leave(s.ws, 4003, "Expulsado");
      }
    }
    this.save();
    this.roster();
  }

  /* ---------- votación ---------- */
  publicVote(online = this.online()) {
    const vote = this.state.vote;
    if (!vote) return null;
    const { yes, no, need } = tally(vote.votes, online.map((s) => s.id));
    return { key: vote.endsAt, name: vote.name, n: vote.n, spin: vote.spin, yes, no, need, votes: vote.votes, left: vote.endsAt - Date.now() };
  }

  propose(ws, me, msg) {
    const state = this.state;
    const n = Number(msg.n), spin = msg.spin ? 1 : 0;
    if (state.vote || !SIZES[n] || (n === state.cfg.n && spin === state.cfg.spin)) return;
    const wait = (this.paused.get(me.id) || 0) - Date.now();
    if (wait > 0) return this.send(ws, { t: "wait", s: Math.ceil(wait / 1000) });
    const { name } = state.players[me.id];
    state.vote = { by: me.id, name, n, spin, votes: { [me.id]: true }, endsAt: Date.now() + VOTE_TIME };
    const what = [n !== state.cfg.n && `${n} piezas`, spin !== state.cfg.spin && (spin ? "con giro" : "sin giro")].filter(Boolean).join(" y ");
    this.say({ sys: true, text: `${name} propone jugar ${what}` });
    this.checkVote();
  }

  checkVote(online = this.online()) {
    if (!this.state.vote) return;
    const { result } = tally(this.state.vote.votes, online.map((s) => s.id));
    if (result) return this.endVote(result);
    this.broadcast({ t: "vote", vote: this.publicVote(online) });
    this.save();
  }

  endVote(result) {
    const state = this.state;
    const vote = state.vote;
    if (!vote) return;
    state.vote = null;
    this.broadcast({ t: "vote", vote: null, result });
    if (result !== "yes") {
      this.paused.set(vote.by, Date.now() + VOTE_PAUSE);
      if (result !== "cancel") this.say({ sys: true, text: "La votación no pasó" });
      return this.save();
    }
    const from = state.cfg.n;
    Object.assign(state.cfg, { n: vote.n, spin: vote.spin });
    const resized = vote.n !== from;
    this.say({ sys: true, text: resized ? `Aprobado: ahora ${vote.n} piezas, se conserva el avance` : `Aprobado: ahora ${vote.spin ? "con" : "sin"} giro` });
    if (resized) {
      state.minN = Math.min(state.minN || from, vote.n);
      // En carrera cada uno avisará su avance; mientras, se estima en proporción.
      for (const p of Object.values(state.players)) p.joined = p.ms ? vote.n : Math.floor((p.joined * vote.n) / from);
    }
    if (state.pieces) {
      const rand = rng(Date.now());
      if (resized) state.pieces = regrid(state.pieces, from, vote.n, 1.3, rand);
      setSpin(state.pieces, vote.spin, rand);
      for (const s of this.online()) s.ws.serializeAttachment({ id: s.id, held: null });
    }
    this.save();
    for (const s of this.online()) this.send(s.ws, this.snapshot(s.id));
  }

  roster(except) {
    this.broadcast({ t: "players", players: this.players(), host: this.hostId(), closed: !!this.state.closed, status: this.state.status }, except);
  }

  /* ---------- mensajes ---------- */
  allowed(ws) {
    const now = Date.now();
    const bucket = this.rate.get(ws) || { tokens: 80, at: now };
    bucket.tokens = Math.min(80, bucket.tokens + ((now - bucket.at) / 1000) * 45);
    bucket.at = now;
    this.rate.set(ws, bucket);
    return --bucket.tokens >= 0;
  }

  async webSocketMessage(ws, raw) {
    if (!this.state || typeof raw !== "string" || raw.length > 1024 || !this.allowed(ws)) return;
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }
    const me = ws.deserializeAttachment();
    const state = this.state;
    const isHost = this.hostId() === me.id;
    const player = state.players[me.id];
    if (!player) return; // lo sacaron mientras este mensaje venía en camino

    if (["mute", "kick", "host", "close"].includes(msg.t)) return isHost ? this.manage(me, msg) : undefined;
    if (player.muted && ["chat", "react", "buzz", "propose", "wish"].includes(msg.t)) return this.send(ws, { t: "muted" });
    if (msg.t === "wish") return this.tooFast(this.stick, ws) ? undefined : this.wish(me, msg);
    if (msg.t === "chat") return this.chat(ws, me, msg);
    if (msg.t === "react") return this.react(ws, me, msg);
    if (msg.t === "buzz") return this.buzz(ws, me);
    if (msg.t === "start") {
      if (isHost && state.status !== "playing") this.start();
      return;
    }
    if (msg.t === "config") {
      if (!isHost || state.status === "playing") return;
      const cfg = await gameConfig(this.env, msg);
      if (!cfg) return;
      Object.assign(state.cfg, cfg);
      state.status = "lobby";
      state.pieces = null;
      this.save();
      for (const s of this.online()) this.send(s.ws, this.snapshot(s.id));
      return;
    }
    if (state.status !== "playing" || Date.now() < state.startAt - 200) return;
    if (msg.t === "propose") return this.propose(ws, me, msg);
    if (msg.t === "vote") {
      if (!state.vote) return;
      state.vote.votes[me.id] = msg.yes === true;
      return this.checkVote();
    }

    if (state.cfg.mode === "carrera") {
      if (player.ms) return;
      if (msg.t === "progress") {
        const joined = Math.trunc(msg.joined);
        if (!(joined >= 0 && joined <= state.cfg.n)) return;
        player.joined = joined;
      } else if (msg.t === "finish") {
        const ms = Date.now() - state.startAt;
        if (ms < Math.min(state.minN || state.cfg.n, state.cfg.n) * 400) return;
        player.joined = state.cfg.n;
        player.ms = ms;
        this.closeIfDone();
      } else return;
      this.save();
      this.roster();
      return;
    }
    this.cooperate(ws, me, msg);
  }

  closeIfDone() {
    const pending = this.online().some((s) => !this.state.players[s.id].ms);
    if (!pending) {
      this.state.status = "done";
      this.endVote("cancel");
    }
  }

  start() {
    const state = this.state;
    state.status = "playing";
    state.round++;
    state.vote = null;
    state.hintAt = 0;
    state.tidyAt = 0;
    state.minN = state.cfg.n;
    state.seed = 1 + Math.floor(Math.random() * 1e9);
    state.startAt = Date.now() + COUNTDOWN;
    state.teamMs = 0;
    for (const p of Object.values(state.players)) Object.assign(p, { joined: 0, ms: 0, wish: undefined });
    for (const s of this.online()) s.ws.serializeAttachment({ id: s.id, held: null });
    state.pieces = null;
    if (state.cfg.mode === "coop") {
      state.pieces = newPieces(state.cfg.n);
      scatter(state.pieces, state.cfg.n, state.cfg.spin, 1.3, rng(state.seed));
    }
    this.save();
    for (const s of this.online()) this.send(s.ws, this.snapshot(s.id));
  }

  cooperate(ws, me, msg) {
    const state = this.state;
    const { pieces, cfg } = state;
    if (msg.t === "cursor") {
      const x = clamp(msg.x), y = clamp(msg.y);
      if (x !== null && y !== null) this.broadcast({ t: "cursor", id: me.id, x, y }, ws);
      return;
    }
    const others = new Set(this.online().filter((s) => s.id !== me.id && s.held !== null).map((s) => s.held));
    const free = (g) => !others.has(g);
    const hold = (held) => {
      ws.serializeAttachment({ id: me.id, held });
      this.broadcast({ t: "locks", locks: this.locks() });
    };

    if (msg.t === "tidy") {
      const wait = (state.tidyAt || 0) + TIDY_EVERY - Date.now();
      if (wait > 0) return this.send(ws, { t: "tidy", left: wait });
      const held = new Set(this.online().map((s) => s.held).filter((g) => g !== null));
      const aspect = Math.max(0.4, Math.min(2.5, Number(msg.aspect) || 1.3));
      if (!tidy(pieces, cfg.n, aspect, (g) => held.has(g)).length) return;
      state.tidyAt = Date.now();
      this.broadcast({ t: "tidy", left: TIDY_EVERY, by: me.id, list: pieces.map(pack) });
      return this.save();
    }
    if (msg.t === "hint") {
      // Una por minuto para toda la mesa; el servidor lleva la cuenta.
      const wait = (state.hintAt || 0) + HINT_EVERY - Date.now();
      if (wait > 0) return this.send(ws, { t: "hint", left: wait });
      const g = hint(pieces, cfg.n, (group) => free(group) && group !== me.held);
      if (g === null) return;
      state.hintAt = Date.now();
      this.broadcast({ t: "hint", left: HINT_EVERY, by: me.id });
      return this.publish(me, g);
    }
    const p = Number.isInteger(msg.i) ? pieces[msg.i] : null;
    if (!p) return;
    if (p.fixed || !free(p.g)) return this.send(ws, { t: "deny", pieces: pieces.map(pack), locks: this.locks() });

    if (msg.t === "grab") return hold(p.g);
    if (msg.t === "rotate") {
      if (!cfg.spin) return;
      rotate(pieces, p.i);
      const result = settle(pieces, cfg.n, p.g, free);
      return this.publish(me, result.g, result.joined || result.anchored);
    }
    const x = clamp(msg.x), y = clamp(msg.y);
    if (x === null || y === null) return;
    if (msg.t === "move") {
      moveTo(pieces, p.i, x, y);
      this.broadcast({ t: "move", i: p.i, x, y }, ws);
    } else if (msg.t === "drop") {
      moveTo(pieces, p.i, x, y);
      const result = settle(pieces, cfg.n, p.g, free);
      hold(null);
      this.publish(me, result.g, result.joined || result.anchored);
    }
  }

  /** Envía el grupo que cambió y revisa si el equipo terminó. */
  publish(me, g, joined = true) {
    const state = this.state;
    const changed = members(state.pieces, g);
    this.broadcast({ t: "pieces", list: changed.map(pack), joined: joined ? g : null, total: joinedCount(state.pieces), by: me.id });
    if (isComplete(state.pieces)) {
      state.status = "done";
      state.teamMs = Date.now() - state.startAt;
      this.broadcast({ t: "done", teamMs: state.teamMs, pieces: state.pieces.map(pack) });
      this.roster();
      this.endVote("cancel");
    }
    this.save();
  }

  webSocketClose(ws) {
    this.leave(ws);
  }

  webSocketError(ws) {
    this.leave(ws);
  }

  leave(ws, code = 1000, reason = "adiós") {
    try {
      ws.close(code, reason);
    } catch {}
    if (!this.state) return;
    const rest = this.online().filter((s) => s.ws !== ws);
    this.broadcast({ t: "players", players: this.players(rest), host: this.hostId(rest), closed: !!this.state.closed, status: this.state.status }, ws);
    this.broadcast({ t: "locks", locks: Object.fromEntries(rest.filter((s) => s.held !== null).map((s) => [s.held, s.id])) }, ws);
    if (this.state.status === "playing" && this.state.cfg.mode === "carrera" && rest.length && rest.every((s) => this.state.players[s.id].ms)) {
      this.state.status = "done";
      this.endVote("cancel");
      this.save();
    }
    this.checkVote(rest);
  }
}
