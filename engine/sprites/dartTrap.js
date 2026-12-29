// Каменная голова, плюющая ядовитыми дротиками. Смотрит вправо.
Sprites.define({
  id: 'dartTrap',
  title: 'Ловушка с дротиками',
  size: 0.7,
  hitbox: [0, 0, 0.5, 0.6],
  palette: { idol: '#7a7f98', idolDark: '#50556e' },
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'head', x: 0, y: 0, w: 0.52, h: 0.6, r: [0.12, 0.12, 0.05, 0.05], c: 'idol' },
    { name: 'brow', x: 0.05, y: -0.14, w: 0.44, h: 0.09, r: 0.03, c: 'idolDark' },
    { name: 'eye', x: 0.12, y: -0.07, w: 0.1, h: 0.07, r: 0.02, c: 'lime' },
    { name: 'mouth', x: 0.14, y: 0.12, w: 0.26, h: 0.16, r: 0.05, c: 'ink' },
    { name: 'dart', x: 0.24, y: 0.12, w: 0.14, h: 0.05, r: 0.01, c: 'lime' },
    { name: 'chin', x: 0.03, y: 0.25, w: 0.4, h: 0.06, r: 0.02, c: 'idolDark' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
