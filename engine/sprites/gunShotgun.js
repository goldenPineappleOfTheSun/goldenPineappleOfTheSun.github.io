// Дробовик. Точка (0, 0) — рукоять: вокруг неё игра поворачивает оружие при наводке. Ствол — вправо.
Sprites.define({
  id: 'gunShotgun',
  title: 'Дробовик',
  size: [1.4, 0.5],
  hitbox: [0.16, 0, 1, 0.26],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'butt', x: -0.26, y: 0.03, w: 0.28, h: 0.14, r: [0.03, 0.01, 0.03, 0.05], c: 'woodDark' },
    { name: 'grip', x: -0.04, y: 0.03, w: 0.16, h: 0.1, r: 0.04, c: 'woodDark' },
    { name: 'receiver', x: 0.08, y: -0.03, w: 0.22, h: 0.13, r: 0.02, c: 'stone' },
    { name: 'barrelT', x: 0.42, y: -0.06, w: 0.52, h: 0.06, r: 0.02, c: 'shade' },
    { name: 'barrelB', x: 0.4, y: 0.0, w: 0.48, h: 0.05, r: 0.02, c: 'ink' },
    { name: 'pump', x: 0.38, y: 0.01, w: 0.2, h: 0.1, r: 0.03, c: 'wood' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
