// Врата: каменная арка с решёткой. Решётка — группа с pivot вверху: open сжимает её к своду.
Sprites.define({
  id: 'gate',
  title: 'Врата',
  size: [2, 3],
  hitbox: [0, 0, 2, 3],
  palette: { dark: '#15131f', wall: '#7c7f95', wallShade: '#565a72', glow: '#5b4a9c' },
  groups: {
    root:   { pivot: [0, 1.5] },
    grille: { pivot: [0, -0.95] },
    light:  { pivot: [0, 1.5] },
  },
  parts: [
    { name: 'arch',   x: 0,     y: 0.02,  w: 2.1,  h: 2.96, r: [0.7, 0.7, 0, 0], c: 'wall' },
    { name: 'inner',  x: 0,     y: 0.28,  w: 1.44, h: 2.44, r: [0.5, 0.5, 0, 0], c: 'dark' },
    { name: 'portal', g: 'light', x: 0, y: 0.48, w: 1.1, h: 2.04, r: [0.4, 0.4, 0, 0], c: 'glow' },
    { name: 'barA',   g: 'grille', x: -0.48, y: 0.3, w: 0.09, h: 2.4, r: 0.03, c: 'shade' },
    { name: 'barB',   g: 'grille', x: -0.16, y: 0.28, w: 0.09, h: 2.44, r: 0.03, c: 'shade' },
    { name: 'barC',   g: 'grille', x: 0.16, y: 0.28, w: 0.09, h: 2.44, r: 0.03, c: 'shade' },
    { name: 'barD',   g: 'grille', x: 0.48, y: 0.3, w: 0.09, h: 2.4, r: 0.03, c: 'shade' },
    { name: 'railA',  g: 'grille', x: 0,  y: -0.3, w: 1.4, h: 0.09, r: 0.03, c: 'stone' },
    { name: 'railB',  g: 'grille', x: 0,  y: 0.4,  w: 1.4, h: 0.09, r: 0.03, c: 'stone' },
    { name: 'railC',  g: 'grille', x: 0,  y: 1.1,  w: 1.4, h: 0.09, r: 0.03, c: 'stone' },
    { name: 'key',    x: 0,     y: -1.24, w: 0.4,  h: 0.44, r: 0.06, c: 'wallShade' },
    { name: 'gem',    x: 0,     y: -1.24, w: 0.16, h: 0.18, r: 0.05, c: 'orange' },
    { name: 'stoneA', x: -0.89, y: -0.2,  w: 0.32, h: 0.3,  r: 0.05, c: 'wallShade' },
    { name: 'stoneB', x: 0.89,  y: 0.2,   w: 0.32, h: 0.3,  r: 0.05, c: 'wallShade' },
    { name: 'stoneC', x: -0.89, y: 0.8,   w: 0.32, h: 0.3,  r: 0.05, c: 'wallShade' },
    { name: 'baseL',  x: -0.9,  y: 1.4,   w: 0.44, h: 0.2,  r: 0.04, c: 'wallShade' },
    { name: 'baseR',  x: 0.9,   y: 1.4,   w: 0.44, h: 0.2,  r: 0.04, c: 'wallShade' },
  ],
  anims: {
    closed: { len: 1, tracks: { light: { a: [[0, 0], [1, 0]] } } },
    open: {
      len: 0.8, loop: false, next: 'opened',
      tracks: {
        grille: { sy: [[0, 1, 'in'], [1, 0.05]] },
        light:  { a: [[0, 0], [1, 0.8]] },          // появление света — особый случай
      },
    },
    opened: {
      len: 1.6,
      tracks: {
        grille: { sy: [[0, 0.05], [1, 0.05]] },
        light:  { a: [[0, 0.8, 'sine'], [0.5, 0.45, 'sine'], [1, 0.8]] },
      },
    },
  },
  defaultAnim: 'closed',
});
