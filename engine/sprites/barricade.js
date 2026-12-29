// Низкое укрытие из мешков: за ним можно присесть. Ломается гранатой.
Sprites.define({
  id: 'barricade',
  title: 'Баррикада',
  size: [1, 1],
  hitbox: [0, 0.17, 1, 0.66],
  palette: { sack: '#c9a874', sackShade: '#a08152' },
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'sackA', x: -0.26, y: 0.39, w: 0.5, h: 0.23, r: 0.09, c: 'sackShade' },
    { name: 'sackB', x: 0.25, y: 0.39, w: 0.5, h: 0.23, r: 0.09, c: 'sack' },
    { name: 'sackC', x: 0, y: 0.17, w: 0.52, h: 0.23, r: 0.09, c: 'sack' },
    { name: 'sackD', x: -0.36, y: 0.17, w: 0.26, h: 0.22, r: 0.08, c: 'sackShade' },
    { name: 'sackE', x: 0.37, y: 0.17, w: 0.25, h: 0.22, r: 0.08, c: 'sackShade' },
    { name: 'sackF', x: -0.2, y: -0.05, w: 0.46, h: 0.22, r: 0.09, c: 'sackShade' },
    { name: 'sackG', x: 0.23, y: -0.05, w: 0.44, h: 0.22, r: 0.09, c: 'sack' },
    { name: 'tieA', x: 0.12, y: 0.39, w: 0.04, h: 0.2, r: 0.0, c: 'sackShade' },
    { name: 'tieB', x: 0.1, y: 0.17, w: 0.04, h: 0.2, r: 0.0, c: 'sackShade' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
