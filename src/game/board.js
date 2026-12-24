// La mesa: recorta las piezas, las dibuja y atiende mouse, dedos y bandeja.
import { W, H, rng, geometry, turned, members, moveTo, rotate, settle, tidy, scatter, hint, joinedCount, isComplete } from "../../shared/rules.js";
import { sfx } from "./audio.js";

const TAU = Math.PI * 2;
const GOLD = "#f2b84b";
const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvasOf = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

function edge(path, ax, ay, bx, by, s) {
  if (!s) return path.lineTo(bx, by);
  const dx = bx - ax, dy = by - ay;
  const P = (u, v) => [ax + dx * u + dy * v * s, ay + dy * u - dx * v * s];
  const C = (a, b, c, d, e, f) => path.bezierCurveTo(...P(a, b), ...P(c, d), ...P(e, f));
  C(0.2, 0, 0.42, -0.03, 0.4, 0.07);
  C(0.34, 0.14, 0.35, 0.25, 0.5, 0.25);
  C(0.65, 0.25, 0.66, 0.14, 0.6, 0.07);
  C(0.58, -0.03, 0.8, 0, 1, 0);
}

export function piecePath(pw, ph, top, right, bottom, left) {
  const path = new Path2D();
  const x = -pw / 2, y = -ph / 2, X = pw / 2, Y = ph / 2;
  path.moveTo(x, y);
  edge(path, x, y, X, y, top);
  edge(path, X, y, X, Y, right);
  edge(path, X, Y, x, Y, bottom);
  edge(path, x, Y, x, y, left);
  path.closePath();
  return path;
}

export class Board {
  constructor(canvas, trayEl, hooks = {}) {
    this.cv = canvas;
    this.cx = canvas.getContext("2d");
    canvas.board = this; // acceso para las pruebas
    this.tray = trayEl;
    this.hooks = hooks;
    this.cam = { x: W / 2, y: H / 2, k: 0.5, ox: 0, oy: 0 };
    this.pointers = new Map();
    this.locks = new Map(); // grupo → color
    this.cursors = new Map();
    this.sparks = [];
    this.confetti = [];
    this.pieces = null;
    this.abort = new AbortController();
    this.bind();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.abort.abort();
  }

