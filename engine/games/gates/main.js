// Запуск, ход забега, камера.
(async function (G) {
  'use strict';
  Sprites.basePath = '../../sprites/';
  await Sprites.load(['gunner', 'orc', 'goblin', 'elf', 'elfHunter', 'spearKnight', 'gate', 'crate', 'barricade', 'stoneWall',
    'gunPistol', 'gunSmg', 'gunRifle', 'gunShotgun', 'grenade', 'ammoLight', 'ammoRifle', 'ammoShell', 'medkit',
    'skeleton', 'zombie', 'lich', 'molotov', 'dartTrap', 'axeTrap', 'coin']);
  G.deriveSprites();

  const game = (G.game = Engine.create({ canvas: '#game', ppm: 64, gravity: G.GRAVITY, background: '#4a3f63' }));

  // --- мышь: движок не различает кнопки, поэтому состояние своё ---
  const mouse = (G.mouse = { left: false, right: false });
  const set = (e, v) => { if (e.button === 0) mouse.left = v; if (e.button === 2) mouse.right = v; };
  game.canvas.addEventListener('mousedown', (e) => set(e, true));
  addEventListener('mouseup', (e) => set(e, false));
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('blur', () => { mouse.left = mouse.right = false; if (G.state && !G.player.ko && !G.overlayOpen()) G.showPause(); });
  addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'KeyM') G.sound.toggle();
    if (e.code === 'Escape' && G.state && !G.player.ko && !G.overlayOpen()) { e.stopImmediatePropagation(); G.showPause(); }
  }, true);

  // --- комнаты ---
  /** Свободное место на полу, подальше от игрока, плит и блоков. */
  function freeSpot(room) {
    const busy = [...game.findAll('plate').map((p) => [p.x, 0.9]), ...room.L.block.map(([x, w]) => [x, w / 2 + 0.7]), ...room.L.wall.concat(room.L.bar).map((x) => [x, 0.9])];
    for (let i = 0; i < 40; i++) { const x = G.rnd(12, room.w - 4); if (!busy.some(([a, d]) => Math.abs(a - x) < d)) return x; }
    return room.w - 5;
  }
  /** secret — подземелье, куда падают через обвал; номер комнаты при этом не меняется. */
  G.enterRoom = (n, secret) => {
    const st = G.state;
    st.room = n;
    G.clearRoom();
    G.rain.length = 0;
    const R = secret ? G.SECRET : n ? G.ROOMS[n - 1] : { layout: 'start', theme: 'forest', foes: {} };
    const room = G.buildRoom(R.layout, R.theme);
    room.secret = !!secret; room.name = R.name || '';
    G.bossHp = R.hp || 1;
    G.wantExit = false; G.over = 0; G.redT = 0; G.shakeAmt = 0;
    G.platforms = game.findAll('platform');
    G.makeFx();
    G.spawnPlayer(secret ? 4.5 : n ? 2.2 : 5);
    if (secret) G.player.teleport(4.5, -9);

    // расставить противников: орки внизу, эльфы повыше
    const spots = room.L.foes.slice().sort(() => Math.random() - 0.5);
    const take = (score) => { spots.sort((a, b) => score(b) - score(a)); return spots.shift(); };
    const order = { lich: 0, knight: 0, hunter: 1, elf: 2, orc: 3, zombie: 4, skeleton: 5, goblin: 6 };
    const crowd = 1 + G.PERKS.luck.crowd * st.perks.luck; // «Жажда золота» приводит больше врагов
    for (const type of Object.keys(R.foes).sort((a, b) => order[a] - order[b])) {
      const count = G.ENEMIES[type].boss ? R.foes[type] : Math.ceil(R.foes[type] * crowd);
      for (let i = 0; i < count; i++) {
        const s = take(type === 'elf' ? (q) => q[1] : ['orc', 'knight', 'zombie', 'lich'].includes(type) ? (q) => -q[1] : () => 0) || [freeSpot(room), 0];
        G.spawnFoe(type, s[0], s[1]);
      }
    }
    if (n) {
      G.placeLoot(R.find);
      if (secret) { for (let i = 0; i < 4; i++) G.dropItem('coin', 12 + i * 0.7, -2.8); G.dropItem('medkit', 21, -1.4); G.dropItem('molotov', 5, -0.4, { n: 2 }); }
      const boss = ['knight', 'hunter', 'lich'].filter((b) => R.foes[b]).map((b) => G.ENEMIES[b].name);
      G.banner(R.name, secret ? 'Здесь есть чем поживиться' : boss.length ? 'Мини-босс: ' + boss.join(' и ') : R.find ? 'Где-то здесь спрятано оружие' : '');
      G.sound.play('gate');
    } else {
      G.dropItem('ammo', 11, -2.8, { type: 'light', n: 16 });
      G.banner('Врата', 'Дойди до врат и войди');
    }
    game.camera.follow(G.player, { lerp: 7, offset: [0, -1.2] });
    fitCamera();
  };
  G.newGame = () => { G.state = G.newState(); G.enterRoom(0); };

  // --- ход игры ---
  game.on('update', (dt) => {
    const st = G.state;
    if (!st) return;
    G.stepBullets(dt); G.stepFires(dt); G.stepRain(dt); G.stepFx(dt);
    G.redT -= dt; G.bannerT -= dt;
    const p = G.player, room = G.room;
    if (p.ko) { if (G.over > 0 && (G.over -= dt) <= 0) G.showEnd(false); return; }
    st.time += dt;
    if (p.y > 4 && !room.leaving) { // провалился сквозь пол
      room.leaving = true;
      setTimeout(() => G.enterRoom(st.room, true), 0);
      return;
    }
    for (const e of game.findAll('enemy')) if (e.y > 6 && !e.ko) { e.ko = true; st.kills++; e.destroy(); }
    for (const e of game.entities) if (e.y > 12 && (e.is('enemy') || e.is('crate') || e.is('item') || e.is('grenade'))) e.destroy();
    if (!room.cleared && !game.findAll('enemy').some((e) => !e.ko)) {
      room.cleared = true;
      room.gate.play('open');
      G.sound.play('gate');
      if (st.room) G.banner('Врата открыты', 'Собери золото и припасы');
    }
    if (G.wantExit && !room.leaving) {
      G.wantExit = false; room.leaving = true;
      // смена комнаты — вне шага физики
      setTimeout(() => {
        if (st.room === 0) G.enterRoom(1);
        else if (st.room >= G.ROOMS.length && !room.secret) G.showEnd(true);
        else G.showReward(() => G.enterRoom(st.room + 1));
      }, 0);
    }
  });

  // --- камера ---
  function fitCamera() {
    if (!G.room) return;
    const cam = game.camera;
    cam.zoom = Math.max(0.55, Math.min(2.2, game.viewH / 12 / game.ppm)); // по высоте всегда видно ~12 м
    const hw = game.viewW / 2 / game.scale, hh = game.viewH / 2 / game.scale, w = G.room.w;
    const mid = w / 2, maxY = 2.1 - hh;
    cam.bounds = { minX: Math.min(mid, hw - 0.6), maxX: Math.max(mid, w + 0.6 - hw), minY: Math.min(maxY, -12 + hh), maxY };
  }
  game.on('lateUpdate', (dt) => {
    if (!G.state) return;
    fitCamera();
    const cam = game.camera, m = game.input.mouse;
    cam.offset.x = Math.max(-1, Math.min(1, (m.sx / game.viewW) * 2 - 1)) * 3; // смотрим туда, куда целимся
    if (G.shakeAmt > 0) {
      cam.x += G.rnd(-1, 1) * G.shakeAmt * 0.6; cam.y += G.rnd(-1, 1) * G.shakeAmt * 0.6;
      G.shakeAmt = Math.max(0, G.shakeAmt - dt * 1.6);
    }
  });

  game.on('renderBackground', G.drawBackground);
  game.on('hud', G.drawHud);
  G.game.start();
  G.showMenu();
})(window.G);
