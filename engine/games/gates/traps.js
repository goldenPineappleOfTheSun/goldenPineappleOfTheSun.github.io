// Ловушки. Срабатывают от нажимной плиты — на неё может наступить игрок,
// противник или упасть ящик; урон тоже получают все.
(function (G) {
  'use strict';
  const { rnd } = G;
  const C = (k) => Sprites.color(k);
  const heavy = (o) => !o.dead && !o.ko && (o.is('player') || o.is('enemy') || o.is('crate'));

  /** Плита: пока на ней стоят и перезарядка прошла — вызывает fire(). */
  function plate(x, color, reload, fire) {
    return G.game.add({
      x, y: -0.12, z: -0.3, tags: ['trigger', 'plate'], wait: 0.4, down: 0,
      body: { static: true, sensor: true, w: 0.8, h: 0.24 },
      update(dt) {
        this.wait -= dt;
        const on = [...this.touching].some(heavy);
        this.down += ((on ? 1 : 0) - this.down) * Math.min(1, dt * 18);
        if (on && this.wait <= 0) { this.wait = reload; G.sound.play('plate'); fire(this); }
      },
      draw(ctx) {
        const h = 0.13 - 0.08 * this.down, base = 0.12;
        ctx.fillStyle = C('ink'); ctx.fillRect(-0.52, base - 0.04, 1.04, 0.04);
        ctx.fillStyle = C(color);
        Sprites.roundRectPath(ctx, -0.42, base - h, 0.84, h, [0.04, 0.04, 0, 0]); ctx.fill();
      },
    });
  }

  /** Ударить всех, кто попал в прямоугольник. */
  function strikeAll(x, y, w, h, T, hitSet) {
    const p = G.player;
    if (!hitSet.has(p) && !p.ko && G.overlap(p, x, y, w, h)) { hitSet.add(p); p.damage(T.dmg, x + rnd(-0.1, 0.1), 'blast'); }
    for (const e of G.game.findAll('enemy')) if (!hitSet.has(e) && !e.ko && G.overlap(e, x, y, w, h)) { hitSet.add(e); G.hurtEnemy(e, T.foeDmg, { fromX: x, x: e.x, y: e.y - 0.3, kind: 'blast' }); }
    for (const c of G.game.findAll('crate')) if (!hitSet.has(c) && Math.abs(c.x - x) < (w + c.bw) / 2 && Math.abs(c.y - y) < (h + c.bh) / 2) { hitSet.add(c); c.shatter(x); }
  }

  // --- секира из потолка: дрожит, падает, медленно поднимается ---
  G.addAxe = (x) => {
    const TOP = -8.2, LOW = -0.42, T = G.TRAPS.axe;
    const axe = G.game.add({
      sprite: 'axeTrap', x, y: TOP, z: 1.8, scale: 1.1, tags: ['trap'], state: 'idle', t: 0, hit: new Set(),
      update(dt) {
        this.t += dt;
        if (this.state === 'warn') { this.x = x + Math.sin(this.t * 70) * 0.05; if (this.t > 0.4) { this.x = x; this.state = 'fall'; this.hit.clear(); G.sound.play('swing'); } }
        else if (this.state === 'fall') {
          const y0 = this.y;
          this.y = Math.min(LOW, this.y + 34 * dt);
          strikeAll(x, (y0 + this.y) / 2 + 0.1, 1.2, this.y - y0 + 0.6, T, this.hit);
          if (this.y >= LOW) { this.state = 'stay'; this.t = 0; G.shake(0.3); G.sound.play('clang'); G.burst(x, -0.1, 12, 'mist', 6, { dir: -Math.PI / 2 }); }
        } else if (this.state === 'stay') { if (this.t > 0.6) this.state = 'rise'; }
        else if (this.state === 'rise') { this.y -= 5 * dt; if (this.y <= TOP) { this.y = TOP; this.state = 'idle'; } }
      },
      draw(ctx) { // цепь
        ctx.fillStyle = C('shade');
        for (let y = -0.6; y > -14; y -= 0.34) ctx.fillRect(-0.05, y - 0.24, 0.1, 0.24);
      },
    });
    plate(x, 'red', T.reload, () => { if (axe.state === 'idle') { axe.state = 'warn'; axe.t = 0; } });
  };

  // --- каменная голова с ядовитыми дротиками ---
  G.addDart = (px, hx, d, h) => {
    const T = G.TRAPS.dart;
    const head = G.game.add({
      sprite: 'dartTrap', x: hx, y: -h - 0.1, z: -0.8, flip: d < 0, tags: ['trap'], left: 0, t: 0,
      update(dt) {
        this.t -= dt;
        if (this.left <= 0 || this.t > 0) return;
        this.left--; this.t = 0.16;
        G.sound.play('bow');
        G.shoot({ x: hx + d * 0.35, y: -h + rnd(-0.06, 0.06), vx: d * T.speed, vy: 0, dmg: T.dmg, any: true, dart: true, range: 13, effects: { poison: 1 } });
      },
    });
    plate(px, 'lime', T.reload, () => { head.left = 3; head.t = 0.25; });
  };

  // --- обвал: плита на потрескавшемся полу открывает провал в подземелье ---
  G.addPit = (x, w, T) => {
    const g = G.game;
    g.solid(x, 4, w + 0.1, 8, { color: '#0d0b14', r: 0, body: false, z: -0.7 });
    // до обвала провал не виден: под плитой обычная порода
    const fill = [g.solid(x, 1.7, w + 0.1, 2.6, { color: T.floor, r: 0, body: false, z: -0.6 }), g.solid(x, 3.4, w + 0.1, 3, { color: T.deep, r: 0, body: false, z: -0.5 })];
    const slab = g.solid(x, 0.25, w, 0.5, { color: T.floor, r: 0.04, z: -0.45, tags: ['solid', 'slab'] });
    slab.draw = (ctx) => {
      ctx.fillStyle = C(T.top); ctx.fillRect(-w / 2, -0.25, w, 0.14);
      ctx.fillStyle = C('ink'); // трещины — подсказка внимательному
      for (const [a, b, c, e] of [[-0.8, -0.25, 0.05, 0.3], [-0.76, 0, 0.22, 0.05], [0.62, -0.25, 0.05, 0.22], [0.42, -0.06, 0.24, 0.05], [0.8, 0.02, 0.05, 0.2]]) ctx.fillRect(a, b, c, e);
    };
    const btn = plate(x, 'yellow', 999, () => {
      slab.fallT = G.TRAPS.pit.delay; G.shake(0.25); G.sound.play('gate');
      slab.update = function (dt) {
        this.fallT -= dt;
        G.burst(x + rnd(-w, w) / 2, 0.1, 1, 'mist', 3);
        if (this.fallT > 0) return;
        G.debris(x, 0.3, w, 0.4, [T.floor, T.top], 12, x);
        G.sound.play('break'); G.shake(0.35);
        G.room.hole = { x0: x - w / 2, x1: x + w / 2 };
        this.destroy(); btn.destroy();
        for (const f of fill) f.destroy();
      };
    });
  };
})(window.G);
