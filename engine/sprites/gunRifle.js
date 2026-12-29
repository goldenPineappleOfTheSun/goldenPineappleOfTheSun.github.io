// Автомат. Точка (0, 0) — рукоять: вокруг неё игра поворачивает оружие при наводке. Ствол — вправо.
Sprites.define({
  id: 'gunRifle',
  title: 'Автомат',
  size: [1.4, 0.5],
  hitbox: [0.18, 0, 1, 0.34],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'butt', x: -0.28, y: 0.0, w: 0.24, h: 0.13, r: [0.03, 0.01, 0.01, 0.05], c: 'wood' },
    { name: 'grip', x: -0.01, y: 0.07, w: 0.08, h: 0.16, r: 0.02, c: 'woodDark' },
    { name: 'magT', x: 0.15, y: 0.09, w: 0.1, h: 0.14, r: 0.02, c: 'yellowDark' },
    { name: 'magB', x: 0.18, y: 0.17, w: 0.1, h: 0.1, r: 0.02, c: 'yellowDark' },
    { name: 'receiver', x: 0.07, y: -0.03, w: 0.42, h: 0.12, r: 0.02, c: 'shade' },
    { name: 'hand', x: 0.37, y: -0.03, w: 0.22, h: 0.1, r: 0.03, c: 'wood' },
    { name: 'barrel', x: 0.58, y: -0.04, w: 0.24, h: 0.05, r: 0.01, c: 'ink' },
    { name: 'sight', x: 0.66, y: -0.08, w: 0.04, h: 0.07, r: 0.01, c: 'ink' },
    { name: 'rail', x: 0.12, y: -0.1, w: 0.2, h: 0.04, r: 0.02, c: 'ink' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
