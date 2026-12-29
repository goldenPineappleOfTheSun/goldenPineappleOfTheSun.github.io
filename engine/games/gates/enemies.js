// Рядовые противники: гоблин, орк, эльф-лучник. Полосок здоровья нет — о броне
// говорит вид: пока броня цела, она надета, разбитая осыпается.
(function (G) {
  'use strict';
  const { rnd } = G;

  /** Производные спрайты: без брони (armor*) и герой без рук. Исходные файлы не меняются. */
  G.deriveSprites = () => {
    const make = (from, id, parts) => Sprites.define(Object.assign({}, Sprites.get(from).source, { id, canonical: false, parts }));
    const src = (id) => Sprites.get(id).source.parts;
    make('gunner', 'gunnerBody', src('gunner').filter((p) => !/^arm|^hand/.test(p.name)));
    for (const id of ['goblin', 'elf']) make(id, id + 'Bare', src(id).filter((p) => !p.name.startsWith('armor')));
    // орк каноничный, его файл не трогаем: броня добавляется поверх
    const orc = src('orc').slice();
    const after = (name, ...add) => orc.splice(orc.findIndex((p) => p.name === name) + 1, 0, ...add);
    after('vest', { name: 'armorChest', g: 'body', x: 0, y: 0.09, w: 0.5, h: 0.26, r: [0.08, 0.08, 0.1, 0.1], c: 'stone' },
      { name: 'armorRidge', g: 'body', x: 0.04, y: 0.09, w: 0.08, h: 0.26, r: 0.02, c: 'mist' });
    after('brow', { name: 'armorHelm', g: 'head', x: 0.06, y: -0.4, w: 0.48, h: 0.16, r: [0.12, 0.12, 0.02, 0.02], c: 'stone' },
      { name: 'armorRim', g: 'head', x: 0.07, y: -0.33, w: 0.52, h: 0.05, r: 0.02, c: 'shade' },
      { name: 'armorSpike', g: 'head', x: 0.06, y: -0.5, w: 0.08, h: 0.1, r: [0.04, 0.04, 0, 0], c: 'mist' });
    after('armF', { name: 'armorShoulder', g: 'armF', x: 0.26, y: -0.03, w: 0.22, h: 0.14, r: [0.07, 0.07, 0.03, 0.03], c: 'stone' });
    make('orc', 'orcArmor', orc);
  };
  const LOOK = { goblin: ['goblin', 'goblinBare'], elf: ['elf', 'elfBare'], orc: ['orcArmor', 'orc'] };

  /** Тело, падающее после гибели. */
  G.corpse = (e, sprite, d, life) => {
    const c = G.game.add({
      sprite, x: e.x, y: e.y, flip: e.flip, scale: e.scale, z: 0.7, life: life || 2.4, tags: ['corpse'],
      body: { friction: 0.7, density: 0.8, collisionFilter: G.MASK.debris },
      update(dt) { this.life -= dt; this.alpha = Math.max(0, Math.min(1, this.life)); if (this.life <= 0) this.destroy(); },
    });
    c.sprite.play('hurt', { blend: 0 }); c.sprite.paused = true;
    c.setVelocity(d * rnd(2, 4), -5);
    c.angularVelocity = d * rnd(4, 7);
    return c;
  };

  /** Общая заготовка противника. extra — поведение конкретного вида. */
  G.makeEnemy = (type, x, feetY, extra) => {
    // урон растёт с каждой покупкой в лавке
    const st = G.state, cfg = { ...G.ENEMIES[type] }, dmgK = 1 + G.THREAT.dmg * st.threat;
    for (const key in cfg) if (/dmg$/i.test(key)) cfg[key] = Math.round(cfg[key] * dmgK);
    const look = LOOK[type];
    const armored = !!look && Math.random() < cfg.armorChance + G.state.room * 0.03;
    const hpK = (1 + 0.05 * Math.max(0, st.room - 1)) * (1 + G.THREAT.hp * st.threat) * (cfg.boss ? G.bossHp || 1 : 1);
    const e = G.game.add(Object.assign({
      sprite: look ? look[armored ? 0 : 1] : cfg.sprite, x, y: 0, z: 1 + Math.random() * 0.5, scale: cfg.scale, flip: true,
      tags: ['enemy', type], type, cfg, hp: cfg.hp * hpK, maxHp: cfg.hp * hpK, armor: armored ? cfg.armor : 0,
      body: { fixedRotation: true, friction: 0, frictionStatic: 0, chamfer: 0.05, density: 2, collisionFilter: structuredClone(G.MASK.enemy) },
      ko: false, awake: false, attacking: false, guard: false, stun: 0, cd: rnd(0.3, 1), jumpCd: rnd(0, 1), blocked: 0,
      flash: 0, chill: 0, frozen: 0, freezeImmune: 0, stagger: 0, poison: null, burn: null, alertT: 0, home: x, walkT: rnd(0, 3),

      update(dt) {
        if (this.ko) return;
        G.platformMask(this, dt);
        const k = G.updateStatus(this, dt);
        if (this.ko) return;
        this.sprite.paused = k === 0;
        if (k === 0) { this.vx = 0; return; }
        this.sprite.speed = k;
        this.alertT -= dt;
        dt *= k;
        this.cd -= dt; this.jumpCd -= dt; this.stun -= dt;
        if (this.stun > 0) { this.guard = false; this.vx *= 0.88; return; }
        const p = G.player;
        if (!this.awake) {
          if (Math.abs(p.x - this.x) < 11 && Math.abs(p.y - this.y) < 5.5 && !p.ko) this.wake();
          else return this.idle(dt);
        }
        if (p.ko && !cfg.boss) { this.vx = 0; if (this.grounded && !this.attacking) this.play('idle'); return; }
        // удар прервали другой анимацией — не зависать в нём
        if (this.attacking && !['attack', 'melee'].includes(this.sprite.animName)) this.attacking = false;
        this.think(dt, k, p);
      },

      wake() {
        if (this.awake) return;
        this.awake = true; this.alertT = 0.7;
        for (const o of G.game.findAll('enemy')) if (!o.awake && Math.hypot(o.x - this.x, o.y - this.y) < 5) o.wake();
      },

      // спокойно прохаживается у своего места
      idle(dt) {
        this.walkT -= dt;
        const far = this.home - this.x;
        if (this.walkT < 0) { this.walkT = rnd(1.5, 3.5); this.strollDir = Math.abs(far) > 0.8 ? Math.sign(far) : Math.random() < 0.5 ? 0 : Math.random() < 0.5 ? -1 : 1; }
        if (this.strollDir && Math.abs(far) > 1 && Math.sign(far) !== this.strollDir) this.strollDir = 0;
        this.vx = (this.strollDir || 0) * 0.9;
        if (this.strollDir) this.flip = this.strollDir < 0;
        if (cfg.boss) { this.vx = 0; this.flip = G.player.x < this.x; }
        this.play(Math.abs(this.vx) > 0.1 && !cfg.boss ? 'walk' : 'idle');
      },

      /** Идти к x: перепрыгивает преграды, запрыгивает и спрыгивает с платформ. */
      go(dir, dt, k, target) {
        const p = target || G.player;
        let v = dir * cfg.speed * k;
        for (const o of G.game.findAll('enemy')) { // не слипаться
          const dx = this.x - o.x;
          if (o !== this && !o.ko && Math.abs(dx) < 0.55 && Math.abs(this.y - o.y) < 0.8) v += (Math.sign(dx) || (this.id > o.id ? 1 : -1)) * 0.9;
        }
        this.vx = v;
        if (dir) this.flip = dir < 0;
        const wall = this.contacts.some((c) => Math.abs(c.nx) > 0.7 && Math.sign(c.nx) === dir);
        const hole = G.room.hole; // обвалившийся пол перепрыгиваем
        if (hole && dir && this.grounded && this.y > -1.5 && this.jumpCd <= 0) {
          const edge = (dir > 0 ? hole.x0 : hole.x1) - this.x;
          if (edge * dir > -0.2 && edge * dir < 0.5) { this.vy = -cfg.jump; this.jumpCd = 0.6; return; }
        }
        if (this.grounded && this.jumpCd <= 0) {
          const dy = p.y - this.y;
          const up = dy < -1.4 && Math.abs(p.x - this.x) < 4.5 && G.platforms.some((q) => Math.abs(q.x - this.x) < q.bw / 2 + 1.2 && q.y < this.y && q.y > this.y - 3.4);
          if (wall || up) { this.vy = -cfg.jump * (k < 1 ? 0.92 : 1); this.jumpCd = wall ? 0.4 : rnd(0.7, 1.4); }
          else if (dy > 1.2 && this.onPlatform && Math.abs(p.x - this.x) < 5) { this.dropT = 0.25; this.jumpCd = 0.6; }
        }
        if (this.grounded && this.vy > -1) this.play(Math.abs(this.vx) > 0.3 ? 'walk' : 'idle');
        else if (this.sprite.def.anims.jump) { if (this.sprite.animName !== 'jump') this.play('jump'); }
      },

      strike(anim) { this.attacking = true; this.vx = 0; this.flip = G.player.x < this.x; this.play(anim || 'attack', { restart: true }); },
      onAnimEnd(n) { if (n === 'attack' || n === 'melee') this.attacking = false; },

      flinch(d, kind) {
        this.attacking = false; this.stun = kind === 'blast' ? 0.8 : 0.32;
        this.setVelocity(d * (kind === 'blast' ? 7 : 2.5), kind === 'blast' ? -5 : -1.5);
        this.play('hurt', { restart: true });
      },
      breakArmor() {
        this.armor = 0;
        this.sprite.id = look[1];
        G.debris(this.x, this.y - 0.2, this.bw, this.bh * 0.6, type === 'elf' ? ['yellowDark'] : ['stone', 'mist'], 6, G.player.x);
        G.sound.play('break');
      },

      die(d) {
        if (this.ko) return;
        this.ko = true;
        G.state.kills++;
        const c = G.corpse(this, this.sprite.id, d);
        if (this.frozen > 0) { c.destroy(); G.debris(this.x, this.y, this.bw, this.bh, ['sky', 'white'], 10, this.x - d); }
        G.burst(this.x, this.y, 14, this.blood || 'red', 7);
        G.sound.play('die');
        if (!this.raised) G.dropGold(this.x, this.y, cfg.boss ? G.GOLD.boss : G.GOLD.mob);
        if (type === 'skeleton') G.bones.push({ x: this.x, feet: this.y + this.bh / 2 });
        if (cfg.boss) { for (let i = 0; i < 3; i++) G.dropLoot(this.x + rnd(-1, 1), this.y, true); G.shake(0.5); }
        else if (!this.raised && Math.random() < cfg.drop) G.dropLoot(this.x, this.y);
        this.destroy();
      },

      draw(ctx) {
        if (this.ko) return;
        G.drawStatus(this, ctx);
        if (this.alertT > 0) { // заметил игрока / готовит сильный приём
          ctx.fillStyle = Sprites.color('yellow');
          ctx.fillRect(-0.06, -this.bh / 2 - 0.62, 0.12, 0.28); ctx.fillRect(-0.06, -this.bh / 2 - 0.27, 0.12, 0.11);
        }
        if (this.drawExtra) this.drawExtra(ctx);
      },
    }, extra));
    e.teleport(x, feetY - e.bh / 2 - 0.02);
    return e;
  };

  /** Удар в прямоугольнике перед собой. */
  G.foeHit = (e, reach, height, dmg, extra) => {
    const d = e.flip ? -1 : 1, p = G.player;
    if (p.ko || !G.overlap(p, e.x + (d * (reach + e.bw / 2)) / 2, e.y, reach + e.bw / 2, height)) return false;
    if (!G.clearLine(e.x, e.y - 0.3, p.x, p.y - 0.3)) return false;
    p.damage(dmg, e.x, 'melee', extra);
    return true;
  };

  const goblin = {
    blood: '#7c8a2f',
    think(dt, k, p) {
      if (this.attacking) { this.vx *= this.grounded ? 0.8 : 1; return; }
      const dx = p.x - this.x, dy = p.y - this.y, ax = Math.abs(dx);
      if (ax < 1.15 && Math.abs(dy) < 1 && this.cd <= 0) { this.cd = rnd(0.8, 1.3); return this.strike(); }
      // прыжок на игрока
      if (this.grounded && ax > 2.4 && ax < 4.2 && Math.abs(dy) < 1 && this.cd <= 0 && this.jumpCd <= 0 && Math.random() < 2 * dt) {
        this.strike(); this.setVelocity(Math.sign(dx) * 7.5 * k, -5.5); this.cd = 1.5; return;
      }
      this.go(ax > 0.85 ? Math.sign(dx) : 0, dt, k);
    },
    onAnimEvent(n) { if (n === 'hit' && !this.ko) { G.sound.play('swing'); G.foeHit(this, 0.95, 1.2, this.cfg.dmg); } },
  };

  const orc = {
    blood: 'greenDark',
    think(dt, k, p) {
      if (this.attacking) { this.vx *= 0.75; return; }
      const dx = p.x - this.x, ax = Math.abs(dx);
      if (ax < 1.65 && Math.abs(p.y - this.y) < 1.3 && this.cd <= 0) { this.cd = rnd(1.2, 1.8); return this.strike(); }
      this.go(ax > 1.2 ? Math.sign(dx) : 0, dt, k);
    },
    onAnimEvent(n) {
      if (n !== 'hit' || this.ko) return;
      G.sound.play('swing'); G.shake(0.08);
      G.foeHit(this, 1.35, 1.7, this.cfg.dmg);
      const d = this.flip ? -1 : 1;
      for (const c of G.game.findAll('crate')) if (Math.abs(c.x - this.x - d) < 1 && Math.abs(c.y - this.y) < 1) c.damage(15, this.x);
    },
  };

  /** Наклон выстрела с поправкой на падение стрелы. */
  G.lead = (x, y, tx, ty, speed, g) => {
    const t = Math.hypot(tx - x, ty - y) / speed;
    return Math.atan2(ty - y - (g * t * t) / 2, tx - x);
  };
  G.fireArrow = (e, dmg, speed, o) => {
    o = o || {};
    const p = G.player, d = e.flip ? -1 : 1, g = o.g === undefined ? 7 : o.g, y = e.y - 0.05;
    const a = o.angle === undefined ? G.lead(e.x, y, p.x, p.crouching ? p.y + 0.2 : p.y - 0.15, speed, g) + (rnd(-1, 1) * (o.spread || 0) * Math.PI) / 180 : o.angle;
    G.sound.play('bow');
    return G.shoot({ x: e.x + d * 0.1, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, g, dmg, foe: true, arrow: true, range: o.range || 26, heavy: o.heavy });
  };

  const elf = {
    think(dt, k, p) {
      if (this.attacking) { this.vx *= 0.7; this.flip = p.x < this.x; return; }
      const dx = p.x - this.x, dy = p.y - this.y, ax = Math.abs(dx);
      if (ax < 1.3 && Math.abs(dy) < 1.1 && this.cd < 0.8) { this.cd = 1.4; return this.strike('melee'); }
      const sees = G.clearLine(this.x, this.y - 0.1, p.x, p.y - 0.2);
      if (sees && ax < 13 && this.cd <= 0 && this.grounded) { this.cd = rnd(1.6, 2.6); return this.strike('attack'); }
      let dir = 0;
      if (ax < 4 && Math.abs(dy) < 2) dir = -Math.sign(dx);       // держит дистанцию
      else if (ax > 9 || !sees) dir = Math.sign(dx);
      const L = G.room.w;
      if ((this.x < 2 && dir < 0) || (this.x > L - 2 && dir > 0)) dir = 0;
      this.go(dir, dt, k);
      if (!dir) this.flip = dx < 0;
    },
    onAnimEvent(n) {
      if (n !== 'hit' || this.ko) return;
      if (this.sprite.animName === 'melee') { G.sound.play('swing'); G.foeHit(this, 1.05, 1.4, this.cfg.meleeDmg); }
      else G.fireArrow(this, this.cfg.dmg, 17, { spread: 3 });
    },
  };

  // Скелет: спереди закрыт щитом. Открыт во время удара, со спины, после взрыва
  // или когда щит «перебит» — принял guardHp урона. Разворачивается с задержкой.
  const skeleton = {
    blood: '#e8e2cf', face: -1, turnT: 0, broken: 0, taken: 0,
    think(dt, k, p) {
      this.broken -= dt;
      this.taken = Math.max(0, this.taken - 12 * dt);
      this.guard = !this.attacking && this.broken <= 0;
      if (this.attacking) { this.vx *= 0.8; return; }
      if (this.sprite.animName === 'rise' && !this.sprite.finished) { this.vx = 0; this.guard = false; return; }
      const dx = p.x - this.x, ax = Math.abs(dx), want = Math.sign(dx) || 1;
      this.turnT = want === this.face ? 0 : this.turnT + dt;
      if (this.turnT > 0.45) { this.face = want; this.turnT = 0; }
      if (ax < 1.45 && Math.abs(p.y - this.y) < 1.2 && this.cd <= 0 && want === this.face) { this.cd = rnd(1.2, 1.9); this.guard = false; this.strike(); return; }
      this.go(ax > 1.1 && this.broken <= 0 ? want : 0, dt, k);
      this.flip = this.face < 0;
    },
    onBlock(dmg) {
      this.taken += dmg;
      if (this.taken < this.cfg.guardHp) return;
      this.taken = 0; this.broken = 1.4; this.guard = false; this.attacking = false;
      this.play('hurt', { restart: true });
      G.popup(this.x, this.y - 0.9, 'Щит сбит', 'yellow');
    },
    onBlast() { this.broken = 2; this.guard = false; },
    onAnimEvent(n) { if (n === 'hit' && !this.ko) { G.sound.play('swing'); G.foeHit(this, 1.15, 1.3, this.cfg.dmg); } },
  };

  // Зомби: медленный и живучий, любой удар отравляет на 10 секунд
  const zombie = {
    blood: '#a6e05a',
    think(dt, k, p) {
      if (this.attacking) { this.vx *= 0.85; return; }
      const dx = p.x - this.x, ax = Math.abs(dx);
      if (ax < 1.3 && Math.abs(p.y - this.y) < 1.2 && this.cd <= 0) { this.cd = rnd(1.1, 1.6); return this.strike(); }
      this.go(ax > 0.9 ? Math.sign(dx) : 0, dt, k);
    },
    onAnimEvent(n) { if (n === 'hit' && !this.ko) { G.sound.play('swing'); this.vx = (this.flip ? -1 : 1) * 4; G.foeHit(this, 1.15, 1.4, this.cfg.dmg, { poison: true }); } },
  };

  G.FOES = { goblin, orc, elf, skeleton, zombie };
  G.spawnFoe = (type, x, h) => G.makeEnemy(type, x, -h, G.FOES[type]);
})(window.G);
