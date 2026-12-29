// Двойная секира: падает из потолка на цепи, лезвием вниз.
Sprites.define({
  id: 'axeTrap',
  title: 'Секира-ловушка',
  size: [1.6, 1],
  hitbox: [0, 0, 1.4, 0.8],
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'haft', x: 0, y: -0.3, w: 0.14, h: 0.6, r: 0.03, c: 'woodDark' },
    { name: 'hub', x: 0, y: 0.02, w: 0.32, h: 0.3, r: 0.06, c: 'stone' },
    { name: 'wingL', x: -0.36, y: 0.08, w: 0.44, h: 0.4, r: [0.16, 0.02, 0.02, 0.24], c: 'mist' },
    { name: 'wingR', x: 0.36, y: 0.08, w: 0.44, h: 0.4, r: [0.02, 0.16, 0.24, 0.02], c: 'mist' },
    { name: 'blade', x: 0, y: 0.3, w: 1.1, h: 0.16, r: [0.02, 0.02, 0.16, 0.16], c: 'mist' },
    { name: 'edge', x: 0, y: 0.37, w: 0.9, h: 0.05, r: 0.02, c: 'paper' },
    { name: 'bolt', x: 0, y: 0.02, w: 0.1, h: 0.1, r: 0.05, c: 'shade' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
