// Комнаты: планировки, укрытия, ящики, предметы, фон.
(function (G) {
  'use strict';
  const { CAT } = G;
  const C = (k) => Sprites.color(k);
  const rnd = (a, b) => a + Math.random() * (b - a);
  G.rnd = rnd;

  const FILTER = (category, mask) => ({ group: 0, category, mask });
  const ALL = 0xffffffff;
  G.MASK = {
    player: FILTER(CAT.PLAYER, CAT.WORLD | CAT.PLATFORM),
    enemy: FILTER(CAT.ENEMY, CAT.WORLD | CAT.PLATFORM | CAT.GRENADE),
    grenade: FILTER(CAT.GRENADE, CAT.WORLD | CAT.PLATFORM | CAT.ENEMY),
    item: FILTER(CAT.ITEM, CAT.WORLD | CAT.PLATFORM),
    debris: FILTER(CAT.DEBRIS, CAT.WORLD | CAT.PLATFORM),
  };

  const THEMES = {
    fort: { sky: '#8c93b8', far: '#7a80a8', near: '#666c94', floor: 'stone', top: 'mist', deep: 'shade', plat: 'wood' },
    forest: { sky: '#a9d9c4', far: '#84c0a6', near: '#5fa088', floor: 'woodDark', top: 'green', deep: '#5f361c', plat: 'wood' },
    nest: { sky: '#4a3f63', far: '#3f3557', near: '#332a49', floor: '#5b4d78', top: '#7d6ca3', deep: '#2a2240', plat: 'woodDark' },
    camp: { sky: '#e0a06e', far: '#c98459', near: '#9c5a45', floor: '#7d4a35', top: '#b0714a', deep: '#4d2b22', plat: 'wood' },
    crypt: { sky: '#33405e', far: '#2b3650', near: '#222b42', floor: '#56617f', top: '#8390b3', deep: '#1c2338', plat: 'stone' },
    grave: { sky: '#6f8a80', far: '#5d776f', near: '#48605a', floor: '#4a4238', top: '#76895a', deep: '#2f2a26', plat: 'woodDark' },
  };

  // Пол — y = 0, вверх — отрицательный y. h — высота над полом.
  // plat: [x, h, w]; block: [x, w, h] — неразрушимый; bar/wall: x или [x, h]; crate: [x, h, scale]
  // loot: [x, h]; foes: [x, h] — места появления
  // Ловушки срабатывают от плиты на полу: axe: x; dart: [x плиты, x головы, куда смотрит, h];
  // pit: [x, ширина] — обвал пола, ведущий в подземелье
  const LAYOUTS = {
    start: { w: 24, plat: [[11, 2.3, 4]], block: [], bar: [15], wall: [], crate: [[8.5, 0, 0.9]], loot: [[11, 2.3]], foes: [] },
    hall: {
      w: 34, plat: [[13, 2.3, 4], [23, 2.3, 4.5]], block: [],
      bar: [9, 18.5, 27], wall: [], crate: [[13, 2.3, 0.8], [20, 0, 0.9], [20.95, 0, 0.8], [28.7, 0, 0.9]],
      axe: [15.8], loot: [[23, 2.3], [12, 0]], foes: [[13, 0], [18, 0], [23, 2.3], [26, 0], [29, 0]],
    },
    bridges: {
      w: 42, plat: [[10, 2.3, 4], [16, 4.5, 5], [23, 2.4, 5], [30, 4.5, 5], [35, 2.3, 4]], block: [[19.5, 2, 1.1]],
      bar: [8, 14.5, 27, 33], wall: [23], crate: [[10, 2.3, 0.8], [25.4, 0, 0.9], [26.3, 0, 0.9], [36.5, 0, 0.8]],
      pit: [11.2, 2.2], dart: [[16.6, 18.4, -1, 0.95]], axe: [30],
      loot: [[16, 4.5], [30, 4.5]], foes: [[13.4, 0], [17, 4.5], [22, 2.4], [26, 0], [30, 4.5], [31, 0], [35, 2.3], [36, 0], [38, 0]],
    },
    ruins: {
      w: 44, plat: [[14, 3.3, 5], [24, 2.4, 4], [30, 4.4, 5], [37, 2.4, 4]], block: [[10.5, 2.4, 1.1], [30, 3, 1.4]],
      bar: [7, 17, 26.5, 35], wall: [13.5, 20.5, 33.2], crate: [[10.5, 1.1, 0.8], [18.6, 0, 0.9], [24, 2.4, 0.8], [38, 0, 1]],
      dart: [[24.6, 21.2, 1, 0.95]], axe: [40.2],
      loot: [[14, 3.3], [30, 4.4], [22, 0]], foes: [[15.5, 0], [14, 3.3], [19, 0], [24, 2.4], [26, 0], [30, 1.4], [30, 4.4], [35, 0], [37, 2.4], [39, 0], [41, 0]],
    },
    towers: {
      w: 48, plat: [[9, 2.3, 3.5], [15, 4.4, 4], [22, 2.4, 6], [29, 4.6, 4], [35, 2.4, 4], [41, 4.4, 4]],
      block: [[15, 2.6, 2], [29, 2.6, 2.1]],
      bar: [7, 11.5, 20, 25, 33, 39], wall: [22, 36], crate: [[24.2, 2.4, 0.9], [18, 0, 0.9], [32, 0, 1], [38, 0, 0.8], [41, 4.4, 0.7]],
      pit: [9.2, 2.2], axe: [27.2], dart: [[34.4, 30.2, 1, 0.95]],
      loot: [[15, 4.4], [29, 4.6], [35, 2.4]],
      foes: [[13, 0], [15, 4.4], [19, 0], [21, 2.4], [24, 2.4], [26, 0], [29, 4.6], [32, 0], [35, 2.4], [37, 0], [40, 0], [41, 4.4], [43, 0], [45, 0]],
    },
    arena: {
      w: 32, plat: [[8, 2.4, 4], [24, 2.4, 4], [16, 4.6, 5]], block: [], bar: [11, 21], wall: [], crate: [[6, 0, 0.9], [26, 0, 0.9]], axe: [13.8, 18.2],
      loot: [[16, 4.6], [24, 2.4]], foes: [[25, 0], [16, 4.6]],
    },
    grove: {
      w: 36, plat: [[8, 2.4, 4], [18, 2.4, 5], [28, 2.4, 4], [13, 4.7, 4], [23, 4.7, 4]], block: [],
      bar: [11.5, 24.5], wall: [15, 21], crate: [[18, 2.4, 0.9], [30, 0, 0.9]],
      loot: [[13, 4.7], [23, 4.7]], foes: [[28, 0], [23, 4.7]],
    },
    camp: {
      w: 44, plat: [[10, 2.4, 4], [17, 4.4, 4], [25, 2.4, 5], [37, 3, 6]], block: [[31, 2.4, 1.2]],
      bar: [7, 14, 21.5, 35], wall: [], crate: [[10, 2.4, 0.8], [23, 0, 0.9], [23.95, 0, 0.9], [40, 0, 1]],
      pit: [17.8, 2.2], dart: [[27.4, 29.7, -1, 0.95]], axe: [37.5],
      loot: [[17, 4.4], [25, 2.4], [37, 3]], foes: [[15.6, 0], [20, 0], [25, 2.4], [26, 0], [31, 1.2], [33, 0], [36, 3], [39, 0], [41.5, 0]],
    },
    crypt: {
      w: 40, plat: [[9, 2.4, 4], [20, 3.4, 6], [31, 2.4, 4]], block: [[14.5, 1.6, 1.2], [25.5, 1.6, 1.2]],
      bar: [7, 34.5], wall: [], crate: [[9, 2.4, 0.8], [36, 0, 0.9]],
      pit: [28.4, 2], dart: [[19.6, 15.5, 1, 0.95]], axe: [11.2, 22.8],
      loot: [[20, 3.4], [31, 2.4], [17, 0]], foes: [[12.9, 0], [17, 0], [19, 3.4], [21.3, 0], [21.5, 3.4], [24.2, 0], [26.8, 0], [31, 2.4], [32, 0], [33.2, 0], [37.4, 0]],
    },
    grave: {
      w: 42, plat: [[18, 2.7, 4], [29.6, 2.8, 4]], block: [[11.5, 3, 0.8], [24, 4, 1.2], [35, 3, 0.8]],
      bar: [8, 15.4, 32], wall: [], crate: [[24, 1.2, 0.9], [38, 0, 0.9]],
      pit: [19, 2.2], dart: [[29.6, 26.2, 1, 0.95]], axe: [21.4],
      loot: [[18, 2.7], [29.6, 2.8]], foes: [[14, 0], [17, 0], [18, 2.7], [23, 1.2], [27.6, 0], [29.6, 2.8], [33.2, 0], [35, 0.8], [37, 0], [39.4, 0]],
    },
    sanctum: {
      w: 36, plat: [[8, 2.4, 4], [18, 3.2, 5], [28, 2.4, 4]], block: [], bar: [12, 24], wall: [], crate: [[5.5, 0, 0.9], [30.6, 0, 0.9]],
      axe: [15.4, 20.6], loot: [[18, 3.2], [8, 2.4], [28, 2.4]], foes: [[27, 0], [22, 0], [29.5, 0], [16, 0]],
    },
    cellar: {
      w: 26, plat: [[13, 2.4, 5]], block: [], bar: [9.5, 17.5], wall: [], crate: [[6.6, 0, 0.9], [21, 0, 0.8]],
      axe: [15.2], loot: [[13, 2.4], [20, 0]], foes: [[12, 0], [14, 2.4], [19, 0], [21.8, 0]],
    },
  };
  G.LAYOUTS = LAYOUTS;

  G.clearRoom = () => {
    const g = G.game;
    for (const e of g.entities) e.destroy();
    g._flushDead();
    G.bullets.length = G.parts.length = G.stuck.length = G.popups.length = G.marks.length = G.fires.length = G.bones.length = 0;
  };

  G.buildRoom = (layoutName, themeName) => {
    const g = G.game, L = LAYOUTS[layoutName], T = THEMES[themeName];
    const room = (G.room = { L, T, w: L.w, theme: themeName, cleared: false, gate: null, hole: null });
    g.background = T.sky;

    const wide = L.w + 30;
    const floor = (a, b) => {
      const x = (a + b) / 2, w = b - a;
      g.solid(x, 1.5, w, 3, { color: T.floor, r: 0 });
      g.solid(x, 0.09, w, 0.18, { color: T.top, r: 0.05, body: false, z: -0.5 });
      g.solid(x, 3.4, w, 3, { color: T.deep, r: 0, body: false, z: -0.4 });
    };
    if (L.pit) {
      const [x, w] = L.pit;
      floor(-15, x - w / 2); floor(x + w / 2, L.w + 15);
      G.addPit(x, w, T);
    } else floor(-15, L.w + 15);
    for (const x of L.axe || []) G.addAxe(x);
    for (const [x, hx, d, h] of L.dart || []) G.addDart(x, hx, d, h);
    for (const s of [-1, 1]) g.solid(s < 0 ? -7.5 : L.w + 7.5, -10, 15, 24, { color: T.deep, r: 0.1, z: -0.6 });

    for (const [x, w, h] of L.block) {
      g.solid(x, -h / 2, w, h, { color: T.floor, r: 0.08 });
      g.solid(x, -h + 0.07, w, 0.14, { color: T.top, r: 0.05, body: false, z: -0.9 });
    }
    for (const [x, h, w] of L.plat) {
      g.solid(x, -h + 0.14, w, 0.28, {
        color: T.plat, r: 0.08, tags: ['platform'],
        body: { collisionFilter: FILTER(CAT.PLATFORM, ALL) },
      });
      for (const s of [-1, 1]) g.solid(x + s * (w / 2 - 0.25), -h + 0.14, 0.12, 0.34, { color: 'shade', r: 0.03, body: false, z: -0.9 });
    }
    for (const x of L.bar) addCover('barricade', x);
    for (const x of L.wall) addCover('stoneWall', x);
    for (const [x, h, s] of L.crate) addCrate(x, -h - s / 2 - 0.02, s);

    if (layoutName !== 'start') g.add({ sprite: 'gate', x: 2, y: -1.5, z: -3 });
    room.gate = g.add({ sprite: 'gate', x: L.w - 2.2, y: -1.5, z: -3 });
    return room;
  };

  // --- укрытия: пули не пробивают, ломаются гранатой или рывком рыцаря ---
  function addCover(kind, x) {
    const wall = kind === 'stoneWall';
    const e = G.game.add({
      sprite: kind, x, y: 0, z: 0.4, tags: ['cover'], colors: wall ? ['stone', 'mist', 'shade'] : ['#c9a874', '#a08152'],
      body: { static: true, friction: 0.4 },
      shatter(fromX) {
        if (this.dead) return;
        G.debris(this.x, this.y, this.bw, this.bh, this.colors, wall ? 14 : 9, fromX);
        G.sound.play('break');
        this.destroy();
      },
    });
    e.teleport(x, -e.bh / 2);
    return e;
  }

  // --- физические ящики: ломаются от пуль, внутри припасы ---
  function addCrate(x, y, s) {
    G.game.add({
      sprite: 'crate', x, y, scale: s, z: 0.5, tags: ['crate'], hp: 26,
      body: { friction: 0.5, density: 1.2 },
      damage(n, fromX) {
        this.hp -= n;
        this.play('hit', { restart: true });
        if (this.hp <= 0) this.shatter(fromX);
      },
      shatter(fromX) {
        if (this.dead) return;
        G.debris(this.x, this.y, this.bw, this.bh, ['wood', 'woodDark'], 7, fromX);
        G.sound.play('break');
        this.destroy();
        if (Math.random() < 0.7) G.dropLoot(this.x, this.y, true);
      },
    });
  }

  /** Обломки — настоящие тела Matter.js, исчезают через пару секунд. */
  G.debris = (x, y, w, h, colors, n, fromX) => {
    for (let i = 0; i < n; i++) {
      const s = rnd(0.12, 0.3);
      const e = G.game.add({
        x: x + rnd(-w, w) * 0.4, y: y + rnd(-h, h) * 0.4, w: s, h: s * rnd(0.6, 1), r: 0.03, z: 0.6,
        color: colors[i % colors.length], life: rnd(1.6, 2.8),
        body: { friction: 0.5, restitution: 0.25, collisionFilter: G.MASK.debris },
        update(dt) { this.life -= dt; this.alpha = Math.min(1, Math.max(0, this.life * 2)); if (this.life <= 0) this.destroy(); },
      });
      e.setVelocity((Math.sign(x - fromX) || 1) * rnd(0, 6) + rnd(-2, 2), rnd(-8, -2));
      e.angularVelocity = rnd(-12, 12);
    }
  };

  // --- предметы ---
  G.dropItem = (kind, x, y, data) => {
    const sprite = kind === 'ammo' ? G.AMMO[data.type].sprite : kind === 'weapon' ? G.WEAPONS[data.id].sprite : kind;
    const e = G.game.add({
      sprite, x, y, z: 1.5, scale: kind === 'weapon' ? 1.1 : kind === 'ammo' ? 0.78 : kind === 'coin' ? 0.8 : 1, tags: ['item', kind], kind, data: data || {}, t: rnd(0, 6), wait: 0.35,
      body: { fixedRotation: true, friction: 0.6, collisionFilter: G.MASK.item },
      update(dt) { this.t += dt; this.wait -= dt; },
      draw(ctx) {
        // мягкий маячок, чтобы предмет был заметен
        ctx.globalAlpha = 0.25 + 0.15 * Math.sin(this.t * 4);
        ctx.fillStyle = C(kind === 'medkit' ? 'red' : kind === 'weapon' || kind === 'coin' ? 'yellow' : 'white');
        ctx.fillRect(-0.2, this.bh / 2 - 0.02, 0.4, 0.05);
        ctx.globalAlpha = 1;
      },
    });
    return e;
  };

  const current = () => G.WEAPONS[G.state.weapon].ammo;
  G.randomAmmo = () => {
    // чаще — к оружию в руках, иногда — про запас
    const type = Math.random() < 0.75 ? current() : Object.keys(G.AMMO)[Math.floor(Math.random() * 3)];
    return { type, n: Math.max(1, Math.round(G.AMMO[type].pack * rnd(0.8, 1.2))) };
  };
  const throwable = () => (Math.random() < 0.55 ? 'grenade' : 'molotov');

  const pop = (it) => it.setVelocity(rnd(-2.5, 2.5), rnd(-6, -4));
  G.dropLoot = (x, y, sure) => {
    const st = G.state, r = Math.random(), type = current();
    if (st.ammo[type] < G.AMMO[type].pack) pop(G.dropItem('ammo', x, y, { type, n: G.AMMO[type].pack }));
    else if (r < 0.72) pop(G.dropItem('ammo', x, y, G.randomAmmo()));
    else if (r < 0.84) pop(G.dropItem('medkit', x, y));
    else if (r < 0.96 || sure) pop(G.dropItem(throwable(), x, y, { n: 1 }));
  };
  G.dropGold = (x, y, n) => {
    const luck = G.state.perks.luck * G.PERKS.luck.coin;
    for (let i = 0, k = n; i < k; i++) { pop(G.dropItem('coin', x, y)); if (i < n && Math.random() < luck) k++; }
  };

  G.placeLoot = (find) => {
    const spots = G.room.L.loot.slice();
    if (find) { const [x, h] = spots.shift(); G.dropItem('weapon', x, -h - 0.4, { id: find }); G.dropItem('ammo', x + 0.8, -h - 0.4, { type: G.WEAPONS[find].ammo, n: G.AMMO[G.WEAPONS[find].ammo].pack }); }
    spots.forEach(([x, h], i) => {
      G.dropItem('ammo', x - 0.4, -h - 0.4, G.randomAmmo());
      if (i === 0 && Math.random() < 0.35) G.dropItem('medkit', x + 0.4, -h - 0.4);
      else if (Math.random() < 0.5) G.dropItem(throwable(), x + 0.4, -h - 0.4, { n: 1 });
    });
  };

  // --- односторонние платформы ---
  // Вверх пролетаем насквозь, сверху стоим. dropT > 0 — спрыгиваем вниз.
  G.platformMask = (e, dt) => {
    const f = e.body.collisionFilter;
    e.dropT = (e.dropT || 0) - dt;
    const on = (f.mask & CAT.PLATFORM) !== 0;
    let solid = e.vy > -0.5 && e.dropT <= 0;
    e.onPlatform = false;
    if (solid || on) {
      const feet = e.y + e.bh / 2, top = e.y - e.bh / 2;
      for (const p of G.platforms) {
        if (Math.abs(p.x - e.x) > (p.bw + e.bw) / 2) continue;
        const pt = p.y - p.bh / 2, pb = p.y + p.bh / 2, depth = feet - pt;
        if (depth > (on ? 0.4 : 0.04) && top < pb) solid = false;
        if (e.grounded && Math.abs(depth) < 0.08) e.onPlatform = true;
      }
    }
    f.mask = solid ? f.mask | CAT.PLATFORM : f.mask & ~CAT.PLATFORM;
  };

  // --- фон с параллаксом, всё из тех же блоков ---
  G.drawBackground = (ctx, dpr) => {
    const g = G.game, room = G.room;
    if (!room) return;
    const T = room.T, cam = g.camera, k = g.scale * dpr;
    const cx = (g.viewW / 2) * dpr, cy = (g.viewH / 2) * dpr;
    const block = (p, x, y, w, h, r, color) =>
      Sprites.drawBlock(ctx, [k, 0, 0, k, (x - cam.x * p) * k + cx, (y - cam.y) * k + cy], 0, 0, w, h, r, color, null);
    const half = g.viewW / 2 / g.scale;
    const layer = (p, step, fn) => {
      const from = Math.floor((cam.x * p - half) / step) - 1, to = Math.ceil((cam.x * p + half) / step) + 1;
      for (let i = from; i <= to; i++) fn(i * step, Math.abs((i * 7919) % 13) / 13);
    };
    if (room.theme === 'fort' || room.theme === 'crypt') {
      layer(0.25, 9, (x, q) => { block(0.25, x, -3 - q * 2, 5, 9 + q * 4, [0.2, 0.2, 0, 0], T.far); for (let j = -1; j <= 1; j++) block(0.25, x + j * 1.8, -7.9 - q * 4, 1, 1, [0.1, 0.1, 0, 0], T.far); block(0.25, x, -5 - q * 2, 0.6, 1.4, [0.3, 0.3, 0, 0], T.near); });
      layer(0.55, 6, (x) => { block(0.55, x, -4, 1, 12, [0, 0, 0, 0], T.near); block(0.55, x, -8.4, 1.7, 0.6, [0.1, 0.1, 0.1, 0.1], T.near); });
      layer(0.55, 6, (x) => block(0.55, x, -10.6, 6.2, 4, [0, 0, 0, 0], T.near));
      if (room.theme === 'crypt') layer(0.55, 6, (x, q) => { // саркофаги и свечи
        block(0.55, x + 3, -0.6, 2.4, 1.3, [0.1, 0.1, 0, 0], T.far); block(0.55, x + 3, -1.3, 2.7, 0.25, [0.06, 0.06, 0.06, 0.06], T.near);
        block(0.55, x + 2.4 + q, -1.6, 0.16, 0.4, [0.03, 0.03, 0, 0], '#d8cfb0'); block(0.55, x + 2.4 + q, -1.9, 0.12, 0.2, [0.06, 0.06, 0.04, 0.04], '#7cf2c4');
      });
    } else if (room.theme === 'camp') {
      // частокол и шатры на закате
      layer(0.25, 8, (x, q) => { block(0.25, x, -1.6, 6, 3.4, [2.4, 2.4, 0, 0], T.far); block(0.25, x, -3.6 - q, 2.6, 3 + q, [1.2, 1.2, 0, 0], T.far); block(0.25, x, -5.6 - q * 2, 0.16, 2.4, [0, 0, 0, 0], T.near); block(0.25, x + 0.6, -6.3 - q * 2, 1.1, 0.7, [0, 0.1, 0.1, 0], '#a8303f'); });
      layer(0.55, 1.1, (x, q) => block(0.55, x, -1.2 - q * 0.5, 0.85, 3.4 + q, [0.4, 0.4, 0, 0], T.near));
    } else if (room.theme === 'grave') {
      // надгробия и мёртвые деревья
      layer(0.25, 10, (x, q) => { block(0.25, x, 0, 11, 4 + q * 3, [4, 4, 0, 0], T.far); block(0.25, x + 3, -10, 2.4, 2.4, [1.2, 1.2, 1.2, 1.2], q > 0.85 ? '#dfe6c8' : T.sky); });
      layer(0.55, 8, (x, q) => { block(0.55, x, -3, 0.7, 7, [0.1, 0.1, 0, 0], T.near); block(0.55, x + 1, -5 - q, 2, 0.35, [0.1, 0.1, 0.1, 0.1], T.near); block(0.55, x + 1.8, -5.8 - q, 0.3, 1.8, [0.1, 0.1, 0.1, 0.1], T.near); block(0.55, x - 0.9, -4 + q, 1.6, 0.3, [0.1, 0.1, 0.1, 0.1], T.near); });
      layer(0.55, 3.2, (x, q) => { block(0.55, x + 1.5, -0.7, 0.9, 1.5 + q * 0.7, [0.45, 0.45, 0, 0], T.near); block(0.55, x + 1.5, -0.9, 0.12, 0.5, [0, 0, 0, 0], T.far); block(0.55, x + 1.5, -1, 0.36, 0.12, [0, 0, 0, 0], T.far); });
    } else if (room.theme === 'forest') {
      layer(0.25, 5, (x, q) => { block(0.25, x, -3, 0.8, 9, [0, 0, 0, 0], T.far); block(0.25, x, -6.5 - q * 2, 4.6, 4.5, [2, 2, 1.4, 1.4], T.far); });
      layer(0.55, 7.5, (x, q) => { block(0.55, x + q, -4, 1.1, 10, [0, 0, 0, 0], T.near); block(0.55, x + q, -9.5 - q, 6, 5, [2.2, 2.2, 1.6, 1.6], T.near); block(0.55, x + 3 + q, -0.4, 3, 1.6, [0.8, 0.8, 0, 0], T.near); });
    } else {
      layer(0.25, 4, (x, q) => { block(0.25, x, 0, 3, 3 + q * 6, [1.2, 1.2, 0, 0], T.far); block(0.25, x + 2, -11, 2.4, 4 + q * 5, [0, 0, 1.1, 1.1], T.far); });
      layer(0.55, 6.5, (x, q) => { block(0.55, x, -12, 3, 6 + q * 5, [0, 0, 1.4, 1.4], T.near); block(0.55, x + 3, 0, 2.6, 2 + q * 3, [1, 1, 0, 0], T.near); block(0.55, x + 1.6, -0.6, 0.4, 1.2, [0.2, 0.2, 0, 0], '#2fb4a7'); });
    }
  };
})(window.G);
