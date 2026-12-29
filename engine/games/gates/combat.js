// Пули, стрелы, гранаты, взрывы, урон с бронёй, статусы, частицы.
(function (G) {
  'use strict';
  const { rnd } = G;
  const C = (k) => Sprites.color(k);

  G.bullets = []; G.parts = []; G.stuck = []; G.popups = []; G.marks = [];
  G.shakeAmt = 0;
  G.shake = (a) => { G.shakeAmt = Math.max(G.shakeAmt, a); };
  G.popup = (x, y, text, color) => G.popups.push({ x, y, text, color: color || 'white', t: 0 });

  G.burst = (x, y, n, color, speed, o) => {
    o = o || {};
    if (G.parts.length > 500) return;
    for (let i = 0; i < n; i++) {
      const a = o.dir === undefined ? rnd(0, Math.PI * 2) : o.dir + rnd(-0.6, 0.6), v = rnd(0.3, 1) * speed;
      G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + (o.up || 0), s: rnd(0.05, 0.12) * (o.size || 1), t: 0, life: rnd(0.25, 0.5) * (o.life || 1), color, g: o.g === undefined ? 12 : o.g });
    }
  };

  /** Область попадания: в приседе игрок ниже. */
  G.hurtBox = (e) => {
    const feet = e.y + e.bh / 2, h = e.crouching ? 0.6 : e.bh + 0.06;
    return { x0: e.x - e.bw / 2 - 0.04, x1: e.x + e.bw / 2 + 0.04, y0: feet - h, y1: feet };
  };
  const bodyBox = (e) => {
    const b = e.body.bounds, S = Engine.UNITS_PER_METER;
    return { x0: b.min.x / S, x1: b.max.x / S, y0: b.min.y / S, y1: b.max.y / S };
  };

  /** Доля пути 0..1 до входа отрезка в прямоугольник (или -1). */
  function segBox(x, y, dx, dy, b) {
    let t0 = 0, t1 = 1;
    for (const [p, d, lo, hi] of [[x, dx, b.x0, b.x1], [y, dy, b.y0, b.y1]]) {
      if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return -1; continue; }
      let a = (lo - p) / d, c = (hi - p) / d;
      if (a > c) [a, c] = [c, a];
      t0 = Math.max(t0, a); t1 = Math.min(t1, c);
      if (t0 > t1) return -1;
    }
    return t0;
  }

  const isWall = (e) => e.body && !e.dead && (e.is('solid') || e.is('cover') || e.is('crate'));
  /** Видно ли точку (платформы не мешают). */
  G.clearLine = (x1, y1, x2, y2) => {
    for (const e of G.game.entities) if (isWall(e) && segBox(x1, y1, x2 - x1, y2 - y1, bodyBox(e)) >= 0) return false;
    return true;
  };
  /** Где луч упрётся в препятствие. */
  G.rayEnd = (x, y, ax, ay, len) => {
    let best = 1;
    for (const e of G.game.entities) if (isWall(e)) { const t = segBox(x, y, ax * len, ay * len, bodyBox(e)); if (t >= 0 && t < best) best = t; }
    return { x: x + ax * len * best, y: y + ay * len * best };
  };
  G.overlap = (e, x, y, w, h) => {
    const b = G.hurtBox(e);
    return b.x0 < x + w / 2 && b.x1 > x - w / 2 && b.y0 < y + h / 2 && b.y1 > y - h / 2;
  };

  /** b: { x, y, vx, vy, dmg, range, foe, arrow, g, color, effects, pellets } */
  G.shoot = (b) => { b.left = b.range || 60; b.trail = []; b.px = b.x; b.py = b.y; G.bullets.push(b); return b; };

  G.stepBullets = (dt) => {
    const walls = G.game.entities.filter(isWall);
    const targets = G.game.findAll('enemy');
    const pl = G.player;
    G.bullets = G.bullets.filter((b) => {
      b.vy += (b.g || 0) * dt;
      let dx = b.vx * dt, dy = b.vy * dt;
      const len = Math.hypot(dx, dy);
      let spent = false;
      if (len >= b.left) { dx *= b.left / len; dy *= b.left / len; spent = true; }
      b.left -= len;

      let t = 2, hit = null;
      for (const w of walls) { if (w.dead) continue; const k = segBox(b.x, b.y, dx, dy, bodyBox(w)); if (k >= 0 && k < t) { t = k; hit = w; } }
      for (const e of b.foe ? [pl] : targets) {
        if (e.dead || e.ko) continue;
        const k = segBox(b.x, b.y, dx, dy, G.hurtBox(e));
        if (k >= 0 && k < t) { t = k; hit = e; }
      }
      b.px = b.x; b.py = b.y;
      if (hit) {
        b.x += dx * t; b.y += dy * t;
        const back = Math.atan2(-b.vy, -b.vx);
        if (hit === pl) pl.damage(b.dmg, b.x - b.vx, 'arrow');
        else if (hit.is('enemy')) G.hurtEnemy(hit, b.dmg, { fromX: b.x - b.vx, x: b.x, y: b.y, kind: 'bullet', effects: b.effects, share: b.pellets || 1, back });
        else {
          G.burst(b.x, b.y, 3, hit.is('crate') ? 'wood' : 'mist', 4, { dir: back });
          if (hit.is('crate') && !b.foe) hit.damage(b.dmg, b.x - b.vx);
          if (hit.is('crate') && !hit.dead) hit.impulse((b.vx / 30) * b.dmg * 0.02 * hit.mass, 0);
          if (b.arrow && !hit.is('crate')) G.stuck.push({ x: b.x, y: b.y, a: Math.atan2(b.vy, b.vx), t: 4, on: hit });
        }
        return false;
      }
      b.x += dx; b.y += dy;
      if (spent) { // не долетела: пуля теряет силу и падает
        G.parts.push({ x: b.x, y: b.y, vx: b.vx * 0.12, vy: 0.5, s: 0.08, t: 0, life: 0.35, color: 'mist', g: 18 });
        return false;
      }
      return b.y < 6 && b.y > -40;
    });
  };

  // ---------------- урон противнику ----------------
  /** hit: { fromX, x, y, kind: 'bullet'|'melee'|'blast'|'dot', effects, share, back } */
  G.hurtEnemy = (e, dmg, hit) => {
    if (e.ko || e.dead) return;
    const front = Math.sign(hit.fromX - e.x) === (e.flip ? -1 : 1);
    if (e.guard && front && (hit.kind === 'bullet' || hit.kind === 'melee')) {
      G.burst(hit.x, hit.y, 4, 'yellow', 6, { dir: hit.back });
      G.sound.play('clang');
      return;
    }
    if (e.wake) e.wake();
    if (e.armor > 0 && hit.kind !== 'dot') {
      const soak = Math.min(e.armor, dmg * G.ARMOR_ABSORB);
      e.armor -= soak; dmg -= soak;
      G.burst(hit.x, hit.y, 4, 'mist', 5, { dir: hit.back });
      G.sound.play('armor');
      if (e.armor <= 0) e.breakArmor();
    } else if (hit.kind !== 'dot') {
      G.burst(hit.x, hit.y, 5, e.blood || 'red', 5, { dir: hit.back });
      G.sound.play('hit');
    }
    e.hp -= dmg;
    if (hit.kind !== 'dot') { e.flash = 0.08; G.applyEffects(e, hit); }
    if (e.hp <= 0) return e.die(Math.sign(e.x - hit.fromX) || 1, hit.kind);
    if (hit.kind === 'dot') return;
    if (hit.kind === 'blast' && e.onBlast) e.onBlast();
    e.stagger += dmg;
    if (e.stagger >= e.cfg.poise) { e.stagger = 0; if (e.flinch) e.flinch(Math.sign(e.x - hit.fromX) || 1, hit.kind); }
  };

  G.applyEffects = (e, hit) => {
    const fx = hit.effects;
    if (!fx) return;
    if (fx.poison) e.poison = { t: G.EFFECTS.poison.time, dps: G.EFFECTS.poison.dps[fx.poison - 1] };
    if (fx.fire) e.burn = { t: G.EFFECTS.fire.time, dps: G.EFFECTS.fire.dps[fx.fire - 1] };
    if (fx.ice) {
      const I = G.EFFECTS.ice;
      e.chill = I.time;
      // у дробовика шанс делится на все дробины
      if (!(e.frozen > 0) && !(e.freezeImmune > 0) && Math.random() < I.chance[fx.ice - 1] / (hit.share || 1)) {
        e.frozen = e.cfg.boss ? I.freezeBoss : I.freeze;
        if (e.cfg.boss) e.freezeImmune = 10;
        G.burst(e.x, e.y, 14, 'sky', 6);
        G.sound.play('freeze');
      }
    }
  };

  /** Возвращает множитель скорости: 0 — заморожен. */
  G.updateStatus = (e, dt) => {
    e.flash -= dt; e.chill -= dt; e.frozen -= dt; e.freezeImmune -= dt;
    e.stagger = Math.max(0, e.stagger - e.cfg.poise * 0.5 * dt || 0);
    for (const [key, color] of [['poison', 'lime'], ['burn', 'orange']]) {
      const s = e[key];
      if (!s) continue;
      s.t -= dt;
      if (Math.random() < dt * 14) G.parts.push({ x: e.x + rnd(-0.5, 0.5) * e.bw, y: e.y + rnd(-0.4, 0.4) * e.bh, vx: 0, vy: key === 'burn' ? -2.2 : -0.8, s: rnd(0.07, 0.15), t: 0, life: 0.5, color: key === 'burn' && Math.random() < 0.4 ? 'yellow' : color, g: 0 });
      if (s.t <= 0) e[key] = null;
      G.hurtEnemy(e, s.dps * dt, { fromX: e.x, x: e.x, y: e.y, kind: 'dot' });
      if (e.ko) return 0;
    }
    return e.frozen > 0 ? 0 : e.chill > 0 ? 0.5 : 1;
  };

  /** Рисуется поверх противника: лёд, вспышка попадания. */
  G.drawStatus = (e, ctx) => {
    if (e.frozen > 0) {
      ctx.globalAlpha = 0.55 + (e.frozen < 2 ? 0.2 * Math.sin(e.frozen * 25) : 0);
      ctx.fillStyle = C('sky');
      Sprites.roundRectPath(ctx, -e.bw * 0.8, -e.bh * 0.62, e.bw * 1.6, e.bh * 1.12, [0.12, 0.18, 0.05, 0.05]); ctx.fill();
      ctx.fillStyle = C('white');
      ctx.fillRect(-e.bw * 0.6, -e.bh * 0.5, 0.08, e.bh * 0.35);
    } else if (e.chill > 0) {
      ctx.globalAlpha = 0.8; ctx.fillStyle = C('sky');
      for (let i = -1; i <= 1; i++) ctx.fillRect(i * e.bw * 0.4 - 0.05, e.bh / 2 - 0.1, 0.14, 0.1);
    }
    if (e.flash > 0) {
      ctx.globalAlpha = 0.45; ctx.fillStyle = C('white');
      Sprites.roundRectPath(ctx, -e.bw / 2, -e.bh / 2, e.bw, e.bh, [0.15, 0.15, 0.1, 0.1]); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };

  // ---------------- гранаты ----------------
  /** Скорость броска, чтобы граната долетела до точки (с ограничением силы). */
  G.throwVelocity = (x, y, tx, ty) => {
    const dx = tx - x, dy = ty - y, t = Math.max(0.4, Math.min(1.15, Math.hypot(dx, dy) / 11));
    let vx = dx / t, vy = dy / t - (G.GRAVITY * t) / 2;
    const v = Math.hypot(vx, vy), max = 17;
    if (v > max) { vx *= max / v; vy *= max / v; }
    return { vx, vy };
  };
  G.throwGrenade = (x, y, v, effects) => {
    const e = G.game.add({
      sprite: 'grenade', x, y, z: 3, tags: ['grenade'], fuse: G.GRENADE.fuse, boom: false,
      body: { shape: 'circle', r: 0.13, friction: 0.4, restitution: 0.4, frictionAir: 0, density: 0.5, collisionFilter: structuredClone(G.MASK.grenade) },
      update(dt) { G.platformMask(this, dt); this.fuse -= dt; if (this.fuse <= 0 || this.boom) { this.destroy(); G.explode(this.x, this.y, effects); } },
      onCollisionStart(o) { if (o.is('enemy') && !o.ko) this.boom = true; },
      draw(ctx) { if (Math.sin(this.fuse * 40) > 0) { ctx.fillStyle = C('red'); ctx.fillRect(-0.04, -0.2, 0.08, 0.08); } },
    });
    e.setVelocity(v.vx, v.vy);
    e.angularVelocity = v.vx;
  };

  G.explode = (x, y, effects) => {
    const R = G.GRENADE.radius, g = G.game;
    G.sound.play('boom'); G.shake(0.5);
    G.burst(x, y, 26, 'orange', 11, { size: 2.2, g: 2 });
    G.burst(x, y, 14, 'yellow', 7, { size: 2.6, g: 0 });
    G.burst(x, y, 16, 'shade', 5, { size: 3, g: -3, life: 2 });
    G.marks.push({ kind: 'ring', x, y, r: R, t: 0.3, len: 0.3 });
    // расстояние до ближайшей точки прямоугольника
    const dist = (b) => Math.hypot(Math.max(b.x0 - x, 0, x - b.x1), Math.max(b.y0 - y, 0, y - b.y1));
    for (const e of g.entities.slice()) {
      if (e.dead || !e.body) continue;
      if (e.is('cover')) { if (dist(bodyBox(e)) < R * 0.75) e.shatter(x); }
      else if (e.is('crate')) {
        const d = dist(bodyBox(e));
        if (d < R * 0.5) e.shatter(x);
        else if (d < R * 1.4) { e.setVelocity((Math.sign(e.x - x) || 1) * 7, -7); e.angularVelocity = rnd(-6, 6); }
      } else if (e.is('enemy') || e === G.player) {
        const d = dist(G.hurtBox(e));
        if (d > R) continue;
        const dmg = G.GRENADE.dmg * (1 - 0.65 * (d / R));
        if (e === G.player) e.damage(Math.round(dmg * G.GRENADE.selfFactor), x, 'blast');
        else G.hurtEnemy(e, dmg, { fromX: x, x: e.x, y: e.y, kind: 'blast', effects });
      }
    }
  };

  // ---------------- отрисовка снарядов и частиц ----------------
  function arrowShape(ctx, x, y, a, heavy) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = C('wood'); ctx.fillRect(-0.6, -0.025, 0.55, 0.05);
    ctx.fillStyle = C(heavy ? 'yellow' : 'paper');
    ctx.fillRect(-0.1, -0.05, 0.14, 0.1); ctx.fillRect(-0.62, -0.06, 0.12, 0.12);
    ctx.restore();
  }
  G.makeFx = () => G.game.add({
    x: 0, y: 0, z: 5, tags: ['fx'],
    draw(ctx) {
      for (const m of G.marks) {
        if (m.kind === 'ring') {
          const k = 1 - m.t / m.len;
          ctx.globalAlpha = 0.7 * (1 - k); ctx.strokeStyle = C(m.color || 'white'); ctx.lineWidth = 0.14 * (1 - k) + 0.02;
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r * (0.3 + 0.7 * k), m.half ? Math.PI : 0, Math.PI * 2); ctx.stroke();
        } else if (m.kind === 'target') { // куда упадут стрелы
          ctx.globalAlpha = 0.35 + 0.3 * Math.sin(m.t * 22); ctx.fillStyle = C('red');
          ctx.fillRect(m.x - 0.45, m.y - 0.09, 0.9, 0.09);
          ctx.globalAlpha *= 0.3; ctx.fillRect(m.x - 0.45, m.y - 5, 0.9, 5);
        }
      }
      ctx.globalAlpha = 1;
      for (const s of G.stuck) { ctx.globalAlpha = Math.min(1, s.t); arrowShape(ctx, s.x, s.y, s.a); }
      ctx.globalAlpha = 1;
      for (const b of G.bullets) {
        const a = Math.atan2(b.vy, b.vx);
        if (b.arrow) {
          if (b.heavy) { ctx.globalAlpha = 0.5; ctx.fillStyle = C('yellow'); ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a); ctx.fillRect(-2.6, -0.04, 2.2, 0.08); ctx.restore(); ctx.globalAlpha = 1; }
          arrowShape(ctx, b.x, b.y, a, b.heavy);
          continue;
        }
        // к концу дальности пуля бледнеет
        ctx.globalAlpha = Math.max(0.25, Math.min(1, b.left / (b.range * 0.3)));
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(a);
        ctx.fillStyle = C(b.color); ctx.fillRect(-0.5, -0.035, 0.5, 0.07);
        ctx.fillStyle = C('white'); ctx.fillRect(-0.16, -0.035, 0.16, 0.07);
        ctx.restore();
      }
      for (const p of G.parts) {
        const k = 1 - p.t / p.life;
        ctx.globalAlpha = Math.min(1, k * 1.5); ctx.fillStyle = C(p.color);
        const s = p.s * (0.4 + 0.6 * k);
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    },
  });

  G.stepFx = (dt) => {
    const live = (l) => l.filter((p) => p.t < p.life);
    for (const p of G.parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    G.parts = live(G.parts);
    for (const s of G.stuck) { s.t -= dt; if (s.on.dead) s.t = 0; }
    G.stuck = G.stuck.filter((s) => s.t > 0);
    for (const m of G.marks) m.t -= dt;
    G.marks = G.marks.filter((m) => m.t > 0);
    for (const p of G.popups) p.t += dt;
    G.popups = G.popups.filter((p) => p.t < 1.1);
  };
})(window.G);
