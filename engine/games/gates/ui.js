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
      const w = ctx.measureText(p.near.text).width + 22, x = Math.max(8, Math.min(W - w - 8, s.x - w / 2)), y = s.y - 112;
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
    const T = G.THROWN[st.thrown.kind];
    icon(ctx, T.sprite, 172, y0 + 56, 76, dpr, st.thrown.n ? 1 : 0.25);
    text(ctx, st.thrown.n + '/' + T.max, 188, y0 + 62, 16, st.thrown.n ? 'white' : 'red');
    text(ctx, 'G', 226, y0 + 62, 13, 'mist');

    // --- золото ---
    ctx.font = 'bold 20px ' + FONT;
    const gw = ctx.measureText(String(st.gold)).width + 48;
    panel(ctx, 14, 12, gw, 34, 10, 'ink', 0.8); icon(ctx, 'coin', 32, 29, 50, dpr); text(ctx, String(st.gold), 48, 36, 20, 'yellow');

    // --- оружие и все патроны (справа внизу) ---
    const pw = 292, x0 = W - 14 - pw, wy = x0 < 296 ? y0 - 86 : y0; // узкое окно: в два ряда
    panel(ctx, x0, wy, pw, 78, 14, 'ink', 0.85);
    const w = p.weapon();
    panel(ctx, x0 + 10, wy + 10, 124, 40, 8, 'mist');
    icon(ctx, w.sprite, x0 + 72 - (w.muzzle > 0.5 ? 9 : 4), wy + 32, w.muzzle > 0.5 ? 78 : 94, dpr);
    text(ctx, w.name, x0 + 72, wy + 67, 12, 'paper', 'center');
    let ax = x0 + 158;
    for (const type in G.AMMO) {
      const on = type === w.ammo, n = st.ammo[type];
      icon(ctx, G.AMMO[type].sprite, ax, wy + 26, on ? 58 : 44, dpr, on ? 1 : 0.55);
      text(ctx, String(n), ax, wy + 58, on ? 20 : 15, on ? (n === 0 ? 'red' : n < G.AMMO[type].pack / 2 ? 'orange' : 'white') : 'mist', 'center');
      text(ctx, '/' + G.ammoMax(type), ax, wy + 71, 11, 'mist', 'center', false);
      ax += 48;
    }

    // --- эффекты ---
    let ex = 14;
    const tags = [];
    if (p.poison) tags.push(['Отравлен ' + Math.ceil(p.poison.t) + ' с', 'lime']);
    if (p.burn) tags.push(['Горишь', 'orange']);
    for (const id in st.effects) if (st.effects[id]) tags.push([G.EFFECTS[id].name + ' ' + 'I'.repeat(st.effects[id]), G.EFFECTS[id].color]);
    for (const id in st.perks) if (st.perks[id]) tags.push([G.PERKS[id].name + (G.PERKS[id].max > 1 ? ' ' + 'I'.repeat(st.perks[id]) : ''), 'mist']);
    for (const [s, color] of tags) {
      ctx.font = 'bold 14px ' + FONT;
      const w = ctx.measureText(s).width + 34;
      panel(ctx, ex, y0 - 36, w, 28, 9, 'ink', 0.82); panel(ctx, ex + 9, y0 - 28, 12, 12, 4, color);
      text(ctx, s, ex + 27, y0 - 17, 14, 'paper'); ex += w + 6;
    }

    // --- комната и число врагов; здоровье противников намеренно не показывается ---
    const left = G.game.findAll('enemy').filter((e) => !e.ko);
    if (st.room > 0) {
      const s = (G.room.secret ? G.room.name : st.room + ' / ' + G.ROOMS.length + '  ' + G.room.name) + (left.length ? '   ·   врагов: ' + left.length : '   ·   врата открыты →');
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
    G.mouse.left = G.mouse.right = false;
    G.game.paused = false;
  };
  G.overlayOpen = () => !el.hidden;
  const onGo = (e, fn) => { if (e.code === 'Enter' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); fn(); } };

  const KEYS = `<div class="keys">
    <kbd>A D / ← →</kbd><span>бег</span>
    <kbd>Пробел / W</kbd><span>прыжок</span>
    <kbd>S</kbd><span>присесть за укрытием, S + Пробел — спрыгнуть с платформы</span>
    <kbd>ЛКМ</kbd><span>стрелять, мышь — прицел</span>
    <kbd>ПКМ / G</kbd><span>граната или коктейль: зажать — траектория, отпустить — бросок</span>
    <kbd>F</kbd><span>удар вблизи, патроны не нужны</span>
    <kbd>H</kbd><span>аптечка: лечит до 80 %, снимает яд и огонь</span>
    <kbd>E</kbd><span>сменить оружие, войти во врата</span>
    <kbd>Esc / M</kbd><span>пауза / звук</span>
  </div>`;

  G.showMenu = () => {
    const go = () => { G.sound.unlock(); G.hideOverlay(); G.newGame(); };
    show(`<h1>Врата</h1><p>За вратами двенадцать комнат, и у каждой свои хозяева. Собирай золото, смотри под ноги: плиты на полу запускают ловушки.</p>${KEYS}<button class="go">Начать</button>`, (e) => onGo(e, go));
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

  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

  /** Бесплатные припасы: три карточки разных видов, берётся одна. */
  function supplies() {
    const st = G.state, pool = [], now = G.WEAPONS[st.weapon], type = now.ammo;
    const n = Math.min(G.ammoMax(type) - st.ammo[type], Math.round(G.AMMO[type].pack * 2.2));
    if (n > 0) pool.push({ title: 'Патроны', icon: G.AMMO[type].sprite, scale: 150, text: `+${n} ${G.AMMO[type].name}`, take: () => G.addAmmo(type, n) });
    if (st.medkits < G.PLAYER.medkits) pool.push({ title: 'Аптечка', icon: 'medkit', scale: 150, text: `Сейчас ${st.medkits} из ${G.PLAYER.medkits}`, take: () => st.medkits++ });
    const id = pick(Object.keys(G.WEAPONS).filter((x) => x !== st.weapon)), w = G.WEAPONS[id];
    pool.push({ title: w.name, icon: w.sprite, scale: w.muzzle > 0.5 ? 100 : 140, text: `${w.text} Заменит: ${now.name}`, take: () => { G.takeWeapon(id); G.addAmmo(w.ammo, G.AMMO[w.ammo].pack * 2); } });
    const kind = pick(['grenade', 'molotov']), T = G.THROWN[kind], other = st.thrown.kind !== kind && st.thrown.n > 0;
    if (other || st.thrown.n < T.max) pool.push({ title: T.name, icon: T.sprite, scale: 190, text: T.text + (other ? `. Заменит: ${G.THROWN[st.thrown.kind].name.toLowerCase()}` : ''), take: () => G.takeThrown(kind, 2) });
    return shuffle(pool).slice(0, 3);
  }

  /** Улучшения за золото: эффекты оружия и пассивные умения. */
  function upgrades() {
    const st = G.state, out = [];
    for (const [book, have, max] of [[G.EFFECTS, st.effects, () => G.EFFECT_MAX], [G.PERKS, st.perks, (q) => q.max]])
      for (const id in book) if (have[id] < max(book[id])) out.push({ id, have, name: book[id].name, color: book[id].color || 'mist', max: max(book[id]), book });
    return shuffle(out).slice(0, 4);
  }

  G.showReward = (done) => {
    const st = G.state, free = supplies(), goods = upgrades(), bought = new Set();
    let chosen = -1;
    const buy = (i) => {
      const u = goods[i];
      if (!u || bought.has(i) || st.gold < G.PRICE(u.have[u.id])) return;
      st.gold -= G.PRICE(u.have[u.id]); u.have[u.id]++; st.threat++; bought.add(i);
      G.sound.play('coin'); draw();
    };
    const choose = (i) => { if (free[i]) { chosen = i; G.sound.play('plate'); draw(); } };
    const leave = () => { if (chosen < 0) return; free[chosen].take(); G.sound.play('pickup'); G.hideOverlay(); done(); };
    const pc = (k) => Math.round(k * st.threat * 100);

    function draw() {
      const focus = document.activeElement && document.activeElement.dataset.k;
      show(`<h2>Комната пройдена</h2>
        <p>Припасы: возьми что-то одно</p>
        <div class="cards">${free.map((c, i) => `<button class="card${i === chosen ? ' on' : ''}" data-k="f${i}" aria-pressed="${i === chosen}"><canvas width="300" height="150"></canvas><b>${c.title}</b><span>${c.text}</span><kbd>${i + 1}</kbd></button>`).join('')}</div>
        <p>Улучшения. У тебя золота: <strong class="gold">${st.gold}</strong></p>
        <div class="cards">${goods.map((u, i) => {
          const got = bought.has(i), l = u.have[u.id] - (got ? 1 : 0), price = G.PRICE(l), poor = !got && st.gold < price;
          return `<button class="card up${got ? ' got' : ''}" data-k="u${i}" ${got || poor ? 'disabled' : ''}><b><i style="background:${C(u.color)}"></i>${u.name}${u.max > 1 ? ' ' + 'I'.repeat(l + 1) : ''}</b><span>${u.book[u.id].text(l)}</span><kbd>${got ? 'куплено' : i + 4 + ' · ' + price + ' монет'}</kbd></button>`;
        }).join('')}</div>
        <p class="threat">Каждая покупка усиливает противников: +${Math.round(G.THREAT.hp * 100)} % здоровья и +${Math.round(G.THREAT.dmg * 100)} % урона. Сейчас: +${pc(G.THREAT.hp)} % и +${pc(G.THREAT.dmg)} %.</p>
        <button class="go" data-k="go" ${chosen < 0 ? 'disabled' : ''}>${chosen < 0 ? 'Сначала возьми припасы' : 'Дальше'}</button>`, (e) => {
        const m = /^(?:Digit|Numpad)([1-7])$/.exec(e.code);
        if (m) { if (m[1] <= 3) choose(m[1] - 1); else buy(m[1] - 4); } else onGo(e, leave);
      });
      el.querySelectorAll('.card').forEach((b) => { b.onclick = () => (b.dataset.k[0] === 'f' ? choose : buy)(+b.dataset.k.slice(1)); });
      el.querySelectorAll('.card canvas').forEach((cv, i) => { const c = free[i]; icon(cv.getContext('2d'), c.icon, c.scale === 100 ? 132 : 146, 78, c.scale * 1.6, 1); });
      el.querySelector('.go').onclick = leave;
      if (focus) { const f = el.querySelector(`[data-k="${focus}"]`); if (f) f.focus(); }
    }
    draw();
  };
})(window.G);
