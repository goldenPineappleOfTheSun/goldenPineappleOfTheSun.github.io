// Коктейль Молотова.
Sprites.define({
  id: 'molotov',
  title: 'Коктейль Молотова',
  size: 0.5,
  hitbox: [0, 0.03, 0.2, 0.36],
  palette: { glass: '#5f9e6e', glassLight: '#8cc79a' },
  groups: { root: { pivot: [0, 0] } },
  parts: [
    { name: 'bottle', x: 0, y: 0.08, w: 0.2, h: 0.26, r: 0.05, c: 'glass' },
    { name: 'fuel', x: 0, y: 0.12, w: 0.14, h: 0.16, r: 0.03, c: 'orange' },
    { name: 'shine', x: -0.06, y: 0.05, w: 0.04, h: 0.12, r: 0.02, c: 'glassLight' },
    { name: 'neck', x: 0, y: -0.09, w: 0.09, h: 0.1, r: 0.02, c: 'glass' },
    { name: 'rag', x: 0.02, y: -0.15, w: 0.1, h: 0.07, r: 0.02, c: 'paper' },
    { name: 'flame', x: 0.03, y: -0.22, w: 0.1, h: 0.12, r: [0.05, 0.05, 0.03, 0.03], c: 'orange' },
    { name: 'spark', x: 0.03, y: -0.2, w: 0.05, h: 0.06, r: 0.02, c: 'yellow' },
  ],
  anims: { idle: { len: 1, tracks: {} } },
});
