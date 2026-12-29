// Пистолет-пулемёт. Точка (0, 0) — рукоять: вокруг неё игра поворачивает оружие при наводке. Ствол — вправо.
Sprites.define({
  id: 'gunSmg',
  title: 'Пистолет-пулемёт',
  size: [1, 0.5],
  hitbox: [0.12, 0, 0.6, 0.32],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'stock', x: -0.2, y: -0.02, w: 0.2, h: 0.05, r: 0.02, c: 'shade' },
    { name: 'butt', x: -0.29, y: 0.01, w: 0.05, h: 0.14, r: 0.02, c: 'ink' },
    { name: 'grip', x: -0.01, y: 0.06, w: 0.09, h: 0.16, r: 0.02, c: 'ink' },
    { name: 'mag', x: 0.16, y: 0.12, w: 0.08, h: 0.24, r: 0.02, c: 'stone' },
    { name: 'receiver', x: 0.1, y: -0.04, w: 0.4, h: 0.12, r: 0.03, c: 'shade' },
    { name: 'band', x: 0.14, y: -0.04, w: 0.12, h: 0.05, r: 0.01, c: 'teal' },
    { name: 'barrel', x: 0.36, y: -0.04, w: 0.16, h: 0.06, r: 0.02, c: 'ink' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
