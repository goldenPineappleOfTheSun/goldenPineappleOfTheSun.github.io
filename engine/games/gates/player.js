// Игрок: движение, прицеливание, оружие, гранаты, аптечки, ближний бой, инвентарь.
(function (G) {
  'use strict';
  const { rnd } = G;
  const C = (k) => Sprites.color(k);
  const P = G.PLAYER;

  /** Состояние забега — переживает смену комнат. */
  G.newState = () => ({
    room: 0, hp: P.hp, weapons: ['pistol'], cur: 0, medkits: P.start.medkits, grenades: P.start.grenades,
    ammo: { light: P.start.light, rifle: P.start.rifle, shell: P.start.shell },
    effects: { poison: 0, fire: 0, ice: 0 }, kills: 0, time: 0,
  });

  G.addAmmo = (type, n) => {
    const st = G.state, add = Math.min(n, G.AMMO[type].max - st.ammo[type]);
    st.ammo[type] += add;
    return add;
  };
  /** Взять оружие. Если места нет — заменяет то, что в руках. Возвращает выброшенное. */
  G.takeWeapon = (id) => {
    const st = G.state;
    if (st.weapons.includes(id)) return null;
    if (st.weapons.length < G.WEAPON_SLOTS) { st.weapons.push(id); st.cur = st.weapons.length - 1; return null; }
    const old = st.weapons[st.cur];
    st.weapons[st.cur] = id;
    return old;
  };

  G.spawnPlayer = (x) => {
    const st = G.state;
    const player = (G.player = G.game.add({
      name: 'player', tags: ['player'], sprite: 'gunnerBody', x, y: -0.7, z: 2, scale: 1.25,
      body: { fixedRotation: true, friction: 0, frictionStatic: 0, chamfer: 0.05, density: 1.5, collisionFilter: structuredClone(G.MASK.player) },
      ko: false, crouching: false, aim: 0, fireCd: 0, meleeCd: 0, meleeT: 0, inv: 0, hurtT: 0, coyote: 0, jumpBuf: 0, kick: 0,
      wasGrounded: true, aimingGrenade: false, muzzleT: 0, near: null, warnT: 0,

      shoulder() { return { x: this.x, y: this.y + (this.crouching ? 0.13 : -0.12) }; },
      weapon() { return G.WEAPONS[st.weapons[st.cur]]; },

      update(dt, g) {
        G.platformMask(this, dt);
        if (this.ko) { this.vx *= 0.9; return; }
        const inp = g.input, m = G.mouse;
        for (const k of ['fireCd', 'meleeCd', 'meleeT', 'inv', 'hurtT', 'jumpBuf', 'muzzleT', 'warnT']) this[k] -= dt;
        this.kick *= Math.exp(-14 * dt);

        // --- движение ---
        this.crouching = this.grounded && inp.down('KeyS', 'ArrowDown');
        const dir = this.hurtT > 0 ? 0 : inp.axis(['KeyA', 'ArrowLeft'], ['KeyD', 'ArrowRight']);
        if (this.hurtT <= 0) {
          const dv = dir * (this.crouching ? P.crouchSpeed : P.speed) - this.vx;
          this.vx += Math.sign(dv) * Math.min(Math.abs(dv), (this.grounded ? 55 : 32) * dt);
        }
        this.coyote = this.grounded ? 0.1 : this.coyote - dt;
        if (inp.pressed('Space', 'KeyW', 'ArrowUp')) this.jumpBuf = 0.1;
        if (this.jumpBuf > 0 && this.coyote > 0) {
          this.jumpBuf = 0; this.coyote = 0;
          if (this.crouching && this.onPlatform) this.dropT = 0.25;
          else { this.vy = -P.jump; this.jumped = true; this.play('jump', { restart: true }); G.sound.play('jump'); }
        }
        if (this.jumped && this.vy < -4 && !inp.down('Space', 'KeyW', 'ArrowUp')) this.vy = -4;
        if (this.vy >= 0) this.jumped = false;

        // --- прицел ---
        const s = this.shoulder();
        this.aim = Math.atan2(inp.mouse.y - s.y, inp.mouse.x - s.x);
        this.flip = Math.abs(this.aim) > Math.PI / 2;

        // --- выбор оружия ---
        for (let i = 0; i < G.WEAPON_SLOTS; i++) if (inp.pressed('Digit' + (i + 1)) && st.weapons[i]) st.cur = i;
        if (m.wheel) { st.cur = (st.cur + Math.sign(m.wheel) + st.weapons.length) % st.weapons.length; m.wheel = 0; }

        // --- граната: зажать — показать траекторию, отпустить — бросить ---
        const wantG = m.right || inp.down('KeyG');
        if (wantG && st.grenades > 0) this.aimingGrenade = true;
        else if (this.aimingGrenade) {
          this.aimingGrenade = false;
          st.grenades--;
          G.throwGrenade(s.x, s.y - 0.15, G.throwVelocity(s.x, s.y - 0.15, inp.mouse.x, inp.mouse.y), { ...st.effects });
          this.meleeT = 0.12; G.sound.play('swing');
        }

        // --- стрельба / ближний бой ---
        if (inp.pressed('KeyF', 'KeyV')) this.melee(s);
        if (m.left && !this.aimingGrenade && this.fireCd <= 0 && this.meleeT <= 0) this.fire(s);

        if (inp.pressed('KeyH', 'KeyQ')) this.heal();
        this.pickup(inp.pressed('KeyE'));

        // --- анимация ---
        const now = this.sprite.animName, busy = !this.sprite.finished;
        if (now === 'hurt' && busy && this.hurtT > 0) { /* доигрываем */ }
        else if (!this.grounded) this.play('jump');
        else if (this.crouching) { if (now !== 'crouch') this.play('crouch'); }
        else if (!this.wasGrounded) this.play('land', { restart: true });
        else if (Math.abs(this.vx) > 0.6) this.play('run');
        else if (now !== 'land' || !busy) this.play('idle');
        this.sprite.speed = this.sprite.animName === 'run' ? Math.max(0.6, Math.abs(this.vx) / P.speed) : 1;
        this.wasGrounded = this.grounded;
      },

      fire(s) {
        const w = this.weapon();
        if (st.ammo[w.ammo] <= 0) {
          this.fireCd = 0.3; G.sound.play('empty');
          if (this.warnT <= 0) { G.popup(this.x, this.y - 0.9, 'Нет патронов', 'red'); this.warnT = 1.2; }
          return;
        }
        st.ammo[w.ammo]--;
        this.fireCd = 1 / w.rate;
        this.kick = w.kick; this.muzzleT = 0.05;
        G.shake(w.kick * 0.5);
        G.sound.play(st.weapons[st.cur]);
        const fx = st.effects, color = fx.fire ? 'orange' : fx.ice ? 'sky' : fx.poison ? 'lime' : 'yellow';
        for (let i = 0; i < w.pellets; i++) {
          const a = this.aim + (rnd(-1, 1) * w.spread * Math.PI) / 180, v = w.speed * rnd(0.95, 1.05);
          G.shoot({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dmg: w.dmg, range: w.range * rnd(0.96, 1.04), color, effects: { ...fx }, pellets: w.pellets });
        }
        if (w === G.WEAPONS.shotgun && !this.grounded) this.vx -= Math.cos(this.aim) * 2.5;
      },

      melee(s) {
        if (this.meleeCd > 0) return;
        this.meleeCd = P.melee.cd; this.meleeT = 0.16;
        G.sound.play('swing');
        const d = this.flip ? -1 : 1, cx = this.x + d * P.melee.reach * 0.55;
        for (const e of G.game.findAll('enemy')) {
          if (!e.ko && G.overlap(e, cx, this.y, P.melee.reach, 1.5) && G.clearLine(s.x, s.y, e.x, e.y)) {
            G.hurtEnemy(e, P.melee.dmg, { fromX: this.x, x: e.x - d * e.bw / 2, y: s.y, kind: 'melee', back: d > 0 ? Math.PI : 0 });
            G.shake(0.1);
          }
        }
        for (const e of G.game.findAll('crate')) if (Math.abs(e.x - cx) < 1 && Math.abs(e.y - this.y) < 1) { e.damage(P.melee.dmg, this.x); if (!e.dead) e.setVelocity(d * 5, -3); }
      },

      heal() {
        const to = (P.hp * P.medkitTo) / 100;
        const no = st.medkits <= 0 ? 'Нет аптечек' : st.hp >= to ? 'Здоровье выше ' + P.medkitTo + ' %' : null;
        if (no) { G.popup(this.x, this.y - 0.9, no, 'mist'); return; }
        st.medkits--;
        G.popup(this.x, this.y - 0.9, '+' + Math.round(to - st.hp), 'lime');
        st.hp = to;
        G.burst(this.x, this.y, 14, 'lime', 3, { g: -5, life: 1.6 });
        G.sound.play('heal');
      },

      pickup(use) {
        this.near = null;
        for (const it of G.game.findAll('item')) {
          const d = Math.hypot(it.x - this.x, it.y - this.y);
          if (d > 1.15 || it.wait > 0) continue;
          let text = null;
          if (it.kind === 'ammo') { const n = G.addAmmo(it.data.type, it.data.n); if (n) text = '+' + n + ' ' + G.AMMO[it.data.type].name; }
          else if (it.kind === 'medkit') { if (st.medkits < P.medkits) { st.medkits++; text = '+ аптечка'; } }
          else if (it.kind === 'grenade') { if (st.grenades < P.grenades) { st.grenades++; text = '+ граната'; } }
          else if (it.kind === 'weapon') {
            const w = G.WEAPONS[it.data.id];
            if (st.weapons.includes(it.data.id)) { if (G.addAmmo(w.ammo, G.AMMO[w.ammo].pack)) text = '+ патроны'; }
            else if (use) {
              const old = G.takeWeapon(it.data.id);
              if (old) { G.dropItem('weapon', this.x, this.y - 0.3, { id: old }).wait = 0.6; }
              text = w.name; use = false;
            } else this.near = { text: 'E — взять: ' + w.name + (st.weapons.length >= G.WEAPON_SLOTS ? ' (вместо: ' + this.weapon().name + ')' : ''), x: it.x, y: it.y };
          }
          if (text) { G.popup(it.x, it.y - 0.6, text, 'yellow'); G.sound.play('pickup'); it.destroy(); }
        }
        const gate = G.room.gate;
        if (!this.near && G.room.cleared && Math.abs(this.x - gate.x) < 1 && this.y > -2) {
          this.near = { text: 'E — войти во врата', x: gate.x, y: -3 };
          if (use) G.wantExit = true;
        }
      },

      damage(n, fromX, kind) {
        if (this.ko || this.inv > 0 || G.room.leaving) return;
        st.hp -= n;
        this.inv = kind === 'arrow' ? 0.1 : 0.45;
        G.burst(this.x, this.y, 8, 'red', 5);
        G.popup(this.x, this.y - 0.8, '−' + n, 'red');
        G.sound.play('hurt'); G.shake(Math.min(0.35, n * 0.015)); G.redT = 0.35;
        if (n >= 15) { this.hurtT = 0.18; this.setVelocity((Math.sign(this.x - fromX) || 1) * 6, -4); this.play('hurt', { restart: true }); }
        if (st.hp <= 0) {
          st.hp = 0; this.ko = true; this.crouching = false; this.near = null; this.alpha = 0;
          G.corpse(this, 'gunner', Math.sign(this.x - fromX) || 1, 99);
          G.sound.play('die');
          G.over = 1.5;
        }
      },

      // руки и оружие поворачиваются за курсором — поэтому рисуются отдельно от спрайта
      draw(ctx) {
        if (this.ko) return;
        const t = ctx.getTransform(), M = Sprites.Mat;
        const s = this.shoulder(), sy = s.y - this.y;
        const push = this.meleeT > 0 ? 0.35 * Math.sin((Math.min(this.meleeT, 0.16) / 0.16) * Math.PI) : 0;
        const cs = Math.cos(this.aim), sn = Math.sin(this.aim), f = this.flip ? -1 : 1;
        // локально: X — вдоль ствола, Y — «вниз» оружия (зеркалится при взгляде влево)
        const m = M.mul([t.a, t.b, t.c, t.d, t.e, t.f], [cs, sn, -sn * f, cs * f, 0, sy]);
        const at = 0.34 + push - this.kick;
        const block = (x, y, w, h, r, c) => Sprites.drawBlock(ctx, m, x, y, w, h, [r, r, r, r], C(c), null);
        const w = this.weapon(), long = w.muzzle > 0.5;
        block(at * 0.55 + 0.08, 0.07, at + (long ? 0.3 : 0.12), 0.12, 0.06, '#33465a');
        if (st.grenades > 0 && this.aimingGrenade) {
          Sprites.drawPose(ctx, Sprites.get('grenade'), Sprites.restPose(Sprites.get('grenade')), M.mul(m, [1.1, 0, 0, 1.1, 0.42, -0.02]));
        } else {
          const def = Sprites.get(w.sprite);
          Sprites.drawPose(ctx, def, Sprites.restPose(def), M.mul(m, [1.1, 0, 0, 1.1, at, 0]));
          if (this.muzzleT > 0) { const x = at + w.muzzle * 1.1; block(x + 0.18, -0.05, 0.34, 0.2, 0.1, 'yellow'); block(x + 0.12, -0.05, 0.2, 0.12, 0.06, 'white'); }
        }
        if (long) block(at + 0.38, 0.04, 0.13, 0.11, 0.05, '#4f321d');
        block(at * 0.5, 0.03, at, 0.13, 0.065, '#4a6272');
        block(at, 0.03, 0.13, 0.12, 0.05, '#4f321d');
        if (push > 0.05) {
          ctx.setTransform(t.a, t.b, t.c, t.d, t.e, t.f);
          ctx.globalAlpha = push * 2; ctx.strokeStyle = C('white'); ctx.lineWidth = 0.09;
          ctx.beginPath(); ctx.arc(0, 0, 1.05, f > 0 ? -0.9 : Math.PI - 0.6, f > 0 ? 0.6 : Math.PI + 0.9); ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (this.aimingGrenade) this.drawArc(ctx, t, s);
      },

      drawArc(ctx, t, s) {
        const ms = G.game.input.mouse, v = G.throwVelocity(s.x, s.y - 0.15, ms.x, ms.y);
        ctx.setTransform(t.a, t.b, t.c, t.d, t.e, t.f);
        ctx.fillStyle = C('white');
        let x = s.x, y = s.y - 0.15, vy = v.vy;
        for (let i = 0; i < 90; i++) {
          vy += G.GRAVITY / 60; x += v.vx / 60; y += vy / 60;
          if (y > -0.1) break;
          if (i % 4 === 0) { ctx.globalAlpha = 0.85 - i / 130; ctx.fillRect(x - this.x - 0.04, y - this.y - 0.04, 0.08, 0.08); }
        }
        ctx.globalAlpha = 1;
      },
    }));
    return player;
  };
})(window.G);
