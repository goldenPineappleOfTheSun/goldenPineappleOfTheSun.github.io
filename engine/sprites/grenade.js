// Граната.
Sprites.define({
  id: 'grenade',
  title: 'Граната',
  size: 0.5,
  hitbox: [0, 0.01, 0.24, 0.26],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'body', x: 0, y: 0.03, w: 0.24, h: 0.26, r: 0.1, c: 'greenDark' },
    { name: 'bandH', x: 0, y: 0.03, w: 0.24, h: 0.04, r: 0.0, c: 'green' },
    { name: 'bandV', x: 0, y: 0.03, w: 0.04, h: 0.24, r: 0.0, c: 'green' },
    { name: 'cap', x: 0, y: -0.12, w: 0.12, h: 0.06, r: 0.02, c: 'stone' },
    { name: 'lever', x: 0.09, y: -0.08, w: 0.05, h: 0.16, r: 0.02, c: 'mist' },
    { name: 'pin', x: -0.09, y: -0.13, w: 0.07, h: 0.07, r: 0.03, c: 'yellow' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
