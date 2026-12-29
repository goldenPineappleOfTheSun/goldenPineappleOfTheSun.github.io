// Мини-боссы. Каждый — конечный автомат: state + t (сколько длится состояние).
(function (G) {
  'use strict';
  const { rnd } = G;
  const C = (k) => Sprites.color(k);
  const rage = (e) => e.hp < e.maxHp * 0.5;

  // ===== Рыцарь: щит + копьё =====
  // Щит держит пули спереди. Открыт: во время укола, в прыжке, оглушённый (рывок в стену) и после взрыва.
  G.FOES.knight = {
    blood: 'mist', state: 'walk', t: 0, plan: 1.5,
    set(s) { this.state = s; this.t = 0; },
    think(dt, k, p) {
      this.t += dt; this.plan -= dt;
      const dx = p.x - this.x, dy = p.y - this.y, ax = Math.abs(dx), cfg = this.cfg, fast = rage(this) ? 1.35 : 1;
      this.guard = ['walk', 'brace', 'charge'].includes(this.state);
      switch (this.state) {
        case 'walk': {
          this.flip = dx < 0;
          this.vx = ax > 1.8 ? Math.sign(dx) * cfg.speed * fast * k : 0;
          this.play(this.vx ? 'walk' : 'idle');
          if (p.ko) { this.vx = 0; this.play('idle'); return; }
          const wall = this.contacts.some((c) => Math.abs(c.nx) > 0.7);
          if (wall && this.grounded && this.jumpCd <= 0) { this.vy = -11; this.jumpCd = 1; }
          if (ax < 2.9 && Math.abs(dy) < 1.5 && this.cd <= 0) { this.combo = rage(this) ? 2 : 1; this.thrust(fast); }
          else if (this.plan <= 0 && this.grounded) {
            this.plan = rnd(2.4, 3.6) / fast;
            if (dy < -1.6 || (ax > 5 && Math.random() < 0.4)) this.leap(p);
            else if (ax > 3.5) { this.set('brace'); this.alertT = 0.8; G.sound.play('warn'); }
          }
          break;
        }
        case 'brace': // предупреждение перед рывком
          this.vx = 0; this.play('brace'); this.flip = dx < 0;
          if (this.t > 0.8 / fast) { this.set('charge'); this.dir = Math.sign(dx) || 1; this.hitOnce = false; }
          break;
        case 'charge': {
          this.vx = this.dir * 12 * k; this.flip = this.dir < 0; this.play('charge');
          if (Math.random() < 0.5) G.burst(this.x - this.dir * 0.5, this.y + this.bh / 2, 1, 'mist', 3, { up: -2 });
          if (!this.hitOnce && G.overlap(p, this.x + this.dir * 0.8, this.y, 1.8, 1.4)) { this.hitOnce = true; p.damage(cfg.chargeDmg, this.x, 'melee'); }
          for (const c of G.game.findAll('crate')) if (Math.abs(c.x - this.x - this.dir * 0.7) < 0.9 && Math.abs(c.y - this.y) < 1.2) c.shatter(this.x);
          const c = this.t > 0.08 && this.contacts.find((q) => Math.abs(q.nx) > 0.7 && Math.sign(q.nx) === this.dir && !q.other.is('crate'));
          if (c) {
            if (c.other.is('cover')) c.other.shatter(this.x);
            G.shake(0.4); G.sound.play('clang');
            this.setVelocity(-this.dir * 3, -3); this.dazed = 1.9; this.set('stunned');
          } else if (this.t > 1.5) this.set('walk');
          break;
        }
        case 'stunned':
          this.vx *= 0.9; this.play('stun');
          if (this.t > this.dazed) { this.set('walk'); this.plan = 1; }
          break;
        case 'leap':
          this.play('jump');
          if (this.t > 0.25 && this.grounded) this.slam(p);
          break;
        case 'land':
          this.vx = 0; this.play('idle');
          if (this.t > 0.7) this.set('walk');
          break;
        case 'thrust':
          this.vx *= 0.8; this.sprite.speed = k * fast;
          if (this.again) { this.again = false; this.thrust(fast); }
          else if (this.sprite.animName !== 'attack' || this.t > 2.5) this.set('walk');
          break;
      }
    },
    thrust(fast) { this.set('thrust'); this.guard = false; this.flip = G.player.x < this.x; this.play('attack', { restart: true }); this.cd = 1.3 / fast; },
    onAnimEvent(n) {
      if (n !== 'hit' || this.ko) return;
      G.sound.play('swing');
      const d = this.flip ? -1 : 1;
      this.vx = d * 7;
      G.foeHit(this, 2.6, 1.1, this.cfg.dmg);
    },
    onAnimEnd(n) {
      if (n !== 'attack') return;
      if (--this.combo > 0 && Math.abs(G.player.x - this.x) < 4) { this.set('thrust'); this.again = true; }
      else this.set('walk');
    },
    leap(p) {
      this.set('leap'); this.guard = false; G.sound.play('jump');
      const vy = 14.5, T = (2 * vy) / G.GRAVITY, tx = Math.max(1.5, Math.min(G.room.w - 1.5, p.x));
      this.setVelocity((tx - this.x) / T, -vy);
      this.flip = p.x < this.x;
    },
    slam(p) {
      this.set('land'); G.shake(0.45); G.sound.play('boom');
      const feet = this.y + this.bh / 2;
      for (const s of [-1, 1]) G.burst(this.x + s, feet, 10, 'mist', 7, { dir: s > 0 ? -0.4 : Math.PI + 0.4 });
      G.marks.push({ kind: 'ring', half: true, x: this.x, y: feet, r: 3.4, t: 0.35, len: 0.35, color: 'orange' });
      const pf = p.y + p.bh / 2;
      if (Math.abs(p.x - this.x) < 3.4 && Math.abs(pf - feet) < 0.5) p.damage(this.cfg.slamDmg, this.x, 'melee'); // прыжок спасает
    },
    onBlast() { if (this.state !== 'leap') { this.guard = false; this.dazed = 1.4; this.set('stunned'); } },
  };

  // ===== Эльф-охотник =====
  // fast — очередь слабых стрел; rain — навес по полю; snipe — долгий прицел и мощный выстрел.
  G.FOES.hunter = {
    state: 'move', t: 0, plan: 1.2, last: '', laser: null,
    set(s) { this.state = s; this.t = 0; this.shots = 0; this.laser = null; },
    think(dt, k, p) {
      this.t += dt; this.plan -= dt;
      const dx = p.x - this.x, ax = Math.abs(dx), hot = rage(this), cfg = this.cfg;
      if (p.ko) { this.vx = 0; this.laser = null; if (this.grounded) this.play('idle'); return; }
      if (!['leap', 'melee'].includes(this.state)) this.flip = dx < 0;
      switch (this.state) {
        case 'move': {
          if (ax < 1.7 && Math.abs(p.y - this.y) < 1.2 && this.cd <= 0) { this.cd = 2; this.set('melee'); this.play('melee', { restart: true }); break; }
          if (ax < 3.6 && this.grounded && this.jumpCd <= 0) { this.leapAway(p); break; }
          let dir = ax < 6 ? -Math.sign(dx) : ax > 10 ? Math.sign(dx) : 0;
          if ((this.x < 2 && dir < 0) || (this.x > G.room.w - 2 && dir > 0)) dir = 0;
          this.go(dir, dt, k);
          this.flip = dir ? dir < 0 : dx < 0;
          if (this.plan <= 0 && this.grounded) {
            const pick = ['fast', 'rain', 'snipe'].filter((s) => s !== this.last);
            this.set((this.last = pick[Math.floor(Math.random() * pick.length)]));
            if (this.state === 'snipe') { this.alertT = 1; G.sound.play('warn'); }
            this.play('draw', { restart: true });
          }
          break;
        }
        case 'fast': {
          this.vx = 0;
          const n = hot ? 8 : 5;
          if (this.t > 0.45 + this.shots * 0.17) {
            if (this.shots < n) { this.shots++; this.play('attack', { restart: true, blend: 0 }); G.fireArrow(this, cfg.fastDmg, 21, { spread: 5, g: 5 }); }
            else if (this.t > 0.7 + n * 0.17) this.rest(hot);
          }
          break;
        }
        case 'rain': {
          this.vx = 0;
          const n = hot ? 9 : 6;
          if (this.t > 0.5 && this.shots < 3 && this.t > 0.5 + this.shots * 0.12) { // стрелы уходят вверх
            this.shots++; this.play('attack', { restart: true, blend: 0 });
            G.fireArrow(this, 0, 32, { angle: -Math.PI / 2 + (dx < 0 ? -0.15 : 0.15), g: 0, range: 14 });
            if (this.shots === 3) for (let i = 0; i < n; i++) {
              const x = Math.max(1, Math.min(G.room.w - 1, i < 2 ? p.x + rnd(-0.6, 0.6) : p.x + (i - n / 2) * 1.9 + rnd(-0.6, 0.6)));
              G.rain.push({ x, t: 1 + i * 0.1, dmg: cfg.rainDmg });
              G.marks.push({ kind: 'target', x, y: 0, t: 1.35 + i * 0.1 });
            }
          }
          if (this.t > 1.3) this.rest(hot);
          break;
        }
        case 'snipe': {
          this.vx = 0;
          const aim = hot ? 1.25 : 1.6, y = this.y - 0.05;
          if (this.t < aim) this.angle0 = Math.atan2(p.y - 0.1 - y, dx);         // ведёт цель
          const e = G.rayEnd(this.x, y, Math.cos(this.angle0), Math.sin(this.angle0), 30);
          this.laser = { x: e.x, y: e.y, lock: this.t >= aim };                  // затем 0.35 с наводка замирает
          if (this.t > aim + 0.35) {
            this.play('attack', { restart: true, blend: 0 });
            G.fireArrow(this, cfg.snipeDmg, 48, { angle: this.angle0, g: 0, range: 40, heavy: true });
            G.shake(0.2); this.rest(hot);
          }
          break;
        }
        case 'leap':
          this.play('jump');
          if (this.t > 0.2 && this.grounded) { this.set('move'); this.plan = Math.min(this.plan, 0.3); }
          break;
        case 'melee':
          this.vx *= 0.8;
          if (this.sprite.animName !== 'melee') { this.set('move'); this.jumpCd = 0; }
          break;
      }
    },
    rest(hot) { this.set('move'); this.plan = hot ? rnd(0.6, 1.1) : rnd(1.1, 1.8); },
    leapAway(p) {
      let d = Math.sign(this.x - p.x) || 1;
      if ((d < 0 && this.x < 7) || (d > 0 && this.x > G.room.w - 7)) d = -d; // прижат к стене — перепрыгивает игрока
      this.set('leap'); this.setVelocity(d * 8.5, -13); this.flip = d < 0; this.jumpCd = 2.2; G.sound.play('jump');
    },
    onAnimEvent(n) { if (n === 'hit' && this.sprite.animName === 'melee') { G.sound.play('swing'); G.foeHit(this, 1.3, 1.5, this.cfg.kickDmg); } },
    drawExtra(ctx) {
      if (!this.laser || this.frozen > 0) return;
      ctx.globalAlpha = this.laser.lock ? 0.9 : 0.35; ctx.strokeStyle = C('red'); ctx.lineWidth = this.laser.lock ? 0.06 : 0.03;
      ctx.beginPath(); ctx.moveTo(0, -0.05); ctx.lineTo(this.laser.x - this.x, this.laser.y - this.y); ctx.stroke();
      ctx.globalAlpha = 1;
    },
  };

  // стрелы, падающие с неба после навеса
  G.rain = [];
  G.stepRain = (dt) => {
    G.rain = G.rain.filter((r) => {
      if ((r.t -= dt) > 0) return true;
      G.shoot({ x: r.x, y: -11, vx: 0, vy: 26, g: 10, dmg: r.dmg, foe: true, arrow: true, range: 40 });
      return false;
    });
  };
})(window.G);

