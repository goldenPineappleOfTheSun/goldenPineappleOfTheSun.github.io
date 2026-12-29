/*
 * sprites.js — модуль блочных спрайтов.
 *
 * Спрайт = набор прямоугольных блоков со скруглением и однородной заливкой,
 * разложенных по группам (иерархия с точками опоры). Анимация = ключевые кадры
 * смещения / масштаба (и, в редких случаях, поворота / прозрачности) групп.
 *
 * Полная спецификация формата и стиля: sprites/README.md
 *
 * Глобальный объект: window.Sprites
 */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Общая палитра. Спрайты ссылаются на цвета по имени: c:'skin'.
  // Локальная palette спрайта может добавить/переопределить цвета.
  // ---------------------------------------------------------------------------
  const PALETTE = {
    ink: '#1f2130', shade: '#3b4058', stone: '#6c7290', mist: '#aab0c8',
    paper: '#eef0f6', white: '#ffffff',
    red: '#e0485c', redDark: '#a8303f',
    orange: '#f28b4b', yellow: '#f6c945', yellowDark: '#d99a2b',
    lime: '#a2d65c', green: '#3fa76b', greenDark: '#2a7a4d',
    teal: '#2fb4a7', sky: '#8fd0f5', blue: '#3e80e0', navy: '#2b3f8e',
    purple: '#8b5bd6', pink: '#ef90b9',
    skin: '#f3c39c', skinShade: '#d99b74',
    wood: '#bb783f', woodDark: '#8a512a',
  };

  // ---------------------------------------------------------------------------
  // Изинги. Изинг ключа действует на отрезок ОТ этого ключа до следующего.
  // ---------------------------------------------------------------------------
  const EASE = {
    linear: (t) => t,
    in: (t) => t * t,
    out: (t) => 1 - (1 - t) * (1 - t),
    inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t)),
    sine: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
    outBack: (t) => { const c = 1.70158, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; },
    step: () => 0,
  };
  const DEFAULT_EASE = 'inOut';

  // Анимируемые свойства группы и их значения по умолчанию.
  const PROPS = { x: 0, y: 0, sx: 1, sy: 1, s: 1, rot: 0, a: 1 };

  const defs = Object.create(null);
  const listeners = [];

  // ---------------------------------------------------------------------------
  // 2D-матрицы в формате canvas: [a, b, c, d, e, f]
  // (x, y) -> (a*x + c*y + e, b*x + d*y + f)
  // ---------------------------------------------------------------------------
  const Mat = {
    identity: () => [1, 0, 0, 1, 0, 0],
    mul(m, n) {
      return [
        m[0] * n[0] + m[2] * n[1],
        m[1] * n[0] + m[3] * n[1],
        m[0] * n[2] + m[2] * n[3],
        m[1] * n[2] + m[3] * n[3],
        m[0] * n[4] + m[2] * n[5] + m[4],
        m[1] * n[4] + m[3] * n[5] + m[5],
      ];
    },
    // T(px+ox, py+oy) * R(rot) * S(sx, sy) * T(-px, -py)
    pivot(px, py, ox, oy, rotDeg, sx, sy) {
      const r = (rotDeg * Math.PI) / 180;
      const cs = Math.cos(r), sn = Math.sin(r);
      const a = cs * sx, b = sn * sx, c = -sn * sy, d = cs * sy;
      return [a, b, c, d, px + ox - (a * px + c * py), py + oy - (b * px + d * py)];
    },
    apply(m, x, y) {
      return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    },
  };

  // ---------------------------------------------------------------------------
  // Нормализация и валидация определения спрайта.
  // ---------------------------------------------------------------------------
  function num(v, d) { return typeof v === 'number' && isFinite(v) ? v : d; }

  function normalize(src) {
    const warnings = [];
    const warn = (m) => warnings.push(m);
    if (!src || typeof src.id !== 'string' || !src.id) throw new Error('Sprites.define: нужен строковый id');

    const size = Array.isArray(src.size) ? [num(src.size[0], 1), num(src.size[1], 1)] : [num(src.size, 1), num(src.size, 1)];
    const [W, H] = size;

    const palette = Object.assign({}, PALETTE, src.palette || {});
    const color = (key, where) => {
      if (typeof key !== 'string') { warn(where + ': нет цвета c'); return '#ff00ff'; }
      if (key[0] === '#' || key.startsWith('rgb')) { warn(where + ': сырой цвет "' + key + '" — лучше имя из палитры'); return key; }
      if (!(key in palette)) { warn(where + ': неизвестный цвет "' + key + '"'); return '#ff00ff'; }
      return palette[key];
    };

    // --- группы ---
    const srcGroups = Object.assign({}, src.groups || {});
    if (!srcGroups.root) srcGroups.root = {};
    const groups = Object.create(null);
    for (const name in srcGroups) {
      const g = srcGroups[name] || {};
      const pv = Array.isArray(g.pivot) ? g.pivot : name === 'root' ? [0, H / 2] : [0, 0];
      groups[name] = {
        name,
        parent: name === 'root' ? null : g.parent || 'root',
        pivot: [num(pv[0], 0), num(pv[1], 0)],
      };
    }
    for (const name in groups) {
      const g = groups[name];
      if (g.parent && !groups[g.parent]) { warn('группа ' + name + ': неизвестный parent "' + g.parent + '" → root'); g.parent = 'root'; }
    }
    // топологический порядок (родители раньше детей), проверка циклов
    const order = [];
    const state = Object.create(null);
    const visit = (n, path) => {
      if (state[n] === 2) return;
      if (state[n] === 1) throw new Error('цикл в группах: ' + path.concat(n).join(' → '));
      state[n] = 1;
      if (groups[n].parent) visit(groups[n].parent, path.concat(n));
      state[n] = 2;
      order.push(groups[n]);
    };
    for (const n in groups) visit(n, []);

    // --- блоки ---
    let rotCount = 0, gradCount = 0;
    const parts = (src.parts || []).map((p, i) => {
      const where = 'parts[' + i + ']' + (p.name ? ' (' + p.name + ')' : '');
      let g = p.g || 'root';
      if (!groups[g]) { warn(where + ': неизвестная группа "' + g + '" → root'); g = 'root'; }
      const w = num(p.w, 0), h = num(p.h, 0);
      if (!(w > 0 && h > 0)) warn(where + ': w и h должны быть > 0');
      let r = p.r === undefined ? 0 : p.r;
      r = Array.isArray(r) ? [0, 1, 2, 3].map((k) => Math.max(0, num(r[k], 0))) : [r, r, r, r].map((v) => Math.max(0, num(v, 0)));
      const x = num(p.x, 0), y = num(p.y, 0);
      // за рамку выходить можно: рамка задаёт ритм и масштаб, а не обрезку
      const part = { name: p.name || null, g, x, y, w, h, r, color: color(p.c, where), rot: num(p.rot, 0), a: num(p.a, 1), grad: null };
      if (part.rot) rotCount++;
      if (p.grad) {
        gradCount++;
        part.grad = { color: color(p.grad.c, where + '.grad'), dir: p.grad.dir === 'h' ? 'h' : 'v' };
      }
      return part;
    });
    if (!parts.length) warn('нет ни одного блока');

    // --- анимации ---
    let animRot = 0;
    const anims = Object.create(null);
    for (const an in src.anims || {}) {
      const a = src.anims[an] || {};
      const anim = {
        name: an,
        len: Math.max(0.01, num(a.len, 1)),
        loop: a.loop !== false,
        next: a.next || null,
        tracks: Object.create(null),
        events: [],
      };
      for (const gName in a.tracks || {}) {
        if (!groups[gName]) { warn('anims.' + an + ': неизвестная группа "' + gName + '"'); continue; }
        const tr = a.tracks[gName];
        const out = (anim.tracks[gName] = Object.create(null));
        for (const prop in tr) {
          if (!(prop in PROPS)) { warn('anims.' + an + '.' + gName + ': неизвестное свойство "' + prop + '"'); continue; }
          if (prop === 'rot') animRot++;
          const keys = (tr[prop] || [])
            .map((k) => ({ t: num(k[0], 0), v: num(k[1], PROPS[prop]), e: k[2] || DEFAULT_EASE }))
            .sort((p, q) => p.t - q.t);
          for (const k of keys) {
            if (k.t < 0 || k.t > 1) warn('anims.' + an + '.' + gName + '.' + prop + ': время ключа ' + k.t + ' вне 0..1');
            if (!EASE[k.e]) { warn('anims.' + an + ': неизвестный изинг "' + k.e + '"'); k.e = DEFAULT_EASE; }
          }
          if (keys.length) out[prop] = keys;
        }
      }
      for (const ev of a.events || []) anim.events.push({ t: num(ev[0], 0), name: String(ev[1]) });
      anims[an] = anim;
    }
    for (const an in anims) if (anims[an].next && !(anims[an].next in anims)) warn('anims.' + an + ': next → неизвестная анимация');

    if (rotCount + animRot > 0)
      warn('повороты использованы ' + (rotCount + animRot) + ' раз(а) — допустимо лишь в особых случаях');
    if (gradCount > 0) warn('градиенты использованы ' + gradCount + ' раз(а) — допустимо лишь в особых случаях');

    // хитбокс: [cx, cy, w, h] в координатах спрайта
    const hb = Array.isArray(src.hitbox) ? src.hitbox : [0, 0, W, H];
    const hitbox = [num(hb[0], 0), num(hb[1], 0), num(hb[2], W), num(hb[3], H)];

    return {
      id: src.id,
      title: src.title || src.id,
      canonical: !!src.canonical,
      size, palette, groups, groupOrder: order, parts, anims, hitbox,
      defaultAnim: src.defaultAnim || (anims.idle ? 'idle' : Object.keys(anims)[0] || null),
      warnings,
      source: src,
    };
  }

  function define(src) {
    let def;
    try {
      def = normalize(src);
    } catch (e) {
      console.error('[Sprites] ' + (src && src.id) + ': ' + e.message);
      Sprites.errors.push({ id: src && src.id, message: e.message });
      return null;
    }
    defs[def.id] = def;
    if (def.warnings.length) console.warn('[Sprites] ' + def.id + ':\n  - ' + def.warnings.join('\n  - '));
    for (const fn of listeners) fn(def);
    return def;
  }

  // ---------------------------------------------------------------------------
  // Сэмплинг анимации.
  // ---------------------------------------------------------------------------
  function sampleKeys(keys, t) {
    if (t <= keys[0].t) return keys[0].v;
    for (let i = 0; i < keys.length - 1; i++) {
      const k0 = keys[i], k1 = keys[i + 1];
      if (t < k1.t) {
        const u = (t - k0.t) / (k1.t - k0.t || 1);
        return k0.v + (k1.v - k0.v) * EASE[k0.e](u);
      }
    }
    return keys[keys.length - 1].v;
  }

  function restPose(def) {
    const pose = Object.create(null);
    for (const g of def.groupOrder) pose[g.name] = { x: 0, y: 0, sx: 1, sy: 1, rot: 0, a: 1 };
    return pose;
  }

  // phase — 0..1 внутри анимации
  function samplePose(def, anim, phase) {
    const pose = restPose(def);
    if (!anim) return pose;
    for (const gName in anim.tracks) {
      const tr = anim.tracks[gName], p = pose[gName];
      for (const prop in tr) {
        const v = sampleKeys(tr[prop], phase);
        if (prop === 's') { p.sx *= v; p.sy *= v; }
        else if (prop === 'sx' || prop === 'sy') p[prop] *= v;
        else p[prop] = v;
      }
    }
    return pose;
  }

  function lerpPose(a, b, k) {
    const out = Object.create(null);
    for (const n in b) {
      const p = a[n], q = b[n];
      if (!p) { out[n] = q; continue; }
      out[n] = {
        x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k,
        sx: p.sx + (q.sx - p.sx) * k, sy: p.sy + (q.sy - p.sy) * k,
        rot: p.rot + (q.rot - p.rot) * k, a: p.a + (q.a - p.a) * k,
      };
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // Отрисовка.
  // ---------------------------------------------------------------------------
  function roundRectPath(ctx, x, y, w, h, r) {
    let [tl, tr, br, bl] = r;
    // правило CSS: пропорционально уменьшаем радиусы, если не влезают
    const f = Math.min(
      1,
      tl + tr > 0 ? w / (tl + tr) : 1, bl + br > 0 ? w / (bl + br) : 1,
      tl + bl > 0 ? h / (tl + bl) : 1, tr + br > 0 ? h / (tr + br) : 1
    );
    tl *= f; tr *= f; br *= f; bl *= f;
    const P = Math.PI;
    ctx.beginPath();
    ctx.moveTo(x + tl, y);
    ctx.lineTo(x + w - tr, y);
    if (tr) ctx.arc(x + w - tr, y + tr, tr, -P / 2, 0);
    ctx.lineTo(x + w, y + h - br);
    if (br) ctx.arc(x + w - br, y + h - br, br, 0, P / 2);
    ctx.lineTo(x + bl, y + h);
    if (bl) ctx.arc(x + bl, y + h - bl, bl, P / 2, P);
    ctx.lineTo(x, y + tl);
    if (tl) ctx.arc(x + tl, y + tl, tl, P, P * 1.5);
    ctx.closePath();
  }

  const EPS = 1e-7;
  /**
   * Рисует один блок. m — матрица (метры спрайта → пиксели устройства).
   * Если матрица без поворота, блок рисуется в экранных координатах:
   * скругления остаются круглыми при неравномерном масштабе.
   */
  function drawBlock(ctx, m, x, y, w, h, r, fill, grad, opts) {
    if (Math.abs(m[1]) < EPS && Math.abs(m[2]) < EPS) {
      let x0 = m[0] * (x - w / 2) + m[4], x1 = m[0] * (x + w / 2) + m[4];
      let y0 = m[3] * (y - h / 2) + m[5], y1 = m[3] * (y + h / 2) + m[5];
      let rr = r;
      if (m[0] < 0) { [x0, x1] = [x1, x0]; rr = [rr[1], rr[0], rr[3], rr[2]]; }
      if (m[3] < 0) { [y0, y1] = [y1, y0]; rr = [rr[3], rr[2], rr[1], rr[0]]; }
      if (opts && opts.snap) { x0 = Math.round(x0); x1 = Math.round(x1); y0 = Math.round(y0); y1 = Math.round(y1); }
      const sw = x1 - x0, sh = y1 - y0;
      if (sw <= 0.01 || sh <= 0.01) return;
      const k = Math.sqrt(Math.abs(m[0] * m[3]));
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      roundRectPath(ctx, x0, y0, sw, sh, [rr[0] * k, rr[1] * k, rr[2] * k, rr[3] * k]);
      ctx.fillStyle = grad
        ? linGrad(ctx, fill, grad, x0, y0, x1, y1)
        : fill;
    } else {
      ctx.setTransform(m[0], m[1], m[2], m[3], m[4], m[5]);
      roundRectPath(ctx, x - w / 2, y - h / 2, w, h, r);
      ctx.fillStyle = grad ? linGrad(ctx, fill, grad, x - w / 2, y - h / 2, x + w / 2, y + h / 2) : fill;
    }
    ctx.fill();
    if (opts && opts.outline) { ctx.lineWidth = opts.outlineWidth || 1; ctx.strokeStyle = opts.outline; ctx.stroke(); }
  }

  function linGrad(ctx, c1, grad, x0, y0, x1, y1) {
    const g = grad.dir === 'h' ? ctx.createLinearGradient(x0, 0, x1, 0) : ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, c1);
    g.addColorStop(1, grad.color);
    return g;
  }

  /** Мировые матрицы и альфа групп для позы. */
  function groupMatrices(def, pose, base) {
    const M = Object.create(null), A = Object.create(null);
    for (const g of def.groupOrder) {
      const p = pose[g.name];
      const local = Mat.pivot(g.pivot[0], g.pivot[1], p.x, p.y, p.rot, p.sx, p.sy);
      M[g.name] = Mat.mul(g.parent ? M[g.parent] : base, local);
      A[g.name] = (g.parent ? A[g.parent] : 1) * p.a;
    }
    return { M, A };
  }

  /**
   * Рисует спрайт.
   * base  — матрица: координаты спрайта (метры) → пиксели устройства.
   * opts  — { alpha, snap, highlight: 'groupName', outline }
   */
  function drawPose(ctx, def, pose, base, opts) {
    opts = opts || {};
    const { M, A } = groupMatrices(def, pose, base);
    const alpha0 = opts.alpha === undefined ? 1 : opts.alpha;
    const prevAlpha = ctx.globalAlpha;
    for (const p of def.parts) {
      let m = M[p.g];
      if (p.rot) m = Mat.mul(m, Mat.pivot(p.x, p.y, 0, 0, p.rot, 1, 1));
      const a = alpha0 * A[p.g] * p.a;
      if (a <= 0.001) continue;
      ctx.globalAlpha = a;
      const hl = opts.highlight && opts.highlight === p.g;
      drawBlock(ctx, m, p.x, p.y, p.w, p.h, p.r, p.color, p.grad,
        hl ? { snap: opts.snap, outline: '#ff2bd6', outlineWidth: 2 } : opts);
    }
    ctx.globalAlpha = prevAlpha;
    return M;
  }

  // ---------------------------------------------------------------------------
  // Экземпляр спрайта: состояние анимации.
  // ---------------------------------------------------------------------------
  class Instance {
    constructor(id, anim) {
      this.id = id;
      this.animName = null;
      this.time = 0;
      this.speed = 1;
      this.paused = false;
      this.finished = false;
      this.blendFrom = null;
      this.blendT = 0;
      this.blendLen = 0;
      this.onEvent = null; // (name, instance) => {}
      this.onEnd = null;   // (animName, instance) => {}
      this._fresh = true;
      this._wanted = anim || null;
    }
    get def() { return defs[this.id] || null; }
    get anim() { const d = this.def; return d && this.animName ? d.anims[this.animName] || null : null; }
    get phase() {
      const a = this.anim;
      if (!a) return 0;
      const p = this.time / a.len;
      return a.loop ? p - Math.floor(p) : Math.min(1, p);
    }

    /** play(name, {restart, blend, speed}) */
    play(name, opts) {
      opts = opts || {};
      const d = this.def;
      if (!d) { this._wanted = name; return this; }
      if (!d.anims[name]) { if (name) console.warn('[Sprites] ' + this.id + ': нет анимации "' + name + '"'); return this; }
      if (this.animName === name && !opts.restart && !this.finished) return this;
      const blend = opts.blend === undefined ? 0.08 : opts.blend;
      if (blend > 0 && this.animName) {
        this.blendFrom = this.pose();
        this.blendT = 0;
        this.blendLen = blend;
      } else this.blendFrom = null;
      this.animName = name;
      this.time = 0;
      this.finished = false;
      this._fresh = true;
      if (opts.speed !== undefined) this.speed = opts.speed;
      return this;
    }

    update(dt) {
      const d = this.def;
      if (!d) return;
      if (!this.animName) this.play(this._wanted || d.defaultAnim, { blend: 0 });
      const a = this.anim;
      if (this.blendFrom) {
        this.blendT += dt;
        if (this.blendT >= this.blendLen) this.blendFrom = null;
      }
      if (!a || this.paused || this.finished) return;
      const p0 = this.time / a.len;
      this.time += dt * this.speed;
      let p1 = this.time / a.len;
      if (!a.loop && p1 >= 1) p1 = 1;
      // события
      if (a.events.length && this.onEvent) {
        for (let k = Math.floor(p0); k <= Math.floor(p1); k++) {
          for (const ev of a.events) {
            const at = k + ev.t;
            if ((at > p0 || (this._fresh && at === p0)) && at <= p1) this.onEvent(ev.name, this);
          }
          if (!a.loop) break;
        }
      }
      this._fresh = false;
      if (!a.loop && p1 >= 1) {
        this.time = a.len;
        this.finished = true;
        const name = this.animName;
        if (this.onEnd) this.onEnd(name, this);
        if (a.next && this.animName === name) this.play(a.next);
      }
    }

    pose() {
      const d = this.def;
      if (!d) return null;
      const target = samplePose(d, this.anim, this.phase);
      if (!this.blendFrom) return target;
      return lerpPose(this.blendFrom, target, EASE.inOut(Math.min(1, this.blendT / this.blendLen)));
    }

    draw(ctx, base, opts) {
      const d = this.def;
      if (!d) return null;
      return drawPose(ctx, d, this.pose(), base, opts);
    }
  }

  // ---------------------------------------------------------------------------
  // Загрузка файлов спрайтов (работает с file:// — через <script>).
  // ---------------------------------------------------------------------------
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = () => { s.remove(); resolve(src); };
      s.onerror = () => { s.remove(); reject(new Error('не удалось загрузить ' + src)); };
      document.head.appendChild(s);
    });
  }

  const Sprites = {
    PALETTE, EASE, PROPS, Mat, Instance,
    defs,
    errors: [],
    list: [],          // id из манифеста
    basePath: 'sprites/',
    define,
    get: (id) => defs[id] || null,
    has: (id) => !!defs[id],
    onDefine(fn) { listeners.push(fn); },
    color(key) { return PALETTE[key] || key; },
    samplePose, restPose, drawPose, drawBlock, groupMatrices, roundRectPath,

    /** Вызывается из sprites/manifest.js */
    manifest(ids) { Sprites.list = ids.slice(); },

    /** Загрузить спрайты по id (файлы basePath + id + '.js'). */
    load(ids) {
      return Promise.all(
        ids.map((id) =>
          loadScript(Sprites.basePath + id + '.js').catch((e) => {
            console.error('[Sprites] ' + e.message);
            Sprites.errors.push({ id, message: e.message });
          })
        )
      );
    },

    /** Загрузить манифест и все перечисленные в нём спрайты. */
    async loadAll() {
      await loadScript(Sprites.basePath + 'manifest.js');
      await Sprites.load(Sprites.list);
      return Sprites.list;
    },

    loadScript,
  };

  global.Sprites = Sprites;
})(window);
