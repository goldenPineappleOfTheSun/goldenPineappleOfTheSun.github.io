// Высокая каменная стенка-укрытие. Ломается гранатой.
Sprites.define({
  id: 'stoneWall',
  title: 'Каменная стенка',
  size: [1, 2],
  hitbox: [0, 0.1, 0.8, 1.8],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'base', x: 0, y: 0.1, w: 0.8, h: 1.8, r: 0.06, c: 'stone' },
    { name: 'brickA', x: -0.18, y: -0.6, w: 0.36, h: 0.24, r: 0.04, c: 'mist' },
    { name: 'brickB', x: 0.2, y: -0.28, w: 0.32, h: 0.24, r: 0.04, c: 'shade' },
    { name: 'brickC', x: -0.14, y: 0.06, w: 0.42, h: 0.24, r: 0.04, c: 'mist' },
    { name: 'brickD', x: 0.18, y: 0.42, w: 0.36, h: 0.24, r: 0.04, c: 'shade' },
    { name: 'brickE', x: -0.18, y: 0.76, w: 0.36, h: 0.24, r: 0.04, c: 'mist' },
    { name: 'top', x: 0, y: -0.8, w: 0.9, h: 0.14, r: 0.04, c: 'shade' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