// ===== Лич =====
// bolt — самонаводящаяся магия; nova — кольцо; ward — магический щит со всех сторон;
// raise — поднимает павших скелетов (или призывает новых). Вблизи переносится прочь.
(function (G) {
  'use strict';
  const { rnd } = G;
  const C = (k) => Sprites.color(k);
  const MAX_SKELETONS = 4;

  G.FOES.lich = {
    blood: '#7cf2c4', state: 'move', t: 0, plan: 1.5, last: '', ward: 0, wardCd: 4, shots: 0, side: 1,
    set(s) { this.state = s; this.t = 0; this.shots = 0; },
    think(dt, k, p) {
      this.t += dt; this.plan -= dt; this.ward -= dt; this.wardCd -= dt;
      const dx = p.x - this.x, ax = Math.abs(dx), hot = this.hp < this.maxHp * 0.5;
      this.flip = dx < 0;
      // парит: сам держит высоту, гравитация не действует
      const hover = -2.6 + Math.sin(G.game.time * 1.7) * 0.5;
      this.vy = Math.max(-4, Math.min(4, (hover - this.y) * 3)) * k;
      if (p.ko) { this.vx = 0; this.play('idle'); return; }
      const busy = this.state !== 'move';
      const dir = busy ? 0 : ax < 6 ? -Math.sign(dx) : ax > 10 ? Math.sign(dx) : this.side;
      const x = this.x + dir;
      if (x < 2.5 || x > G.room.w - 2.5) this.side = -this.side;
      this.vx += ((x < 2 || x > G.room.w - 2 ? 0 : dir * this.cfg.speed * k) - this.vx) * Math.min(1, dt * 4);
      switch (this.state) {
        case 'move':
          this.play('idle');
          if (ax < 2.6 && this.jumpCd <= 0) { this.blink(p); break; }
          if (this.plan > 0) break;
          {
            const crew = G.game.findAll('skeleton').filter((e) => !e.ko).length;
            const pick = ['bolt', 'bolt', 'nova'];
            if (crew < MAX_SKELETONS - 1) pick.push('raise', 'raise');
            if (this.wardCd <= 0) pick.push('ward', 'ward');
            const list = pick.filter((s) => s !== this.last);
            this.set((this.last = list[Math.floor(Math.random() * list.length)]));
            this.alertT = 0.5; G.sound.play('warn');
          }
          break;
        case 'bolt': {
          const n = hot ? 5 : 3;
          if (this.t > 0.45 + this.shots * 0.32) {
            if (this.shots < n) {
              this.shots++; this.play('attack', { restart: true });
              const a = Math.atan2(p.y - this.y, dx) + rnd(-0.25, 0.25);
              this.orb(a, this.cfg.boltDmg, 8.5, 1.4);
            } else this.rest(hot);
          }
          break;
        }
        case 'nova':
          this.play('cast');
          if (this.t > 0.9 && this.shots < (hot ? 2 : 1) && this.t > 0.9 + this.shots * 0.5) {
            const n = 12, off = this.shots * (Math.PI / n);
            for (let i = 0; i < n; i++) this.orb(off + (i * Math.PI * 2) / n, this.cfg.novaDmg, 6.5, 0);
            this.shots++; G.shake(0.2);
          }
          if (this.t > 1.7) this.rest(hot);
          break;
        case 'ward': // щит держится и после заклинания, лич продолжает атаковать
          this.play('cast');
          if (this.t > 0.4) { this.ward = 4; this.wardCd = 10; G.sound.play('freeze'); this.set('move'); this.plan = 0.4; }
          break;
        case 'raise':
          this.play('cast');
          for (const b of G.bones.slice(0, 3)) if (Math.random() < 0.3) G.burst(b.x + rnd(-0.4, 0.4), b.feet, 1, 'teal', 3, { g: -8 });
          if (this.t > 1.4) { this.raise(); this.rest(hot); }
          break;
      }
    },
    orb(a, dmg, speed, home) {
      G.sound.play('magic');
      G.shoot({ x: this.x, y: this.y - 0.2, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, dmg, foe: true, magic: true, home, range: 24 });
    },
    raise() {
      const crew = G.game.findAll('skeleton').filter((e) => !e.ko).length;
      const spots = G.bones.splice(0, Math.min(3, MAX_SKELETONS - crew));
      if (!spots.length) for (const s of [-1, 1]) spots.push({ x: Math.max(3, Math.min(G.room.w - 3, this.x + s * 2.5)), feet: 0 });
      for (const b of spots) {
        const e = G.spawnFoe('skeleton', b.x, -b.feet);
        e.raised = true; e.awake = true;        // за воскрешённых золота не дают
        e.play('rise', { restart: true, blend: 0 });
        G.burst(b.x, b.feet - 0.3, 14, 'teal', 5, { g: -4 });
      }
      G.sound.play('magic');
    },
    rest(hot) { this.set('move'); this.plan = hot ? rnd(0.6, 1.1) : rnd(1.1, 1.8); },
    blink(p) {
      G.burst(this.x, this.y, 22, 'purple', 6, { g: 0 });
      const x = p.x > G.room.w / 2 ? rnd(4, Math.max(5, p.x - 8)) : rnd(Math.min(G.room.w - 5, p.x + 8), G.room.w - 4);
      this.teleport(x, this.y);
      G.burst(this.x, this.y, 22, 'purple', 6, { g: 0 });
      this.jumpCd = 4; G.sound.play('magic');
    },
    onBlast() { if (this.ward > 0) { this.ward = 0; G.popup(this.x, this.y - 1, 'Защита сбита', 'purple'); } },
    drawExtra(ctx) {
      if (!(this.ward > 0)) return;
      const r = 1.15 + 0.05 * Math.sin(G.game.time * 8);
      ctx.globalAlpha = this.ward < 1 ? 0.15 + 0.15 * Math.sin(this.ward * 30) : 0.28; ctx.fillStyle = C('purple');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = C('pink'); ctx.lineWidth = 0.06; ctx.stroke(); ctx.globalAlpha = 1;
    },
  };
})(window.G);
