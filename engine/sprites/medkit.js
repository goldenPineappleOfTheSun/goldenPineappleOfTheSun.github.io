// Аптечка.
Sprites.define({
  id: 'medkit',
  title: 'Аптечка',
  size: 0.5,
  hitbox: [0, 0.03, 0.44, 0.34],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'handle', x: 0, y: -0.15, w: 0.18, h: 0.08, r: 0.03, c: 'stone' },
    { name: 'box', x: 0, y: 0.03, w: 0.44, h: 0.32, r: 0.06, c: 'paper' },
    { name: 'shade', x: 0, y: 0.16, w: 0.44, h: 0.06, r: [0, 0, 0.05, 0.05], c: 'mist' },
    { name: 'crossV', x: 0, y: 0.02, w: 0.08, h: 0.22, r: 0.01, c: 'red' },
    { name: 'crossH', x: 0, y: 0.02, w: 0.22, h: 0.08, r: 0.01, c: 'red' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
