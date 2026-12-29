// Пистолет. Точка (0, 0) — рукоять: вокруг неё игра поворачивает оружие при наводке. Ствол — вправо.
Sprites.define({
  id: 'gunPistol',
  title: 'Пистолет',
  size: [1, 0.5],
  hitbox: [0.1, 0, 0.34, 0.24],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'grip', x: -0.01, y: 0.05, w: 0.09, h: 0.17, r: 0.02, c: 'woodDark' },
    { name: 'slide', x: 0.12, y: -0.06, w: 0.32, h: 0.1, r: [0.02, 0.02, 0.01, 0.01], c: 'shade' },
    { name: 'trigger', x: 0.08, y: 0.01, w: 0.08, h: 0.05, r: 0.02, c: 'ink' },
    { name: 'muzzle', x: 0.28, y: -0.06, w: 0.05, h: 0.06, r: 0.01, c: 'ink' },
    { name: 'sight', x: 0.0, y: -0.12, w: 0.05, h: 0.04, r: 0.01, c: 'ink' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
