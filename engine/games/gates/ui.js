// Интерфейс: HUD на канвасе, меню и карточки наград — в DOM.
(function (G) {
  'use strict';
  const C = (k) => Sprites.color(k);
  const el = document.getElementById('overlay');
  const FONT = 'system-ui, sans-serif';

  function icon(ctx, id, x, y, scale, dpr, alpha) {
    const def = Sprites.get(id);
    Sprites.drawPose(ctx, def, Sprites.restPose(def), [scale * dpr, 0, 0, scale * dpr, x * dpr, y * dpr], { alpha: alpha === undefined ? 1 : alpha });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function panel(ctx, x, y, w, h, r, color, a) {
    ctx.globalAlpha = a === undefined ? 1 : a; ctx.fillStyle = C(color);
    Sprites.roundRectPath(ctx, x, y, w, h, [r, r, r, r]); ctx.fill(); ctx.globalAlpha = 1;
  }
  function text(ctx, s, x, y, size, color, align, bold) {
    ctx.font = (bold === false ? '' : 'bold ') + size + 'px ' + FONT;
    ctx.textAlign = align || 'left'; ctx.fillStyle = C(color || 'paper'); ctx.fillText(s, x, y);
  }

  G.banner = (s, sub) => { G.bannerText = s; G.bannerSub = sub || ''; G.bannerT = 2.6; };

  G.drawHud = (ctx, g) => {
    const st = G.state, p = G.player, dpr = g.dpr, W = g.viewW, H = g.viewH;
    if (!st || !p) return;

    if (G.redT > 0) { ctx.globalAlpha = G.redT * 0.6; ctx.fillStyle = C('red'); ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }

    // --- всплывающие надписи ---
    for (const q of G.popups) {
      const s = g.worldToScreen(q.x, q.y - q.t * 0.8);
      ctx.globalAlpha = Math.min(1, (1.1 - q.t) * 3);
      text(ctx, q.text, s.x + 1, s.y + 1, 17, 'ink', 'center'); text(ctx, q.text, s.x, s.y, 17, q.color, 'center');
    }
    ctx.globalAlpha = 1;
    if (p.near) {
      const s = g.worldToScreen(p.near.x, p.near.y);
      ctx.font = 'bold 15px ' + FONT;
      const w = ctx.measureText(p.near.text).width + 22, x = Math.max(8, Math.min(W - w - 8, s.x - w / 2)), y = s.y - 62;
      panel(ctx, x, y, w, 30, 9, 'ink', 0.88); text(ctx, p.near.text, x + 11, y + 20, 15, 'yellow');
    }

    // --- здоровье, аптечки, гранаты (слева внизу) ---
    const y0 = H - 92;
    panel(ctx, 14, y0, 268, 78, 14, 'ink', 0.82);
    panel(ctx, 26, y0 + 12, 244, 24, 7, 'shade');
    const k = st.hp / G.PLAYER.hp;
    if (k > 0) panel(ctx, 26, y0 + 12, Math.max(8, 244 * k), 24, 7, k > 0.5 ? 'green' : k > 0.25 ? 'yellowDark' : 'red');
    ctx.fillStyle = C('white'); ctx.globalAlpha = 0.5; ctx.fillRect(26 + (244 * G.PLAYER.medkitTo) / 100, y0 + 12, 2, 24); ctx.globalAlpha = 1;
    text(ctx, Math.ceil(st.hp) + ' / ' + G.PLAYER.hp, 148, y0 + 30, 15, 'white', 'center');
    for (let i = 0; i < G.PLAYER.medkits; i++) icon(ctx, 'medkit', 42 + i * 30, y0 + 55, 52, dpr, i < st.medkits ? 1 : 0.2);
    text(ctx, 'H', 122, y0 + 62, 13, 'mist');
    icon(ctx, 'grenade', 172, y0 + 56, 76, dpr, st.grenades ? 1 : 0.25);
    text(ctx, st.grenades + '/' + G.PLAYER.grenades, 188, y0 + 62, 16, st.grenades ? 'white' : 'red');
    text(ctx, 'G', 226, y0 + 62, 13, 'mist');

    // --- оружие (справа внизу) ---
    const sw = 118, x0 = W - 14 - G.WEAPON_SLOTS * (sw + 8) + 8;
    const wy = x0 < 296 ? y0 - 86 : y0; // узкое окно: в два ряда
    for (let i = 0; i < G.WEAPON_SLOTS; i++) {
      const id = st.weapons[i], x = x0 + i * (sw + 8), on = i === st.cur;
      panel(ctx, x, wy, sw, 78, 14, 'ink', on ? 0.95 : 0.7);
      if (id) panel(ctx, x + 22, wy + 7, sw - 29, 38, 8, on ? 'mist' : 'stone', on ? 1 : 0.7);
      if (on) panel(ctx, x + 14, wy + 73, sw - 28, 3, 1.5, 'yellow');
      text(ctx, String(i + 1), x + 10, wy + 20, 13, 'mist');
      if (!id) { text(ctx, 'пусто', x + sw / 2, wy + 45, 13, 'stone', 'center', false); continue; }
      const w = G.WEAPONS[id], n = st.ammo[w.ammo];
      icon(ctx, w.sprite, x + sw / 2 - (w.muzzle > 0.5 ? 7 : 2), wy + 28, w.muzzle > 0.5 ? 70 : 84, dpr, on ? 1 : 0.6);
      icon(ctx, G.AMMO[w.ammo].sprite, x + 24, wy + 57, 42, dpr);
      text(ctx, String(n), x + 42, wy + 64, 18, n === 0 ? 'red' : n < G.AMMO[w.ammo].pack / 2 ? 'orange' : 'white');
      text(ctx, '/' + G.AMMO[w.ammo].max, x + 44 + String(n).length * 11, wy + 64, 12, 'mist', 'left', false);
    }

    // --- эффекты ---
    let ex = 14;
    for (const id in st.effects) {
      const l = st.effects[id];
      if (!l) continue;
      const s = G.EFFECTS[id].name + ' ' + 'I'.repeat(l);
      ctx.font = 'bold 14px ' + FONT;
      const w = ctx.measureText(s).width + 34;
      panel(ctx, ex, y0 - 36, w, 28, 9, 'ink', 0.82); panel(ctx, ex + 9, y0 - 28, 12, 12, 4, G.EFFECTS[id].color);
      text(ctx, s, ex + 27, y0 - 17, 14, 'paper'); ex += w + 6;
    }

    // --- комната и число врагов; здоровье противников намеренно не показывается ---
    const left = G.game.findAll('enemy').filter((e) => !e.ko);
    if (st.room > 0) {
      const s = 'Комната ' + st.room + ' / ' + G.ROOMS.length + (left.length ? '   ·   врагов: ' + left.length : '   ·   врата открыты →');
      ctx.font = 'bold 15px ' + FONT;
      const w = ctx.measureText(s).width + 28;
      panel(ctx, W / 2 - w / 2, 12, w, 32, 10, 'ink', 0.75); text(ctx, s, W / 2, 33, 15, left.length ? 'paper' : 'lime', 'center');
    }
    if (G.sound.muted) text(ctx, 'звук выключен (M)', W - 16, 30, 13, 'paper', 'right');
    // стрелки к последним врагам за экраном
    if (left.length && left.length <= 3) for (const e of left) {
      const s = g.worldToScreen(e.x, e.y);
      if (s.x > 0 && s.x < W) continue;
      const r = s.x > 0, ax = r ? W - 26 : 26, ay = Math.max(70, Math.min(H - 190, s.y));
      panel(ctx, ax - 16, ay - 16, 32, 32, 10, 'red', 0.85); text(ctx, r ? '→' : '←', ax, ay + 7, 20, 'white', 'center');
    }

    if (G.bannerT > 0) {
      ctx.globalAlpha = Math.min(1, G.bannerT);
      for (const [o, c] of [[2, 'ink'], [0, 'white']]) {
        text(ctx, G.bannerText, W / 2 + o, H * 0.24 + o, 40, c, 'center');
        text(ctx, G.bannerSub, W / 2 + o / 2, H * 0.24 + 32 + o / 2, 18, c, 'center');
      }
      ctx.globalAlpha = 1;
    }
    if (st.room === 0) {
      const lines = [['A D — бег   ·   Пробел — прыжок   ·   S — присесть', 0], ['мышь — прицел и стрельба   ·   F — удар вблизи', 1], ['G или правая кнопка — граната: зажми и отпусти', 2]];
      for (const [s, i] of lines) { text(ctx, s, W / 2 + 1, 41 + i * 26, 17, 'ink', 'center'); text(ctx, s, W / 2, 40 + i * 26, 17, 'white', 'center'); }
    }

    // --- прицел: красный, если цель дальше дальности оружия ---
    if (!g.paused && !p.ko) {
      const m = g.input.mouse, s = p.shoulder(), far = Math.hypot(m.x - s.x, m.y - s.y) > p.weapon().range;
      ctx.strokeStyle = C('ink'); ctx.lineWidth = 5; cross(ctx, m.sx, m.sy); ctx.strokeStyle = C(far ? 'red' : 'white'); ctx.lineWidth = 2; cross(ctx, m.sx, m.sy);
      if (far) {
        text(ctx, 'далеко', m.sx + 1, m.sy + 31, 12, 'ink', 'center'); text(ctx, 'далеко', m.sx, m.sy + 30, 12, 'white', 'center');
        const a = Math.atan2(m.y - s.y, m.x - s.x), q = g.worldToScreen(s.x + Math.cos(a) * p.weapon().range, s.y + Math.sin(a) * p.weapon().range);
        panel(ctx, q.x - 3, q.y - 3, 6, 6, 3, 'white', 0.8);
      }
    }
  };
  function cross(ctx, x, y) {
    ctx.beginPath();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.moveTo(x + a * 5, y + b * 5); ctx.lineTo(x + a * 13, y + b * 13); }
    ctx.stroke();
  }

  // ---------------- окна ----------------
  let keyHandler = null;
  addEventListener('keydown', (e) => { if (keyHandler && !e.repeat) keyHandler(e); });
  function show(html, onKey) {
    G.game.paused = true;
    el.innerHTML = html; el.hidden = false; keyHandler = onKey || null;
  }
  G.hideOverlay = () => {
    el.hidden = true; el.innerHTML = ''; keyHandler = null;
    if (document.activeElement) document.activeElement.blur();
    const inp = G.game.input;
    inp._endStep();                       // нажатия, накопленные во время паузы, не нужны
    G.mouse.left = G.mouse.right = false; G.mouse.wheel = 0;
    G.game.paused = false;
  };
  G.overlayOpen = () => !el.hidden;
  const onGo = (e, fn) => { if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); fn(); } };

  const KEYS = `<div class="keys">
    <kbd>A D / ← →</kbd><span>бег</span>
    <kbd>Пробел / W</kbd><span>прыжок</span>
    <kbd>S</kbd><span>присесть за укрытием, S + Пробел — спрыгнуть с платформы</span>
    <kbd>ЛКМ</kbd><span>стрелять, мышь — прицел</span>
    <kbd>1–3 / колесо</kbd><span>сменить оружие</span>
    <kbd>ПКМ / G</kbd><span>граната: зажать — траектория, отпустить — бросок</span>
    <kbd>F</kbd><span>удар вблизи, патроны не нужны</span>
    <kbd>H</kbd><span>аптечка, лечит до 80 %</span>
    <kbd>E</kbd><span>взять оружие, войти во врата</span>
    <kbd>Esc / M</kbd><span>пауза / звук</span>
  </div>`;

  G.showMenu = () => {
    const go = () => { G.sound.unlock(); G.hideOverlay(); G.newGame(); };
    show(`<h1>Врата</h1><p>За вратами десять комнат, полных орков, гоблинов и эльфов. У тебя пистолет, горсть патронов и дурные предчувствия.</p>${KEYS}<button class="go">Начать</button>`, (e) => onGo(e, go));
    el.querySelector('.go').onclick = go;
  };
  G.showPause = () => {
    const go = () => G.hideOverlay();
    show(`<h2>Пауза</h2>${KEYS}<button class="go">Продолжить</button>`, (e) => { if (e.code === 'Escape') { e.stopImmediatePropagation(); go(); } else onGo(e, go); });
    el.querySelector('.go').onclick = go;
  };
  G.showEnd = (win) => {
    const st = G.state, t = Math.round(st.time), go = () => { G.hideOverlay(); G.newGame(); };
    if (win) G.sound.play('win');
    show(`<h1>${win ? 'Врата закрыты' : 'Ты погиб'}</h1>
      <p class="stats">${win ? 'Все комнаты пройдены.' : 'Комната ' + st.room + ' из ' + G.ROOMS.length + '.'} Повержено противников: ${st.kills}. Время: ${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}.</p>
      <button class="go">Начать заново</button>`, (e) => onGo(e, go));
    el.querySelector('.go').onclick = go;
  };

  /** Награда за комнату: три карточки из разных видов. */
  function rewardPool() {
    const st = G.state, pick = (a) => a[Math.floor(Math.random() * a.length)], pool = [];
    const types = [...new Set(st.weapons.map((w) => G.WEAPONS[w].ammo))];
    const packs = types.map((t) => [t, Math.min(G.AMMO[t].max - st.ammo[t], Math.round(G.AMMO[t].pack * 2.2))]);
    if (packs.some((q) => q[1] > 0)) pool.push({ title: 'Патроны', icon: G.AMMO[types[0]].sprite, scale: 150, text: packs.map(([t, n]) => `+${n} ${G.AMMO[t].name}`).join('<br>'), take: () => packs.forEach(([t, n]) => G.addAmmo(t, n)) });
    if (st.medkits < G.PLAYER.medkits) pool.push({ title: 'Аптечка', icon: 'medkit', scale: 150, text: `Лечит до ${G.PLAYER.medkitTo} %. Сейчас ${st.medkits} из ${G.PLAYER.medkits}`, take: () => st.medkits++ });
    const id = pick(Object.keys(G.WEAPONS).filter((w) => !st.weapons.includes(w))), w = G.WEAPONS[id];
    const full = st.weapons.length >= G.WEAPON_SLOTS;
    pool.push({ title: w.name, icon: w.sprite, scale: w.muzzle > 0.5 ? 100 : 140, text: w.text + (full ? `<br>Заменит: ${G.WEAPONS[st.weapons[st.cur]].name}` : ''), take: () => { G.takeWeapon(id); G.addAmmo(w.ammo, G.AMMO[w.ammo].pack * 2); } });
    if (st.grenades < G.PLAYER.grenades) pool.push({ title: 'Гранаты', icon: 'grenade', scale: 190, text: 'Полный запас. Ломают укрытия и сбивают щит', take: () => { st.grenades = G.PLAYER.grenades; } });
    const free = Object.keys(G.EFFECTS).filter((x) => st.effects[x] < G.EFFECT_MAX).sort(() => Math.random() - 0.5);
    const effects = free.map((x) => ({ title: G.EFFECTS[x].name + ' ' + 'I'.repeat(st.effects[x] + 1), color: G.EFFECTS[x].color, text: G.EFFECTS[x].text(st.effects[x]), take: () => st.effects[x]++ }));
    pool.sort(() => Math.random() - 0.5);
    // особый эффект есть в наборе почти всегда
    const out = effects.length && Math.random() < 0.85 ? [effects.shift()] : [];
    while (out.length < 3 && pool.length) out.push(pool.shift());
    while (out.length < 3 && effects.length) out.push(effects.shift());
    return out.sort(() => Math.random() - 0.5);
  }
  G.showReward = (done) => {
    const cards = rewardPool();
    const choose = (i) => { if (!cards[i]) return; cards[i].take(); G.sound.play('pickup'); G.hideOverlay(); done(); };
    show(`<h2>Комната пройдена. Выбери одно</h2><div class="cards">${cards.map((c, i) => `<button class="card"><canvas width="300" height="180"></canvas><b>${c.title}</b><span>${c.text}</span><kbd>${i + 1}</kbd></button>`).join('')}</div>`,
      (e) => { const m = /^(?:Digit|Numpad)([1-3])$/.exec(e.code); if (m) choose(m[1] - 1); });
    el.querySelectorAll('.card').forEach((b, i) => {
      b.onclick = () => choose(i);
      const c = cards[i], ctx = b.querySelector('canvas').getContext('2d');
      if (c.icon) icon(ctx, c.icon, c.scale === 100 ? 132 : 146, 92, c.scale * 1.7, 1);
      else for (const [x, y, s, a] of [[150, 95, 90, 1], [90, 60, 34, 0.7], [214, 130, 42, 0.7], [205, 48, 26, 0.5], [92, 134, 22, 0.5]]) { ctx.setTransform(1, 0, 0, 1, 0, 0); panel(ctx, x - s / 2, y - s / 2, s, s, s * 0.25, c.color, a); }
    });
  };
})(window.G);