  /** source: { draw(g, t) } para las ilustraciones o { bitmap } para imágenes subidas. */
  setup({ source, n, seed, pieces, spin, useTray = false, remote = false }) {
    this.source = source;
    this.geo = geometry(n);
    this.pieces = pieces;
    this.spin = spin;
    this.remote = remote;
    this.useTray = useTray;
    this.done = false;
    this.frozen = false;
    this.drag = this.pinch = this.selected = null;
    this.locks.clear();
    this.cursors.clear();
    this.sparks = [];
    this.confetti = [];
    this.z = 0;
    // Los bloques grandes van abajo, para que ninguna pieza suelta quede escondida.
    const size = new Map();
    for (const p of pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
    for (const p of [...pieces].sort((a, b) => size.get(b.g) - size.get(a.g))) p.z = ++this.z;
    this.cut(seed);
    this.resize();
    this.renderTray();
    this.fit();
  }

  cut(seed) {
    const { n, cols, rows, pw, ph } = this.geo;
    const R = rng(seed || 1);
    const image = canvasOf(W, H);
    const ig = image.getContext("2d");
    if (this.source.bitmap) ig.drawImage(this.source.bitmap, 0, 0, W, H);
    else this.source.draw(ig, 0);
    this.image = image;
    const hor = [], ver = [];
    for (let i = 0; i < n; i++) {
      hor[i] = R() < 0.5 ? -1 : 1;
      ver[i] = R() < 0.5 ? -1 : 1;
    }
    const m = Math.ceil(Math.max(pw, ph) * 0.3);
    const S = n <= 24 ? 1.2 : 1.4;
    this.margin = m;
    this.scale = S;
    this.shapes = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const path = piecePath(pw, ph, r ? -hor[i - cols] : 0, c < cols - 1 ? ver[i] : 0, r < rows - 1 ? hor[i] : 0, c ? -ver[i - 1] : 0);
        const sprite = canvasOf(Math.ceil((pw + 2 * m) * S), Math.ceil((ph + 2 * m) * S));
        const g = sprite.getContext("2d");
        g.scale(S, S);
        g.translate(pw / 2 + m, ph / 2 + m);
        g.save();
        g.clip(path);
        g.drawImage(image, -(c + 0.5) * pw, -(r + 0.5) * ph);
        g.lineWidth = 6;
        g.translate(1.6, 1.6);
        g.strokeStyle = "rgba(255,255,255,.6)";
        g.stroke(path);
        g.translate(-3.2, -3.2);
        g.strokeStyle = "rgba(0,0,0,.5)";
        g.stroke(path);
        g.restore();
        g.lineWidth = 1.2;
        g.strokeStyle = "rgba(0,0,0,.45)";
        g.stroke(path);
        this.shapes.push({ path, sprite });
      }
    }
  }

  /* ---------- cámara ---------- */
  insets() {
    const tray = this.tray && !this.tray.hidden ? this.tray.offsetHeight + 8 : 0;
    const narrow = this.cv.clientWidth < 760;
    return { top: narrow ? Math.max(112, this.done ? 0 : this.top || 0) : 78, bottom: this.done ? this.donePadding || 24 : 76 + tray, side: narrow || this.done ? 0 : this.side || 0 };
  }

  playAspect() {
    const i = this.insets();
    return (this.cv.clientWidth - 16 - i.side) / Math.max(120, this.cv.clientHeight - i.top - i.bottom);
  }

  resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    this.cv.width = Math.round(this.cv.clientWidth * dpr);
    this.cv.height = Math.round(this.cv.clientHeight * dpr);
    this.dirty = true;
  }

  fit() {
    if (!this.pieces) return;
    let a = 0, b = 0, c = W, d = H;
    if (!this.done) {
      const e = Math.max(this.geo.pw, this.geo.ph) * 0.75;
      for (const p of this.pieces) {
        if (p.tray) continue;
        a = Math.min(a, p.x - e);
        b = Math.min(b, p.y - e);
        c = Math.max(c, p.x + e);
        d = Math.max(d, p.y + e);
      }
    }
    const vw = this.cv.clientWidth, vh = this.cv.clientHeight, i = this.insets();
    const h = Math.max(120, vh - i.top - i.bottom);
    this.cam = { k: Math.min((vw - 16 - i.side) / (c - a), h / (d - b)), x: (a + c) / 2, y: (b + d) / 2, ox: i.side + (vw - i.side) / 2, oy: i.top + h / 2 };
    this.dirty = true;
  }

  world(x, y) {
    const r = this.cv.getBoundingClientRect(), c = this.cam;
    return [(x - r.left - c.ox) / c.k + c.x, (y - r.top - c.oy) / c.k + c.y];
  }

  zoom(f, x, y) {
    const [wx, wy] = this.world(x, y), r = this.cv.getBoundingClientRect();
    this.cam.k = Math.max(0.06, Math.min(3, this.cam.k * f));
    this.cam.x = wx - (x - r.left - this.cam.ox) / this.cam.k;
    this.cam.y = wy - (y - r.top - this.cam.oy) / this.cam.k;
    this.dirty = true;
  }

  hit(x, y) {
    const [wx, wy] = this.world(x, y);
    // Lo anclado va al fondo: una pieza suelta encima siempre se puede tomar.
    const list = this.pieces.filter((p) => !p.tray).sort((a, b) => !!a.fixed - !!b.fixed || b.z - a.z);
    this.cx.save();
    this.cx.setTransform(1, 0, 0, 1, 0, 0);
    const found = list.find((p) => {
      const [lx, ly] = turned(wx - p.x, wy - p.y, (4 - p.rot) & 3);
      return this.cx.isPointInPath(this.shapes[p.i].path, lx, ly);
    });
    this.cx.restore();
    return found || null;
  }

  raise(g) {
    const z = ++this.z;
    for (const m of members(this.pieces, g)) m.z = z;
  }

  get locked() {
    return this.done || this.frozen || !this.pieces;
  }

  /* ---------- entrada ---------- */
  bind() {
    const o = { signal: this.abort.signal };
    const cv = this.cv;
    cv.addEventListener("pointerdown", (e) => {
      if (!this.pieces || e.button > 0) return;
      cv.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        this.endDrag(false);
        this.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
        return;
      }
      let p = this.locked ? null : this.hit(e.clientX, e.clientY);
      // Lo anclado no se toma: arrastrar ahí desplaza la vista, como en un espacio vacío.
      if (p && (p.fixed || this.locks.has(p.g))) p = null;
      this.startDrag(p, e.clientX, e.clientY);
    }, o);

    cv.addEventListener("pointermove", (e) => {
      if (!this.pieces) return;
      if (!this.locked && this.hooks.onCursor) this.hooks.onCursor(...this.world(e.clientX, e.clientY));
      if (!this.pointers.has(e.pointerId)) return;
      this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
      if (this.pinch && this.pointers.size === 2) {
        const [a, b] = [...this.pointers.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2;
        if (this.pinch.d) this.zoom(d / this.pinch.d, x, y);
        this.cam.x -= (x - this.pinch.x) / this.cam.k;
        this.cam.y -= (y - this.pinch.y) / this.cam.k;
        this.pinch = { d, x, y };
        return;
      }
      const drag = this.drag;
      if (!drag) return;
      const dx = (e.clientX - drag.x) / this.cam.k, dy = (e.clientY - drag.y) / this.cam.k;
      drag.x = e.clientX;
      drag.y = e.clientY;
      if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) > 6) drag.moved = true;
      if (drag.p) {
        moveTo(this.pieces, drag.p.i, drag.p.x + dx, drag.p.y + dy);
        this.hooks.onDragMove?.(drag.p.i, drag.p.x, drag.p.y);
      } else {
        this.cam.x -= dx;
        this.cam.y -= dy;
      }
      this.dirty = true;
    }, o);

    const release = (e) => {
      if (!this.pointers.delete(e.pointerId)) return;
      if (this.pointers.size < 2) this.pinch = null;
      this.endDrag(e.type === "pointerup", e);
    };
    cv.addEventListener("pointerup", release, o);
    cv.addEventListener("pointercancel", release, o);
    cv.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (this.pieces) this.zoom(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY);
    }, { passive: false, signal: this.abort.signal });
    cv.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      const p = !this.locked && this.hit(e.clientX, e.clientY);
      if (p && !this.locks.has(p.g)) this.turn(p);
    }, o);
    addEventListener("keydown", (e) => {
      if (e.target.closest?.("input, textarea") || this.locked) return;
      if (e.key.toLowerCase() === "r" && this.selected) this.turn(this.selected);
    }, o);
    addEventListener("resize", () => {
      if (!this.pieces) return;
      this.resize();
      this.fit();
    }, o);
    this.tray?.addEventListener("wheel", (e) => { this.tray.scrollLeft += e.deltaY; }, { passive: true, signal: this.abort.signal });
  }

  startDrag(p, x, y) {
    if (p) delete p.glide;
    this.drag = { p, x, y, x0: x, y0: y, moved: false };
    if (!p) return;
    this.raise(p.g);
    this.selected = p;
    this.hooks.onGrab?.(p.i);
    this.dirty = true;
  }

  endDrag(released, e) {
    const d = this.drag;
    this.drag = null;
    if (!d?.p) return;
    const p = d.p;
    const overTray = released && this.useTray && d.moved && e.clientY > this.tray.getBoundingClientRect().top && members(this.pieces, p.g).length === 1;
    if (overTray) {
      p.tray = true;
      this.renderTray();
    }
    this.dirty = true;
    if (this.remote) {
      this.hooks.onDrop?.(p.i, p.x, p.y);
      if (released && !d.moved) this.turn(p);
      else sfx.drop();
      return;
    }
    if (released && !d.moved) return this.turn(p);
    if (overTray || !this.settle(p.g)) sfx.drop();
    this.changed();
  }

  turn(p) {
    if (!this.spin || this.locked || p.fixed) return;
    this.selected = p;
    sfx.turn();
    if (this.remote) return this.hooks.onRotate?.(p.i);
    rotate(this.pieces, p.i);
    if (!p.tray) this.settle(p.g);
    else this.renderTray();
    this.changed();
    this.dirty = true;
  }

  /** Solo en modo local: intenta anclar y encajar el grupo. */
  settle(g) {
    const result = settle(this.pieces, this.geo.n, g);
    if (!result.joined && !result.anchored) return false;
    this.celebrate(result.g);
    if (result.anchored) sfx.lock();
    return true;
  }

  celebrate(g) {
    sfx.snap();
    this.raise(g);
    if (reduced()) return;
    const list = members(this.pieces, g);
    for (let i = 0; i < 26; i++) {
      const p = list[i % list.length], a = Math.random() * TAU, v = (0.4 + Math.random()) * this.geo.pw * 0.9;
      this.sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, size: this.geo.pw * (0.015 + Math.random() * 0.025) });
    }
  }

  changed() {
    this.hooks.onChange?.();
    if (!this.done && isComplete(this.pieces)) this.hooks.onComplete?.();
  }

  hint() {
    if (this.locked) return;
    const g = hint(this.pieces, this.geo.n);
    if (g === null) return;
    this.celebrate(g);
    this.renderTray();
    this.changed();
    if (!this.done) this.fit();
  }

  get joined() {
    return this.pieces ? joinedCount(this.pieces) : 0;
  }

  /* ---------- modo cooperativo ---------- */
  /** Aplica lo que manda el servidor: [i, x, y, giro, grupo]. */
  apply(list, { celebrate = false } = {}) {
    if (!this.pieces) return;
    const mine = this.drag?.p ? this.drag.p.g : null;
    let anchored = false;
    for (const [i, x, y, rot, g, fixed] of list) {
      const p = this.pieces[i];
      if (mine !== null && p.g === mine && g === mine) continue;
      if (fixed && !p.fixed && celebrate !== false) anchored = true;
      Object.assign(p, { x, y, rot, g, fixed: !!fixed });
    }
    if (anchored) sfx.lock();
    if (celebrate !== false) this.celebrate(celebrate);
    this.dirty = true;
  }

  release() {
    this.drag = null;
    this.dirty = true;
  }

  /* ---------- reagrupar ---------- */
  /** Solo en modo local: saca las sueltas de la bandeja y las ordena alrededor. */
  tidy() {
    if (this.locked) return false;
    const from = this.positions();
    const useTray = this.useTray;
    this.useTray = false;
    this.renderTray(); // sin la bandeja cambia el espacio disponible
    if (!tidy(this.pieces, this.geo.n, this.playAspect()).length) {
      this.useTray = useTray;
      this.renderTray();
      return false;
    }
    this.renderTray();
    this.fit();
    this.glide(from);
    return true;
  }

  /** Dónde se ve cada pieza ahora; las de la bandeja parten desde abajo. */
  positions() {
    const r = this.cv.getBoundingClientRect();
    const below = this.world(r.left + r.width / 2, r.bottom);
    return this.pieces.map((p) => (p.tray ? below : [p.x, p.y]));
  }

  /** Desliza las piezas desde donde estaban hasta donde quedaron. */
  glide(from) {
    sfx.turn();
    if (reduced()) return void (this.dirty = true);
    const at = performance.now();
    this.pieces.forEach((p, i) => {
      const dx = from[i][0] - p.x, dy = from[i][1] - p.y;
      if (dx || dy) p.glide = { dx, dy, at };
    });
    this.glideUntil = at + 650;
    this.dirty = true;
  }

  /* ---------- bandeja ---------- */
  setTray(on) {
    this.useTray = on;
    if (on) {
      const size = new Map();
      for (const p of this.pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
      for (const p of this.pieces) p.tray = !p.fixed && size.get(p.g) === 1;
    } else {
      const loose = this.pieces.filter((p) => p.tray);
      const copy = this.pieces.map((p) => ({ ...p, tray: false }));
      scatter(copy, this.geo.n, this.spin, this.playAspect(), Math.random);
      loose.forEach((p) => Object.assign(p, { x: copy[p.i].x, y: copy[p.i].y, tray: false }));
    }
    this.renderTray();
    this.fit();
  }

  renderTray() {
    const tray = this.tray;
    if (!tray) return;
    tray.hidden = !this.useTray || this.done;
    if (tray.hidden) return void (tray.innerHTML = "");
    const scroll = tray.scrollLeft;
    const order = rng(this.geo.n * 977);
    const list = this.pieces.map((p) => [order(), p]).sort((a, b) => a[0] - b[0]).map((e) => e[1]).filter((p) => p.tray);
    tray.replaceChildren(...list.map((p) => this.thumb(p)));
    tray.scrollLeft = scroll;
  }

  thumb(p) {
    const el = canvasOf(152, 152), g = el.getContext("2d"), sprite = this.shapes[p.i].sprite;
    const k = 146 / Math.max(sprite.width, sprite.height) * 1.12;
    g.translate(76, 76);
    g.rotate((p.rot * Math.PI) / 2);
    g.drawImage(sprite, (-sprite.width * k) / 2, (-sprite.height * k) / 2, sprite.width * k, sprite.height * k);
    el.className = "thumb";
    let from = null;
    el.addEventListener("pointerdown", (e) => {
      if (this.locked || e.button > 0) return;
      from = [e.clientX, e.clientY];
    });
    el.addEventListener("pointermove", (e) => {
      if (!from || this.locked) return;
      const dx = e.clientX - from[0], dy = e.clientY - from[1];
      const out = e.pointerType === "mouse" ? Math.hypot(dx, dy) > 4 : dy < -10 && Math.abs(dy) > Math.abs(dx);
      if (!out) return;
      from = null;
      p.tray = false;
      [p.x, p.y] = this.world(e.clientX, e.clientY);
      this.cv.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, [e.clientX, e.clientY]);
      this.startDrag(p, e.clientX, e.clientY);
      this.drag.moved = true;
      el.remove();
    });
    el.addEventListener("pointerup", () => {
      if (from) this.turn(p);
      from = null;
    });
    el.addEventListener("pointercancel", () => (from = null));
    return el;
  }

  /* ---------- final ---------- */
  finish() {
    if (this.done) return;
    this.done = true;
    this.drag = null;
    this.wonAt = performance.now();
    this.locks.clear();
    this.cursors.clear();
    this.renderTray();
    this.fit();
    sfx.win();
    if (reduced()) return;
    const colors = [GOLD, "#ff6b81", "#5ce1c4", "#6fc3ff", "#c58bff", "#fff3d0"];
    const vw = this.cv.clientWidth;
    this.confetti = Array.from({ length: 180 }, (_, i) => ({
      x: Math.random() * vw, y: -20 - Math.random() * 320, vx: (Math.random() - 0.5) * 90, vy: 120 + Math.random() * 190,
      a: Math.random() * TAU, va: (Math.random() - 0.5) * 9, w: 6 + Math.random() * 7, c: colors[i % colors.length],
    }));
  }

  /* ---------- dibujo ---------- */
  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - (this.last || now)) / 1000);
    this.last = now;
    if (!this.pieces) return;
    if (this.dirty || this.done || now < this.glideUntil || this.sparks.length || this.confetti.length || this.cursors.size) {
      this.dirty = false;
      this.draw(now, dt);
    }
  }

  draw(now, dt) {
    const cx = this.cx, cam = this.cam, vw = this.cv.clientWidth, vh = this.cv.clientHeight;
    const dpr = this.cv.width / (vw || 1);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, vw, vh);
    cx.save();
    cx.translate(cam.ox, cam.oy);
    cx.scale(cam.k, cam.k);
    cx.translate(-cam.x, -cam.y);
    const since = this.done ? (now - this.wonAt) / 1000 : 0;
    const fade = this.done ? Math.min(1, since / 0.8) : 0;
    if (fade < 1) {
      cx.fillStyle = "rgba(255,255,255,.035)";
      cx.fillRect(0, 0, W, H);
      cx.strokeStyle = "rgba(242,184,75,.4)";
      cx.lineWidth = 2 / cam.k;
      cx.strokeRect(0, 0, W, H);
      this.drawPieces(cx, now);
    }
    if (this.done) this.drawWon(cx, since, fade);
    this.sparks = this.sparks.filter((s) => (s.life -= dt * 1.7) > 0);
    for (const s of this.sparks) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      cx.globalAlpha = s.life;
      cx.fillStyle = s.life > 0.5 ? "#fff6d5" : GOLD;
      cx.beginPath();
      cx.arc(s.x, s.y, s.size * (0.4 + s.life), 0, TAU);
      cx.fill();
    }
    cx.globalAlpha = 1;
    cx.restore();
    this.drawCursors(cx);
    this.confetti = this.confetti.filter((c) => c.y < vh + 30);
    for (const c of this.confetti) {
      c.x += c.vx * dt + Math.sin(c.a) * 0.6;
      c.y += c.vy * dt;
      c.a += c.va * dt;
      cx.save();
      cx.translate(c.x, c.y);
      cx.rotate(c.a);
      cx.fillStyle = c.c;
      cx.fillRect(-c.w / 2, -c.w / 4, c.w, (c.w / 2) * Math.abs(Math.cos(c.a * 1.7)) + 1);
      cx.restore();
    }
  }

  drawPieces(cx, now = performance.now()) {
    const { pw, ph } = this.geo, m = this.margin, S = this.scale;
    const size = new Map();
    for (const p of this.pieces) size.set(p.g, (size.get(p.g) || 0) + 1);
    const held = this.drag?.p?.g;
    for (const p of [...this.pieces].sort((a, b) => !!b.fixed - !!a.fixed || a.z - b.z)) {
      if (p.tray) continue;
      const { path, sprite } = this.shapes[p.i];
      const lock = this.locks.get(p.g);
      cx.save();
      let { x, y } = p;
      if (p.glide) {
        const left = 1 - Math.min(1, Math.max(0, now - p.glide.at) / 550);
        x += p.glide.dx * left ** 3;
        y += p.glide.dy * left ** 3;
        if (!left) delete p.glide;
      }
      cx.translate(x, y);
      if (!p.fixed && (size.get(p.g) === 1 || p.g === held || lock)) {
        const up = p.g === held || lock ? 18 : 7;
        cx.save();
        cx.translate(up * 0.6, up);
        cx.rotate((p.rot * Math.PI) / 2);
        cx.fillStyle = "rgba(0,0,0,.38)";
        cx.fill(path);
        cx.restore();
      }
      cx.rotate((p.rot * Math.PI) / 2);
      cx.drawImage(sprite, -pw / 2 - m, -ph / 2 - m, sprite.width / S, sprite.height / S);
      if (lock) {
        cx.strokeStyle = lock;
        cx.lineWidth = 3 / this.cam.k;
        cx.stroke(path);
      }
      cx.restore();
    }
  }

  drawWon(cx, since, fade) {
    const t = reduced() ? 0 : since;
    cx.save();
    cx.globalAlpha = fade;
    cx.shadowColor = "rgba(242,184,75,.55)";
    cx.shadowBlur = 40 + Math.sin(since * 2) * 12;
    cx.fillStyle = "#000";
    cx.fillRect(0, 0, W, H);
    cx.shadowBlur = 0;
    cx.beginPath();
    cx.rect(0, 0, W, H);
    cx.clip();
    if (this.source.draw) this.source.draw(cx, t);
    else {
      // Imágenes subidas: acercamiento lento y destellos.
      const k = 1.04 + Math.sin(t * 0.25 - Math.PI / 2) * 0.04;
      cx.translate(W / 2, H / 2);
      cx.scale(k, k);
      cx.drawImage(this.source.bitmap, -W / 2, -H / 2, W, H);
      const R = rng(5);
      for (let i = 0; i < 60; i++) {
        const x = (R() - 0.5) * W, y = (R() - 0.5) * H, a = Math.max(0, Math.sin(t * (1 + R() * 2) + i));
        cx.globalAlpha = fade * a * 0.85;
        cx.fillStyle = "#fff4cf";
        cx.beginPath();
        cx.moveTo(x, y - 16 * a); cx.lineTo(x + 3, y - 3); cx.lineTo(x + 16 * a, y); cx.lineTo(x + 3, y + 3);
        cx.lineTo(x, y + 16 * a); cx.lineTo(x - 3, y + 3); cx.lineTo(x - 16 * a, y); cx.lineTo(x - 3, y - 3);
        cx.fill();
      }
    }
    cx.restore();
    cx.globalAlpha = fade;
    cx.strokeStyle = GOLD;
    cx.lineWidth = 3 / this.cam.k;
    cx.strokeRect(0, 0, W, H);
    cx.globalAlpha = 1;
  }

  drawCursors(cx) {
    for (const c of this.cursors.values()) {
      const x = (c.x - this.cam.x) * this.cam.k + this.cam.ox, y = (c.y - this.cam.y) * this.cam.k + this.cam.oy;
      cx.save();
      cx.translate(x, y);
      cx.fillStyle = c.color;
      cx.strokeStyle = "#fff";
      cx.lineWidth = 1.5;
      cx.beginPath();
      cx.moveTo(0, 0); cx.lineTo(0, 18); cx.lineTo(5, 13.5); cx.lineTo(9, 21); cx.lineTo(12.5, 19); cx.lineTo(8.5, 12); cx.lineTo(15, 12);
      cx.closePath();
      cx.fill();
      cx.stroke();
      cx.font = "700 12px Manrope Variable, system-ui";
      const w = cx.measureText(c.name).width + 12;
      cx.fillStyle = c.color;
      cx.beginPath();
      cx.roundRect(14, 20, w, 20, 10);
      cx.fill();
      cx.fillStyle = "#14112b";
      cx.fillText(c.name, 20, 34);
      cx.restore();
    }
  }
}
