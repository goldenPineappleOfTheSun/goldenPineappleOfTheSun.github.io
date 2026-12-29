// Деревянный ящик. Статичный спрайт без групп, анимация удара — масштабом.
Sprites.define({
  id: 'crate',
  title: 'Ящик',
  size: 1,

  parts: [
    { name: 'frame',  x: 0,     y: 0,     w: 1,    h: 1,    r: 0.08, c: 'woodDark' },
    { name: 'panel',  x: 0,     y: 0,     w: 0.8,  h: 0.8,  r: 0.04, c: 'wood' },
    { name: 'plankT', x: 0,     y: -0.14, w: 0.8,  h: 0.06, r: 0,    c: 'woodDark' },
    { name: 'plankB', x: 0,     y: 0.14,  w: 0.8,  h: 0.06, r: 0,    c: 'woodDark' },
    { name: 'boltTL', x: -0.4,  y: -0.4,  w: 0.08, h: 0.08, r: 0.04, c: 'yellowDark' },
    { name: 'boltTR', x: 0.4,   y: -0.4,  w: 0.08, h: 0.08, r: 0.04, c: 'yellowDark' },
    { name: 'boltBL', x: -0.4,  y: 0.4,   w: 0.08, h: 0.08, r: 0.04, c: 'yellowDark' },
    { name: 'boltBR', x: 0.4,   y: 0.4,   w: 0.08, h: 0.08, r: 0.04, c: 'yellowDark' },
  ],

  groups: {
    root: { pivot: [0, 0] },
  },

  anims: {
    idle: { len: 1, tracks: {} },
    hit: {
      len: 0.25, loop: false, next: 'idle',
      tracks: {
        root: {
          sx: [[0, 1.12, 'out'], [0.4, 0.94], [1, 1]],
          sy: [[0, 0.88, 'out'], [0.4, 1.05], [1, 1]],
        },
      },
    },
  },
});
