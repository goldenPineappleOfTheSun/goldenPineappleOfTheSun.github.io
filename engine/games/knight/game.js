// Рыцарь против орков.
// ←/→ или A/D — бег, Пробел/W/↑ — прыжок, J/X/клик — удар мечом, R — заново, ` — физ. отладка.
(async function () {
  'use strict';

  // ---------------- баланс ----------------
  const SWORD_DMG = 3;        // меч — много урона
  const STOMP_DMG = 1;        // прыжок сверху — мало
  const ORC_HP = 6;
  const KNIGHT_HP = 5;
  const CRATE_MIN_SPEED = 4;  // м/с относительной скорости, с которой ящик начинает ранить орка
  const ARENA = 16;           // полуширина арены, м

  Sprites.basePath = '../../sprites/';
  await Sprites.load(['knight', 'orc', 'crate']);

  const game = Engine.create({ canvas: '#game', ppm: 80, gravity: 25, background: 'sky' });
  const C = (k) => Sprites.color(k);

  let wave = 0, kills = 0, waveTimer = 1.2, banner = '', bannerUntil = 0;
  const spawnQueue = [];
  const popups = [];
  let shakeAmt = 0;

  const say = (text, sec) => { banner = text; bannerUntil = game.time + (sec || 2); };
  const popup = (x, y, text, color) => popups.push({ x, y, text, color: color || 'ink', t: 0 });
  const shake = (a) => { shakeAmt = Math.max(shakeAmt, a); };

  // ---------------- уровень ----------------
  game.solid(0, 1, ARENA * 2 + 2, 2, { color: 'green' });
  game.solid(0, 2.6, ARENA * 2 + 2, 1.2, { color: 'greenDark', body: false, z: -0.5 });
  game.solid(-ARENA - 0.5, -5, 1, 12);
  game.solid(ARENA + 0.5, -5, 1, 12);
  game.solid(-8, -2.4, 4, 0.4, { r: 0.2 });
  game.solid(8, -2.4, 4, 0.4, { r: 0.2 });
  game.solid(0, -4.3, 3.5, 0.4, { r: 0.2 });

  // ---------------- ящики ----------------
  function addCrate(x, y, s) {
    return game.add({
      sprite: 'crate', x, y, scale: s, tags: ['crate'], z: 0.5,
      body: { friction: 0.5, density: 1.2 },
      cd: 0,
      update(dt) { this.cd -= dt; },
      // ящик, врезавшийся в орка на скорости, ранит его
      onCollisionStart(o) {
        if (!o.is('orc') || o.ko || this.cd > 0) return;
        const rv = Math.hypot(this.vx - o.vx, this.vy - o.vy);
        if (rv < CRATE_MIN_SPEED) return;
        const dmg = Math.min(3, Math.max(1, Math.round(rv / 3.5)));
        o.damage(dmg, this.x, 'crate');
        this.cd = 0.3;
        this.play('hit', { restart: true });
        shake(0.12);
      },
    });
  }
  [[-4, -0.5, 1], [-4, -1.4, 0.7], [4, -0.4, 0.8], [4.82, -0.4, 0.8], [4.4, -1.2, 0.8],
   [-11, -0.6, 1.2], [11, -0.35, 0.7], [-8, -3.0, 0.7], [8, -2.95, 0.6], [0, -4.85, 0.7]]
    .forEach(([x, y, s]) => addCrate(x, y, s));

  // ---------------- рыцарь ----------------
  const knight = game.add({
    name: 'knight', tags: ['knight'], sprite: 'knight', x: 0, y: -1, z: 2,
    body: { fixedRotation: true, friction: 0, frictionStatic: 0, chamfer: 0.05, density: 1.5 },
    hp: KNIGHT_HP, inv: 0, hurtT: 0, atkCd: 0, coyote: 0, bounceHold: 0, wasGrounded: true, bounce: false, ko: false,
    speed: 6.5, jumpSpeed: 11.5,

    update(dt, g) {
      if (this.ko) { this.vx *= 0.9; this.alpha = Math.max(0.35, this.alpha - dt); return; }
      const inp = g.input;
      this.inv -= dt; this.hurtT -= dt; this.atkCd -= dt;
      const anim = this.sprite.animName;
      const attacking = anim === 'attack' && !this.sprite.finished;

      // бег
      const dir = this.hurtT > 0 ? 0 : inp.axis(['ArrowLeft', 'KeyA'], ['ArrowRight', 'KeyD']);
      if (this.hurtT <= 0) {
        const maxV = attacking && this.grounded ? 2.5 : this.speed;
        const dv = dir * maxV - this.vx;
        const acc = this.grounded ? 45 : 22;
        this.vx += Math.sign(dv) * Math.min(Math.abs(dv), acc * dt);
      }
      if (dir && !attacking) this.flip = dir < 0;

      // прыжок (+ «койот-тайм» и короткий прыжок при отпускании)
      this.coyote = this.grounded ? 0.1 : this.coyote - dt;
      this.bounceHold -= dt;
      if (this.bounce) { this.vy = -9; this.bounce = false; this.bounceHold = 0.3; this.coyote = 0; if (!attacking) this.play('jump', { restart: true }); }
      else if (inp.pressed('Space', 'ArrowUp', 'KeyW') && this.coyote > 0 && this.hurtT <= 0) {
        this.vy = -this.jumpSpeed; this.coyote = 0;
        if (!attacking) this.play('jump', { restart: true });
      }
      if (!inp.down('Space', 'ArrowUp', 'KeyW') && this.vy < -3 && this.bounceHold <= 0) this.vy = -3;

      // удар
      if ((inp.pressed('KeyJ', 'KeyX', 'KeyK') || inp.mouse.pressed) && !attacking && this.atkCd <= 0 && this.hurtT <= 0) {
        this.play('attack', { restart: true, blend: 0.03 });
        this.atkCd = 0.5;
      }

      // анимация
      const now = this.sprite.animName;
      if (this.hurtT > 0 || (now === 'attack' && !this.sprite.finished)) { /* не перебиваем */ }
      else if (this.grounded && !this.wasGrounded) this.play('land', { restart: true });
      else if (!this.grounded) { if (now !== 'jump') this.play('jump'); }
      else if (now !== 'land' || this.sprite.finished) this.play(Math.abs(this.vx) > 0.5 ? 'run' : 'idle');
      this.sprite.speed = this.sprite.animName === 'run' ? Math.max(0.6, Math.abs(this.vx) / this.speed) : 1;
      this.wasGrounded = this.grounded;

      // мигание при неуязвимости
      this.alpha = this.inv > 0 ? (Math.floor(g.time * 16) % 2 ? 0.35 : 1) : 1;
    },

    // удар мечом — в момент события 'hit' анимации
    onAnimEvent(name) {
      if (name !== 'hit') return;
      const d = this.flip ? -1 : 1;
      let any = false;
      for (const e of new Set(game.queryRect(this.x + d * 0.8, this.y - 0.05, 1.2, 1.1))) {
        if (e.is('orc') && !e.ko) { e.damage(SWORD_DMG, this.x, 'sword'); any = true; }
        else if (e.is('crate')) {
          const k = 1 / Math.sqrt(e.mass);
          e.setVelocity(d * 13 * k, -6 * k);
          e.angularVelocity = d * 8 * k;
          e.play('hit', { restart: true });
          any = true;
        }
      }
      if (any) shake(0.15);
    },

    // прыжок на голову орку
    onCollisionStart(other, n) {
      if (other.is('orc') && !other.ko && n.ny > 0.5 && this.vy > 0.5) {
        other.damage(STOMP_DMG, this.x, 'stomp');
        this.bounce = true;
      }
    },

    damage(n, fromX) {
      if (this.inv > 0 || this.ko) return;
      this.hp -= n;
      this.inv = 1.1;
      this.hurtT = 0.3;
      const d = Math.sign(this.x - fromX) || 1;
      this.setVelocity(d * 6, -5);
      this.play('hurt', { restart: true });
      popup(this.x, this.y - 0.7, '−' + n, 'red');
      shake(0.3);
      if (this.hp <= 0) {
        this.ko = true;
        say('Рыцарь пал. Орков повержено: ' + kills + '.  R — заново', 999);
      }
    },
  });

  // ---------------- орки ----------------
  function spawnOrc(x) {
    game.add({
      sprite: 'orc', anim: 'roar', x, y: -1, tags: ['orc'], z: 1, flip: x > knight.x,
      body: { fixedRotation: true, friction: 0, frictionStatic: 0, density: 3, chamfer: 0.05 },
      hp: ORC_HP, speed: 1.6 + Math.random() * 0.8, stun: 1.1, cd: 0.8 + Math.random(), inv: 0,
      attacking: false, ko: false, blocked: 0,

      update(dt) {
        if (this.ko) return;
        this.stun -= dt; this.cd -= dt; this.inv -= dt;
        if (this.stun > 0) { if (this.grounded) this.vx *= 0.85; return; }
        if (this.attacking) { this.vx *= 0.7; return; }
        const k = knight;
        if (k.ko) { this.vx = 0; this.play('idle'); return; }
        const dx = k.x - this.x, dy = k.y - this.y, adx = Math.abs(dx);
        if (adx < 1.25 && Math.abs(dy) < 1.2 && this.cd <= 0) {
          this.flip = dx < 0;
          this.attacking = true;
          this.cd = 1.5 + Math.random() * 0.8;
          this.vx = 0;
          this.play('attack', { restart: true });
        } else if (adx > 0.95) {
          const d = Math.sign(dx);
          // упёрся (идёт, но почти не движется) — если впереди ящик, рубит его
          this.blocked = Math.abs(this.vx) < 0.4 ? this.blocked + dt : 0;
          if (this.blocked > 0.5 && this.cd <= 0 &&
              game.queryRect(this.x + d * 0.8, this.y, 0.8, 0.8).some((e) => e.is('crate'))) {
            this.flip = d < 0;
            this.attacking = true;
            this.blocked = 0;
            this.cd = 1.2;
            this.vx = 0;
            this.play('attack', { restart: true });
            return;
          }
          this.vx = d * this.speed;
          this.flip = d < 0;
          this.play('walk');
        } else {
          this.vx = 0;
          this.play('idle');
        }
      },

      // удар топором
      onAnimEvent(name) {
        if (name !== 'hit' || this.ko) return;
        const d = this.flip ? -1 : 1;
        for (const e of new Set(game.queryRect(this.x + d * 0.85, this.y + 0.1, 1.0, 1.0))) {
          if (e.is('knight')) e.damage(1, this.x);
          else if (e.is('crate')) { const k = 1 / Math.sqrt(e.mass); e.setVelocity(d * 9 * k, -7 * k); e.angularVelocity = d * 6 * k; }
        }
        shake(0.08);
      },
      onAnimEnd(name) { if (name === 'attack') this.attacking = false; },

      damage(n, fromX, kind) {
        if (this.ko || this.inv > 0) return;
        this.inv = 0.25;
        this.hp -= n;
        this.attacking = false;
        const d = Math.sign(this.x - fromX) || 1;
        popup(this.x, this.y - 0.8, '−' + n, kind === 'sword' ? 'red' : kind === 'crate' ? 'woodDark' : 'shade');
        if (this.hp <= 0) return this.die(d);
        this.stun = kind === 'stomp' ? 0.25 : 0.45;
        this.setVelocity(d * (kind === 'sword' ? 5 : 2.5), kind === 'stomp' ? 0 : -3);
        this.play('hurt', { restart: true });
      },

      die(d) {
        this.ko = true;
        kills++;
        const off = this.spriteOffset.slice();
        // «труп» — только картинка: отлетает и тает
        game.add({
          sprite: 'orc', anim: 'hurt', x: this.x, y: this.y, flip: this.flip, z: 0.8, t: 0, vx0: d * 3,
          init() { this.spriteOffset = off; this.sprite.speed = 0.5; },
          update(dt) {
            this.t += dt;
            this.x += this.vx0 * dt * Math.max(0, 1 - this.t * 2);
            this.y += dt * 0.25;
            this.alpha = Math.max(0, 1 - this.t / 0.7);
            if (this.t > 0.7) this.destroy();
          },
        });
        this.destroy();
      },

      // полоска здоровья над головой
      draw(ctx) {
        if (this.hp >= ORC_HP || this.ko) return;
        ctx.globalAlpha = 1;
        ctx.fillStyle = C('ink'); ctx.fillRect(-0.32, -0.72, 0.64, 0.09);
        ctx.fillStyle = C('red'); ctx.fillRect(-0.3, -0.7, 0.6 * Math.max(0, this.hp) / ORC_HP, 0.05);
      },
    });
  }

  function startWave() {
    wave++;
    const n = Math.min(1 + wave, 7);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? -1 : 1;
      spawnQueue.push({ t: i * 0.9, x: side * (ARENA - 2.5 - Math.random() * 1.5) });
    }
    if (wave > 1) for (let i = 0; i < 2 && game.findAll('crate').length < 16; i++) addCrate((Math.random() * 2 - 1) * (ARENA - 3), -9, 0.6 + Math.random() * 0.5);
    say('Волна ' + wave, 2);
  }

  // ---------------- логика волн, камера ----------------
  game.camera.follow(knight, { lerp: 7, offset: [0, -1.4] });

  game.on('update', (dt) => {
    if (game.input.pressed('KeyR')) location.reload();
    for (let i = spawnQueue.length - 1; i >= 0; i--) {
      if ((spawnQueue[i].t -= dt) <= 0) { spawnOrc(spawnQueue[i].x); spawnQueue.splice(i, 1); }
    }
    if (!knight.ko && !spawnQueue.length && !game.findAll('orc').some((o) => !o.ko)) {
      if ((waveTimer -= dt) <= 0) { startWave(); waveTimer = 2.5; }
    }
    for (const p of popups) p.t += dt;
    while (popups.length && popups[0].t > 0.9) popups.shift();
    // ящики, вылетевшие за арену
    for (const c of game.findAll('crate')) if (c.y > 20) c.destroy();
  });

  game.on('lateUpdate', (dt) => {
    const hw = game.viewW / 2 / game.scale, hh = game.viewH / 2 / game.scale;
    const maxY = 2.6 - hh;
    game.camera.bounds = {
      minX: Math.min(0, -ARENA - 1 + hw), maxX: Math.max(0, ARENA + 1 - hw),
      minY: Math.min(maxY, -7 + hh), maxY,
    };
    if (shakeAmt > 0) {
      game.camera.x += (Math.random() * 2 - 1) * shakeAmt;
      game.camera.y += (Math.random() * 2 - 1) * shakeAmt;
      shakeAmt = Math.max(0, shakeAmt - dt * 1.5);
    }
  });

  // ---------------- фон: холмы с параллаксом ----------------
  const hills = [[-30, 2, 22, 10, 'greenDark'], [-6, 1.5, 16, 8, 'greenDark'], [18, 2.5, 26, 12, 'greenDark'],
                 [-20, 3, 30, 9, 'green'], [8, 3, 24, 8, 'green']];
  game.on('renderBackground', (ctx, dpr) => {
    const cam = game.camera, k = game.scale * dpr;
    hills.forEach(([x, y, w, h, c], i) => {
      const p = i < 3 ? 0.2 : 0.4; // доля движения камеры
      const sx = (x - cam.x * p) * k + (game.viewW / 2) * dpr;
      const sy = (y - (cam.y * p)) * k + (game.viewH / 2) * dpr;
      ctx.globalAlpha = i < 3 ? 0.25 : 0.35;
      Sprites.drawBlock(ctx, [k, 0, 0, k, sx, sy], 0, 0, w, h, [h / 2, h / 2, 0, 0], C(c), null);
    });
    ctx.globalAlpha = 1;
  });

  // ---------------- HUD ----------------
  game.on('hud', (ctx, g) => {
    const dpr = g.dpr;
    // сердца — теми же блоками, что и спрайты
    for (let i = 0; i < KNIGHT_HP; i++) {
      const on = i < knight.hp;
      Sprites.drawBlock(ctx, [26 * dpr, 0, 0, 26 * dpr, (28 + i * 32) * dpr, 30 * dpr], 0, 0, 0.9, 0.9, [0.3, 0.3, 0.45, 0.45], C(on ? 'red' : 'mist'), null);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = C('ink');
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Волна ' + wave + '   Повержено: ' + kills, g.viewW - 16, 34);
    ctx.textAlign = 'left';
    if (g.time < 10) {
      ctx.globalAlpha = Math.min(1, 10 - g.time) * 0.7;
      ctx.font = '13px system-ui, sans-serif';
      ctx.fillText('←/→ A/D — бег · Пробел/W — прыжок · J/X/клик — меч · прыжок на голову — слабый урон · бей по ящикам!', 16, 62);
      ctx.globalAlpha = 1;
    }
    // всплывающий урон
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px system-ui, sans-serif';
    for (const p of popups) {
      const s = g.worldToScreen(p.x, p.y - p.t * 0.8);
      ctx.globalAlpha = Math.max(0, 1 - p.t / 0.9);
      ctx.fillStyle = C(p.color);
      ctx.fillText(p.text, s.x, s.y);
    }
    ctx.globalAlpha = 1;
    // баннер
    if (g.time < bannerUntil) {
      ctx.globalAlpha = Math.min(1, bannerUntil - g.time);
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillStyle = C('ink');
      ctx.fillText(banner, g.viewW / 2, g.viewH * 0.28);
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = 'left';
  });

  game.start();
  window.game = game;
  window.knight = knight;
})();
