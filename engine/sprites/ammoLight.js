// Коробка патронов 9 мм (пистолет, пистолет-пулемёт).
Sprites.define({
  id: 'ammoLight',
  title: 'Патроны 9 мм',
  size: 0.5,
  hitbox: [0, 0.02, 0.44, 0.36],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'case0', x: -0.13, y: -0.07, w: 0.08, h: 0.12, r: 0.01, c: 'yellow' },
    { name: 'tip0', x: -0.13, y: -0.15, w: 0.08, h: 0.07, r: [0.04, 0.04, 0, 0], c: 'orange' },
    { name: 'case1', x: 0.0, y: -0.07, w: 0.08, h: 0.12, r: 0.01, c: 'yellow' },
    { name: 'tip1', x: 0.0, y: -0.15, w: 0.08, h: 0.07, r: [0.04, 0.04, 0, 0], c: 'orange' },
    { name: 'case2', x: 0.13, y: -0.07, w: 0.08, h: 0.12, r: 0.01, c: 'yellow' },
    { name: 'tip2', x: 0.13, y: -0.15, w: 0.08, h: 0.07, r: [0.04, 0.04, 0, 0], c: 'orange' },
    { name: 'box', x: 0, y: 0.08, w: 0.44, h: 0.24, r: 0.03, c: 'stone' },
    { name: 'front', x: 0, y: 0.11, w: 0.36, h: 0.1, r: 0.02, c: 'ink' },
    { name: 'label', x: 0, y: 0.11, w: 0.2, h: 0.05, r: 0.01, c: 'yellow' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
