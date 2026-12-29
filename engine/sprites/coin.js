// Монета. «Вращение» сделано масштабом по X — без настоящих поворотов.
Sprites.define({
  id: 'coin',
  title: 'Монета',
  size: 0.5,
  hitbox: [0, 0, 0.4, 0.4],

  groups: {
    root: { pivot: [0, 0] },
    face: { pivot: [0, 0] },
  },

  parts: [
    { name: 'rim',   g: 'face', x: 0,     y: 0,     w: 0.4,  h: 0.4,  r: 0.2,  c: 'yellowDark' },
    { name: 'body',  g: 'face', x: 0,     y: 0,     w: 0.32, h: 0.32, r: 0.16, c: 'yellow' },
    { name: 'mark',  g: 'face', x: 0,     y: 0,     w: 0.07, h: 0.18, r: 0.035, c: 'yellowDark' },
    { name: 'shine', g: 'face', x: -0.08, y: -0.08, w: 0.06, h: 0.06, r: 0.03, c: 'white', a: 0.8 },
  ],

  anims: {
    idle: {
      len: 1.4,
      tracks: {
        face: { sx: [[0, 1, 'sine'], [0.5, -1, 'sine'], [1, 1]] },
        root: { y: [[0, 0, 'sine'], [0.5, -0.04, 'sine'], [1, 0]] },
      },
    },
    collect: {
      len: 0.35, loop: false,
      tracks: {
        root: {
          y: [[0, 0, 'out'], [1, -0.5]],
          s: [[0, 1, 'out'], [0.3, 1.4], [1, 0.6]],
          a: [[0, 1, 'in'], [1, 0]],
        },
      },
    },
  },
});
