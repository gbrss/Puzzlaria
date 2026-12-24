// Una sala = un Durable Object. Guarda el estado de la partida y reparte los mensajes.
import { DurableObject } from "cloudflare:workers";
import { newPieces, scatter, snap, rotate, moveTo, hint, joinedCount, isComplete, members, rng } from "../shared/rules.js";
import { gameConfig, cleanName, json, fail } from "./util.js";

const COLORS = ["#f2b84b", "#5ce1c4", "#ff6b81", "#6fc3ff", "#c58bff", "#ffa25c", "#a8e063", "#ff8fc0"];
const MAX_ONLINE = 8;
const MAX_PLAYERS = 24;
const COUNTDOWN = 3500;
const IDLE = 24 * 60 * 60 * 1000;

const clamp = (v) => (Number.isFinite(v) ? Math.max(-20000, Math.min(20000, Math.round(v))) : null);
const pack = (p) => [p.i, Math.round(p.x), Math.round(p.y), p.rot, p.g];

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rate = new WeakMap();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('{"t":"ping"}', '{"t":"pong"}'));
    ctx.blockConcurrencyWhile(async () => {
      this.state = (await ctx.storage.get("state")) || null;
    });
  }

  save() {
    this.ctx.storage.put("state", this.state);
    this.ctx.storage.setAlarm(Date.now() + IDLE);
  }

  async alarm() {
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
    if (!id) {
      id = state.keys[key] = state.nextId++;
      state.players[id] = { name, color: COLORS[(id - 1) % COLORS.length], joined: 0, ms: 0 };
    }
    state.players[id].name = name;
    state.host ??= id;
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ id, held: null });
    this.save();
    this.send(server, this.snapshot(id));
    this.roster(server);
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
      host: this.hostId(), players: this.players(), teamMs: s.teamMs,
      pieces: s.pieces?.map(pack) ?? null, locks: this.locks(),
    };
  }

  roster(except) {
    this.broadcast({ t: "players", players: this.players(), host: this.hostId(), status: this.state.status }, except);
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
    if (!this.state || typeof raw !== "string" || raw.length > 512 || !this.allowed(ws)) return;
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

    if (state.cfg.mode === "carrera") {
      if (player.ms) return;
      if (msg.t === "progress") {
        const joined = Math.trunc(msg.joined);
        if (!(joined >= 0 && joined <= state.cfg.n)) return;
        player.joined = joined;
      } else if (msg.t === "finish") {
        const ms = Date.now() - state.startAt;
        if (ms < state.cfg.n * 400) return;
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
    if (!pending) this.state.status = "done";
  }

  start() {
    const state = this.state;
    state.status = "playing";
    state.round++;
    state.seed = 1 + Math.floor(Math.random() * 1e9);
    state.startAt = Date.now() + COUNTDOWN;
    state.teamMs = 0;
    for (const p of Object.values(state.players)) Object.assign(p, { joined: 0, ms: 0 });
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

    if (msg.t === "hint") {
      const g = hint(pieces, cfg.n, (group) => free(group) && group !== me.held);
      if (g !== null) this.publish(me, g);
      return;
    }
    const p = Number.isInteger(msg.i) ? pieces[msg.i] : null;
    if (!p) return;
    if (!free(p.g)) return this.send(ws, { t: "deny", pieces: pieces.map(pack), locks: this.locks() });

    if (msg.t === "grab") return hold(p.g);
    if (msg.t === "rotate") {
      if (!cfg.spin) return;
      rotate(pieces, p.i);
      const result = snap(pieces, cfg.n, p.g, free);
      return this.publish(me, result.g, result.joined);
    }
    const x = clamp(msg.x), y = clamp(msg.y);
    if (x === null || y === null) return;
    if (msg.t === "move") {
      moveTo(pieces, p.i, x, y);
      this.broadcast({ t: "move", i: p.i, x, y }, ws);
    } else if (msg.t === "drop") {
      moveTo(pieces, p.i, x, y);
      const result = snap(pieces, cfg.n, p.g, free);
      hold(null);
      this.publish(me, result.g, result.joined);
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
    }
    this.save();
  }

  webSocketClose(ws) {
    this.leave(ws);
  }

  webSocketError(ws) {
    this.leave(ws);
  }

  leave(ws) {
    try {
      ws.close(1000, "adiós");
    } catch {}
    if (!this.state) return;
    const rest = this.online().filter((s) => s.ws !== ws);
    this.broadcast({ t: "players", players: this.players(rest), host: this.hostId(rest), status: this.state.status }, ws);
    this.broadcast({ t: "locks", locks: Object.fromEntries(rest.filter((s) => s.held !== null).map((s) => [s.held, s.id])) }, ws);
    if (this.state.status === "playing" && this.state.cfg.mode === "carrera" && rest.length && rest.every((s) => this.state.players[s.id].ms)) {
      this.state.status = "done";
      this.save();
    }
  }
}
