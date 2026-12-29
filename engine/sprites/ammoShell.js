// Коробка патронов для дробовика.
Sprites.define({
  id: 'ammoShell',
  title: 'Дробь',
  size: 0.5,
  hitbox: [0, 0.02, 0.44, 0.36],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'case0', x: -0.13, y: -0.07, w: 0.1, h: 0.12, r: 0.01, c: 'red' },
    { name: 'tip0', x: -0.13, y: -0.15, w: 0.1, h: 0.07, r: [0.05, 0.05, 0, 0], c: 'yellowDark' },
    { name: 'case1', x: 0.0, y: -0.07, w: 0.1, h: 0.12, r: 0.01, c: 'red' },
    { name: 'tip1', x: 0.0, y: -0.15, w: 0.1, h: 0.07, r: [0.05, 0.05, 0, 0], c: 'yellowDark' },
    { name: 'case2', x: 0.13, y: -0.07, w: 0.1, h: 0.12, r: 0.01, c: 'red' },
    { name: 'tip2', x: 0.13, y: -0.15, w: 0.1, h: 0.07, r: [0.05, 0.05, 0, 0], c: 'yellowDark' },
    { name: 'box', x: 0, y: 0.08, w: 0.44, h: 0.24, r: 0.03, c: 'woodDark' },
    { name: 'front', x: 0, y: 0.11, w: 0.36, h: 0.1, r: 0.02, c: 'ink' },
    { name: 'label', x: 0, y: 0.11, w: 0.2, h: 0.05, r: 0.01, c: 'red' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
