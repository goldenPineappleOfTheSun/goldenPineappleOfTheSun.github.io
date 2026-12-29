/*
 * engine.js — ядро: игровой цикл, сущности, физика (Matter.js), триггеры,
 * коллизии, камера, ввод, отрисовка.
 *
 * Единицы: 1 юнит = 1 метр. Ось Y направлена ВНИЗ (как на экране).
 * Скорости — м/с, гравитация — м/с².
 *
 * Зависимости (подключить до этого файла): lib/matter.min.js, engine/sprites.js
 * Глобальный объект: window.Engine
 */
(function (global) {
  'use strict';

  const M = global.Matter;
  if (!M) throw new Error('engine.js: сначала подключите lib/matter.min.js');
  const Sprites = global.Sprites;
  if (!Sprites) throw new Error('engine.js: сначала подключите engine/sprites.js');

  const S = 50;           // единиц Matter в одном метре (Matter настроен на «пиксельные» масштабы)
  const STEP = 1 / 60;    // фиксированный шаг физики, сек

  // ===========================================================================
  // Ввод
  // ===========================================================================
  class Input {
    constructor(canvas, game) {
      this.game = game;
      this.keys = new Set();
      this._pressed = new Set();
      this._released = new Set();
      this.mouse = { x: 0, y: 0, sx: 0, sy: 0, down: false, pressed: false };
      addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
        if (!e.repeat) this._pressed.add(e.code);
        this.keys.add(e.code);
      });
      addEventListener('keyup', (e) => { this.keys.delete(e.code); this._released.add(e.code); });
      addEventListener('blur', () => this.keys.clear());
      canvas.addEventListener('mousemove', (e) => {
        const r = canvas.getBoundingClientRect();
        this.mouse.sx = e.clientX - r.left;
        this.mouse.sy = e.clientY - r.top;
      });
      canvas.addEventListener('mousedown', () => { this.mouse.down = true; this.mouse.pressed = true; });
      addEventListener('mouseup', () => { this.mouse.down = false; });
    }
    /** Клавиша зажата. Коды: 'KeyA', 'ArrowLeft', 'Space'… Можно несколько. */
    down(...codes) { return codes.some((c) => this.keys.has(c)); }
    /** Клавиша нажата в этом шаге. */
    pressed(...codes) { return codes.some((c) => this._pressed.has(c)); }
    released(...codes) { return codes.some((c) => this._released.has(c)); }
    /** Ось -1..1: axis(['ArrowLeft','KeyA'], ['ArrowRight','KeyD']) */
    axis(neg, pos) { return (this.down(...pos) ? 1 : 0) - (this.down(...neg) ? 1 : 0); }
    _endStep() { this._pressed.clear(); this._released.clear(); this.mouse.pressed = false; }
    _updateMouseWorld() {
      const w = this.game.screenToWorld(this.mouse.sx, this.mouse.sy);
      this.mouse.x = w.x; this.mouse.y = w.y;
    }
  }

  // ===========================================================================
  // Камера
  // ===========================================================================
  class Camera {
    constructor() {
      this.x = 0; this.y = 0; this.zoom = 1;
      this.target = null; this.lerp = 8; this.offset = { x: 0, y: 0 };
      this.bounds = null; // {minX, maxX, minY, maxY} — центр камеры не выйдет за них
    }
    follow(entity, opts) {
      opts = opts || {};
      this.target = entity;
      if (opts.lerp !== undefined) this.lerp = opts.lerp;
      if (opts.offset) this.offset = { x: opts.offset[0], y: opts.offset[1] };
      if (opts.snap !== false && entity) { this.x = entity.x + this.offset.x; this.y = entity.y + this.offset.y; }
      return this;
    }
    _update(dt) {
      const t = this.target;
      if (t && !t.dead) {
        const k = this.lerp > 0 ? 1 - Math.exp(-this.lerp * dt) : 1;
        this.x += (t.x + this.offset.x - this.x) * k;
        this.y += (t.y + this.offset.y - this.y) * k;
      }
      if (this.bounds) {
        const b = this.bounds;
        this.x = Math.max(b.minX, Math.min(b.maxX, this.x));
        this.y = Math.max(b.minY, Math.min(b.maxY, this.y));
      }
    }
  }

  // ===========================================================================
  // Сущность
  // ===========================================================================
  const KNOWN = new Set(['x', 'y', 'angle', 'sprite', 'anim', 'scale', 'flip', 'body', 'tags', 'z', 'color', 'w', 'h', 'r', 'name', 'alpha']);

  class Entity {
    constructor(game, spec) {
      this.game = game;
      this.id = ++game._ids;
      this.name = spec.name || null;
      this.x = spec.x || 0;
      this.y = spec.y || 0;
      this.angle = spec.angle || 0;
      this.prevX = this.x; this.prevY = this.y; this.prevAngle = this.angle;
      this.z = spec.z || 0;
      this.tags = new Set(spec.tags || []);
      this.scale = spec.scale || 1;
      this.flip = !!spec.flip;          // зеркалить спрайт по X
      this.alpha = spec.alpha === undefined ? 1 : spec.alpha;
      this.dead = false;
      this.grounded = false;            // стоит на чём-то (контакт снизу)
      this.contacts = [];               // [{other, nx, ny}] — нормаль от себя к другому
      this.touching = new Set();        // сущности-триггеры / сенсоры, в которых мы сейчас
      // Цветной прямоугольник (для геометрии уровня без спрайта)
      this.color = spec.color || null;
      this.w = spec.w || 1; this.h = spec.h || 1;
      this.r = spec.r || 0;

      this.sprite = spec.sprite ? new Sprites.Instance(spec.sprite, spec.anim) : null;
      if (this.sprite) {
        this.sprite.onEvent = (name) => this.onAnimEvent && this.onAnimEvent(name);
        this.sprite.onEnd = (name) => this.onAnimEnd && this.onAnimEnd(name);
      }
      this.spriteOffset = [0, 0];

      // всё остальное (колбэки и пользовательские поля) — прямо на сущность
      for (const k in spec) if (!KNOWN.has(k)) this[k] = spec[k];

      this.body = null;
      if (spec.body) this._makeBody(spec.body === true ? {} : spec.body);
    }

    _makeBody(b) {
      const def = this.sprite && this.sprite.def;
      let shape = b.shape || 'box';
      let w = b.w, h = b.h, rad = b.r;
      if (w === undefined && h === undefined && rad === undefined) {
        if (def) {
          // хитбокс из спрайта
          const hb = def.hitbox;
          w = hb[2] * this.scale; h = hb[3] * this.scale;
          this.spriteOffset = [-hb[0] * this.scale, -hb[1] * this.scale];
          if (shape === 'circle') rad = Math.min(w, h) / 2;
        } else { w = this.w; h = this.h; rad = Math.min(w, h) / 2; }
      }
      const opts = {
        isStatic: !!b.static,
        isSensor: !!b.sensor,
        friction: b.friction === undefined ? 0.4 : b.friction,
        frictionStatic: b.frictionStatic === undefined ? 0.5 : b.frictionStatic,
        restitution: b.restitution || 0,
        frictionAir: b.frictionAir === undefined ? 0.01 : b.frictionAir,
        density: (b.density === undefined ? 1 : b.density) * 0.001,
        angle: this.angle,
      };
      if (b.chamfer) opts.chamfer = { radius: b.chamfer * S };
      if (b.collisionFilter) opts.collisionFilter = b.collisionFilter;
      const body = shape === 'circle'
        ? M.Bodies.circle(this.x * S, this.y * S, (rad || 0.5) * S, opts)
        : M.Bodies.rectangle(this.x * S, this.y * S, (w || 1) * S, (h || 1) * S, opts);
      if (b.fixedRotation) M.Body.setInertia(body, Infinity);
      body.plugin.entity = this;
      this.body = body;
      this.bw = shape === 'circle' ? rad * 2 : w;
      this.bh = shape === 'circle' ? rad * 2 : h;
      M.Composite.add(this.game.physics.world, body);
    }

    // --- скорость в м/с ---
    get vx() { return this.body ? (M.Body.getVelocity(this.body).x * 60) / S : 0; }
    get vy() { return this.body ? (M.Body.getVelocity(this.body).y * 60) / S : 0; }
    set vx(v) { if (this.body) M.Body.setVelocity(this.body, { x: (v * S) / 60, y: M.Body.getVelocity(this.body).y }); }
    set vy(v) { if (this.body) M.Body.setVelocity(this.body, { x: M.Body.getVelocity(this.body).x, y: (v * S) / 60 }); }
    setVelocity(vx, vy) { if (this.body) M.Body.setVelocity(this.body, { x: (vx * S) / 60, y: (vy * S) / 60 }); return this; }
    /** Импульс в Н·с (кг·м/с): мгновенно меняет скорость на impulse/mass. */
    impulse(ix, iy) {
      if (!this.body) return this;
      const m = this.mass;
      return this.setVelocity(this.vx + ix / m, this.vy + iy / m);
    }
    get mass() { return this.body ? this.body.mass / (S * S * 0.001) : 0; } // в «кг» при density=1 → 1 кг/м²
    set angularVelocity(v) { if (this.body) M.Body.setAngularVelocity(this.body, v / 60); }
    get angularVelocity() { return this.body ? M.Body.getAngularVelocity(this.body) * 60 : 0; }

    /** Мгновенно переместить (без интерполяции). */
    teleport(x, y) {
      this.x = this.prevX = x; this.y = this.prevY = y;
      if (this.body) { M.Body.setPosition(this.body, { x: x * S, y: y * S }); M.Body.setVelocity(this.body, { x: 0, y: 0 }); }
      return this;
    }
    /** Сдвинуть статичное/кинематичное тело (движущиеся платформы). */
    moveTo(x, y) {
      if (this.body) M.Body.setPosition(this.body, { x: x * S, y: y * S }, true);
      this.x = x; this.y = y;
      return this;
    }

    play(anim, opts) { if (this.sprite) this.sprite.play(anim, opts); return this; }
    is(tag) { return this.tags.has(tag); }
    destroy() { if (!this.dead) { this.dead = true; this.game._dead.push(this); } }

    _syncFromBody() {
      if (!this.body) return;
      this.x = this.body.position.x / S;
      this.y = this.body.position.y / S;
      this.angle = this.body.angle;
    }
  }

  // ===========================================================================
  // Игра
  // ===========================================================================
  class Game {
    /**
     * opts: { canvas, ppm=64 (пикселей CSS на метр), gravity=20 (м/с²), background,
     *         debug=false, autoResize=true }
     */
    constructor(opts) {
      opts = opts || {};
      this.canvas = typeof opts.canvas === 'string' ? document.querySelector(opts.canvas) : opts.canvas;
      if (!this.canvas) {
        this.canvas = document.createElement('canvas');
        document.body.appendChild(this.canvas);
      }
      this.ctx = this.canvas.getContext('2d');
      this.ppm = opts.ppm || 64;
      this.background = opts.background || '#cfe9f7';
      this.debug = !!opts.debug;
      this.autoResize = opts.autoResize !== false;
      this.snap = !!opts.snap;
      this.time = 0;
      this.paused = false;
      this.entities = [];
      this._dead = [];
      this._ids = 0;
      this._events = Object.create(null);

      this.physics = M.Engine.create();
      this.physics.positionIterations = 8;
      this.physics.velocityIterations = 6;
      this.gravity = opts.gravity === undefined ? 20 : opts.gravity;

      this.camera = new Camera();
      this.input = new Input(this.canvas, this);

      M.Events.on(this.physics, 'collisionStart', (e) => this._pairs(e.pairs, 'start'));
      M.Events.on(this.physics, 'collisionActive', (e) => this._pairs(e.pairs, 'active'));
      M.Events.on(this.physics, 'collisionEnd', (e) => this._pairs(e.pairs, 'end'));

      addEventListener('keydown', (e) => { if (e.code === 'Backquote' || e.code === 'F2') this.debug = !this.debug; });
      this._resize();
    }

    get gravity() { return this._g; }
    set gravity(g) {
      this._g = g;
      // Matter: ускорение = gravity.y * gravity.scale (ед./мс²)
      this.physics.gravity.x = 0;
      this.physics.gravity.y = 1;
      this.physics.gravity.scale = (g * S) / 1e6;
    }

    // --- события ---
    on(name, fn) { (this._events[name] || (this._events[name] = [])).push(fn); return this; }
    off(name, fn) { const l = this._events[name]; if (l) l.splice(l.indexOf(fn) >>> 0, 1); return this; }
    emit(name, ...args) { const l = this._events[name]; if (l) for (const fn of l.slice()) fn(...args); }

    // --- сущности ---
    /** Создать сущность. См. README.md → «Сущности». */
    add(spec) {
      const e = new Entity(this, spec || {});
      this.entities.push(e);
      if (e.init) e.init(this);
      return e;
    }

    /** Статичный прямоугольник уровня (стена/пол/платформа). x,y — центр. */
    solid(x, y, w, h, opts) {
      opts = opts || {};
      return this.add(Object.assign({ x, y, w, h, color: 'stone', r: 0.06, z: -1, tags: ['solid'] }, opts, {
        body: opts.body === false ? null : Object.assign({ static: true, friction: 0.6 }, opts.body || {}),
      }));
    }

    /**
     * Зона-триггер. opts: { x, y, w, h, onEnter(other), onExit(other), tag?, once?, color?, visible? }
     * tag — реагировать только на сущности с этим тегом.
     */
    trigger(opts) {
      const user = { enter: opts.onEnter, exit: opts.onExit };
      const filter = opts.tag ? (o) => o.is(opts.tag) : () => true;
      return this.add({
        x: opts.x, y: opts.y, w: opts.w || 1, h: opts.h || 1, z: opts.z || -2,
        color: opts.visible ? opts.color || 'yellow' : null, alpha: opts.alpha === undefined ? 0.25 : opts.alpha,
        tags: ['trigger'].concat(opts.tags || []),
        name: opts.name,
        body: { static: true, sensor: true },
        onTriggerEnter(other) {
          if (!filter(other)) return;
          if (user.enter) user.enter.call(this, other, this);
          if (opts.once) this.destroy();
        },
        onTriggerExit(other) { if (filter(other) && user.exit) user.exit.call(this, other, this); },
      });
    }

    find(tagOrName) { return this.entities.find((e) => !e.dead && (e.name === tagOrName || e.tags.has(tagOrName))) || null; }
    findAll(tag) { return this.entities.filter((e) => !e.dead && (e.tags.has(tag) || e.name === tag)); }

    /** Сущности с телом, пересекающие прямоугольник (центр, размеры) */
    queryRect(x, y, w, h) {
      const bounds = { min: { x: (x - w / 2) * S, y: (y - h / 2) * S }, max: { x: (x + w / 2) * S, y: (y + h / 2) * S } };
      return M.Query.region(this._bodies(), bounds).map((b) => b.plugin.entity).filter(Boolean);
    }
    queryPoint(x, y) { return M.Query.point(this._bodies(), { x: x * S, y: y * S }).map((b) => b.plugin.entity).filter(Boolean); }
    /** Луч из (x1,y1) в (x2,y2): сущности, которые он пересекает. */
    raycast(x1, y1, x2, y2, width) {
      return M.Query.ray(this._bodies(), { x: x1 * S, y: y1 * S }, { x: x2 * S, y: y2 * S }, (width || 0.01) * S)
        .map((c) => (c.bodyA.plugin.entity || c.bodyB.plugin.entity)).filter(Boolean);
    }
    _bodies() { return M.Composite.allBodies(this.physics.world); }

    // --- коллизии и триггеры ---
    _pairs(pairs, phase) {
      for (const pair of pairs) {
        const bA = pair.bodyA.parent || pair.bodyA, bB = pair.bodyB.parent || pair.bodyB;
        const A = bA.plugin.entity, B = bB.plugin.entity;
        if (!A || !B) continue;
        if (pair.isSensor) {
          if (phase === 'start') {
            A.touching.add(B); B.touching.add(A);
            if (!A.dead && A.onTriggerEnter) A.onTriggerEnter(B);
            if (!B.dead && B.onTriggerEnter) B.onTriggerEnter(A);
            this.emit('trigger', A, B);
          } else if (phase === 'end') {
            A.touching.delete(B); B.touching.delete(A);
            if (A.onTriggerExit) A.onTriggerExit(B);
            if (B.onTriggerExit) B.onTriggerExit(A);
            this.emit('triggerExit', A, B);
          }
          continue;
        }
        if (phase === 'end') {
          if (A.onCollisionEnd) A.onCollisionEnd(B);
          if (B.onCollisionEnd) B.onCollisionEnd(A);
          this.emit('collisionEnd', A, B);
          continue;
        }
        // нормаль, ориентированная от сущности к другой
        const n = pair.collision.normal;
        const dx = B.x - A.x, dy = B.y - A.y;
        const sgn = n.x * dx + n.y * dy >= 0 ? 1 : -1;
        const nx = n.x * sgn, ny = n.y * sgn;
        A.contacts.push({ other: B, nx, ny });
        B.contacts.push({ other: A, nx: -nx, ny: -ny });
        if (phase === 'start') {
          if (!A.dead && A.onCollisionStart) A.onCollisionStart(B, { nx, ny });
          if (!B.dead && B.onCollisionStart) B.onCollisionStart(A, { nx: -nx, ny: -ny });
          this.emit('collision', A, B, { nx, ny });
        }
      }
    }

    // --- цикл ---
    start() {
      if (this._running) return this;
      this._running = true;
      this._acc = 0;
      this._last = performance.now();
      const frame = (now) => {
        if (!this._running) return;
        let dt = (now - this._last) / 1000;
        this._last = now;
        if (dt > 0.1) dt = 0.1; // вкладка была неактивна
        if (!this.paused) {
          this._acc += dt;
          while (this._acc >= STEP) { this._step(STEP); this._acc -= STEP; }
        }
        this.camera._update(dt);
        this._render(this.paused ? 1 : this._acc / STEP);
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
      return this;
    }
    stop() { this._running = false; return this; }

    _step(dt) {
      this.time += dt;
      this.input._updateMouseWorld();
      for (const e of this.entities) {
        e.prevX = e.x; e.prevY = e.y; e.prevAngle = e.angle;
        if (!e.dead && e.update) e.update(dt, this);
      }
      this.emit('update', dt);
      for (const e of this.entities) e.contacts.length = 0;
      M.Engine.update(this.physics, dt * 1000);
      for (const e of this.entities) {
        e._syncFromBody();
        e.grounded = e.contacts.some((c) => c.ny > 0.6 && !c.other.dead);
        if (e.sprite) e.sprite.update(dt);
      }
      this._flushDead();
      this.emit('lateUpdate', dt);
      this.input._endStep();
    }

    _flushDead() {
      if (!this._dead.length) return;
      for (const e of this._dead) {
        if (e.body) M.Composite.remove(this.physics.world, e.body);
        for (const o of e.touching) o.touching.delete(e);
        if (e.onDestroy) e.onDestroy();
      }
      const dead = new Set(this._dead);
      this.entities = this.entities.filter((e) => !dead.has(e));
      this._dead.length = 0;
    }

    // --- координаты ---
    get dpr() { return global.devicePixelRatio || 1; }
    get viewW() { return this.canvas.width / this.dpr; }
    get viewH() { return this.canvas.height / this.dpr; }
    /** пикселей CSS на метр с учётом зума */
    get scale() { return this.ppm * this.camera.zoom; }
    worldToScreen(x, y) {
      return { x: (x - this.camera.x) * this.scale + this.viewW / 2, y: (y - this.camera.y) * this.scale + this.viewH / 2 };
    }
    screenToWorld(sx, sy) {
      return { x: (sx - this.viewW / 2) / this.scale + this.camera.x, y: (sy - this.viewH / 2) / this.scale + this.camera.y };
    }

    _resize() {
      if (!this.autoResize) return;
      const dpr = this.dpr;
      const w = this.canvas.clientWidth || global.innerWidth, h = this.canvas.clientHeight || global.innerHeight;
      const W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    }

    // --- отрисовка ---
    _render(alpha) {
      this._resize();
      const ctx = this.ctx, dpr = this.dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.fillStyle = Sprites.color(this.background);
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      this.emit('renderBackground', ctx, dpr);

      const k = this.scale * dpr;
      const list = this.entities.slice().sort((a, b) => a.z - b.z);
      for (const e of list) {
        const ix = e.prevX + (e.x - e.prevX) * alpha;
        const iy = e.prevY + (e.y - e.prevY) * alpha;
        const ia = e.prevAngle + (e.angle - e.prevAngle) * alpha;
        const sc = this.worldToScreen(ix, iy);
        const cs = Math.cos(ia), sn = Math.sin(ia);
        // матрица: метры сущности → пиксели устройства
        const base = [cs * k, sn * k, -sn * k, cs * k, sc.x * dpr, sc.y * dpr];
        if (e.color) {
          Sprites.drawBlockAlpha(ctx, base, e.w, e.h, e.r, Sprites.color(e.color), e.alpha, this.snap);
        }
        if (e.sprite) {
          const s = e.scale, f = e.flip ? -1 : 1;
          const ox = e.spriteOffset[0], oy = e.spriteOffset[1];
          const m = Sprites.Mat.mul(base, [s * f, 0, 0, s, ox, oy]);
          e.sprite.draw(ctx, m, { alpha: e.alpha, snap: this.snap });
        }
        if (e.draw) { ctx.setTransform(base[0], base[1], base[2], base[3], base[4], base[5]); e.draw(ctx, this); }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (this.debug) this._debugDraw();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
      this.emit('hud', ctx, this);
    }

    _debugDraw() {
      const ctx = this.ctx, dpr = this.dpr;
      for (const e of this.entities) {
        if (!e.body) continue;
        const parts = e.body.parts.length > 1 ? e.body.parts.slice(1) : [e.body];
        for (const p of parts) {
          ctx.beginPath();
          p.vertices.forEach((v, i) => {
            const s = this.worldToScreen(v.x / S, v.y / S);
            i ? ctx.lineTo(s.x * dpr, s.y * dpr) : ctx.moveTo(s.x * dpr, s.y * dpr);
          });
          ctx.closePath();
          ctx.lineWidth = 1.5 * dpr;
          ctx.strokeStyle = e.body.isSensor ? '#ffb000' : e.body.isStatic ? '#00c2ff' : e.grounded ? '#21d07a' : '#ff3b6b';
          if (e.body.isSensor) { ctx.fillStyle = 'rgba(255,176,0,.15)'; ctx.fill(); }
          ctx.stroke();
        }
        const c = this.worldToScreen(e.x, e.y);
        ctx.fillStyle = '#fff';
        ctx.fillRect(c.x * dpr - 2, c.y * dpr - 2, 4, 4);
      }
      // сетка 1 м
      ctx.strokeStyle = 'rgba(0,0,0,.08)';
      ctx.lineWidth = 1;
      const tl = this.screenToWorld(0, 0), br = this.screenToWorld(this.viewW, this.viewH);
      ctx.beginPath();
      for (let x = Math.floor(tl.x); x <= br.x; x++) { const s = this.worldToScreen(x, 0); ctx.moveTo(s.x * dpr, 0); ctx.lineTo(s.x * dpr, this.canvas.height); }
      for (let y = Math.floor(tl.y); y <= br.y; y++) { const s = this.worldToScreen(0, y); ctx.moveTo(0, s.y * dpr); ctx.lineTo(this.canvas.width, s.y * dpr); }
      ctx.stroke();
    }
  }

  // Простой прямоугольник сущности (центр в 0,0) с альфой
  Sprites.drawBlockAlpha = function (ctx, m, w, h, r, color, alpha, snap) {
    const prev = ctx.globalAlpha;
    ctx.globalAlpha = alpha;
    Sprites.drawBlock(ctx, m, 0, 0, w, h, [r, r, r, r], color, null, { snap });
    ctx.globalAlpha = prev;
  };

  global.Engine = {
    Game, Entity, Camera, Input,
    UNITS_PER_METER: S,
    STEP,
    create: (opts) => new Game(opts),
  };
})(window);
