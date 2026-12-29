// Лич — босс игры «Врата». Парит: ног нет, подол мантии колышется. Смотрит вправо.
// Посох — в ближней руке; кристалл (gem) — отдельная группа, разгорается масштабом.
Sprites.define({
  id: 'lich',
  title: 'Лич',
  size: 1,
  hitbox: [0, 0, 0.44, 0.96],
  palette: { robe: '#3f2f66', robeShade: '#2c2049', robeLight: '#5c4691', bone: '#e4dfc8', boneShade: '#b7ae92', gold: '#d9b04a', glow: '#7cf2c4' },
  groups: {
    root:  { pivot: [0, 0] },
    hem:   { pivot: [0, 0.25] },
    body:  { pivot: [0, 0.3] },
    head:  { parent: 'body', pivot: [0.03, -0.1] },
    jaw:   { parent: 'head', pivot: [0.1, -0.16] },
    armB:  { parent: 'body', pivot: [-0.12, 0] },
    armF:  { parent: 'body', pivot: [0.12, 0] },
    gem:   { parent: 'armF', pivot: [0.44, -0.38] },
  },
  parts: [
    { name: 'armB', g: 'armB', x: -0.22, y: 0.07, w: 0.22, h: 0.13, r: 0.05, c: 'robeShade' },
    { name: 'handB', g: 'armB', x: -0.34, y: 0.08, w: 0.1, h: 0.1, r: 0.04, c: 'boneShade' },
    { name: 'tailB', g: 'hem', x: -0.17, y: 0.4, w: 0.16, h: 0.26, r: [0, 0, 0.08, 0.08], c: 'robeShade' },
    { name: 'tailC', g: 'hem', x: 0.02, y: 0.44, w: 0.16, h: 0.26, r: [0, 0, 0.08, 0.08], c: 'robe' },
    { name: 'tailF', g: 'hem', x: 0.18, y: 0.39, w: 0.14, h: 0.24, r: [0, 0, 0.07, 0.07], c: 'robeShade' },
    { name: 'robe', g: 'body', x: 0, y: 0.14, w: 0.46, h: 0.42, r: [0.14, 0.14, 0.04, 0.04], c: 'robe' },
    { name: 'trim', g: 'body', x: 0.07, y: 0.16, w: 0.08, h: 0.38, r: 0.02, c: 'gold' },
    { name: 'sash', g: 'body', x: 0, y: 0.27, w: 0.46, h: 0.06, r: 0.02, c: 'robeLight' },
    { name: 'mantle', g: 'body', x: 0, y: -0.02, w: 0.5, h: 0.13, r: [0.07, 0.07, 0.04, 0.04], c: 'robeLight' },
    { name: 'amulet', g: 'body', x: 0.08, y: 0.07, w: 0.1, h: 0.1, r: 0.04, c: 'glow' },
    { name: 'hood', g: 'head', x: -0.04, y: -0.28, w: 0.44, h: 0.42, r: [0.18, 0.12, 0.04, 0.12], c: 'robeShade' },
    { name: 'skull', g: 'head', x: 0.07, y: -0.26, w: 0.36, h: 0.32, r: [0.12, 0.13, 0.07, 0.06], c: 'bone' },
    { name: 'socketB', g: 'head', x: 0.08, y: -0.25, w: 0.1, h: 0.11, r: 0.03, c: 'ink' },
    { name: 'socketF', g: 'head', x: 0.2, y: -0.25, w: 0.1, h: 0.11, r: 0.03, c: 'ink' },
    { name: 'eyeB', g: 'head', x: 0.09, y: -0.245, w: 0.05, h: 0.05, r: 0.02, c: 'glow' },
    { name: 'eyeF', g: 'head', x: 0.21, y: -0.245, w: 0.05, h: 0.05, r: 0.02, c: 'glow' },
    { name: 'jaw', g: 'jaw', x: 0.12, y: -0.1, w: 0.24, h: 0.08, r: [0.01, 0.01, 0.05, 0.04], c: 'boneShade' },
    { name: 'crown', g: 'head', x: 0.05, y: -0.43, w: 0.42, h: 0.07, r: 0.01, c: 'gold' },
    { name: 'spikeA', g: 'head', x: -0.12, y: -0.5, w: 0.07, h: 0.12, r: [0.03, 0.03, 0, 0], c: 'gold' },
    { name: 'spikeB', g: 'head', x: 0.05, y: -0.52, w: 0.07, h: 0.16, r: [0.03, 0.03, 0, 0], c: 'gold' },
    { name: 'spikeC', g: 'head', x: 0.22, y: -0.5, w: 0.07, h: 0.12, r: [0.03, 0.03, 0, 0], c: 'gold' },
    { name: 'staff', g: 'armF', x: 0.44, y: 0.1, w: 0.06, h: 0.9, r: 0.02, c: 'woodDark' },
    { name: 'claw', g: 'armF', x: 0.44, y: -0.31, w: 0.18, h: 0.08, r: [0.01, 0.01, 0.04, 0.04], c: 'gold' },
    { name: 'gem', g: 'gem', x: 0.44, y: -0.42, w: 0.16, h: 0.18, r: 0.06, c: 'glow' },
    { name: 'core', g: 'gem', x: 0.44, y: -0.42, w: 0.07, h: 0.08, r: 0.03, c: 'white' },
    { name: 'armF', g: 'armF', x: 0.26, y: 0.07, w: 0.28, h: 0.14, r: 0.05, c: 'robeLight' },
    { name: 'handF', g: 'armF', x: 0.43, y: 0.07, w: 0.12, h: 0.11, r: 0.04, c: 'bone' },
  ],
  anims: {
    idle: {
      len: 1.8,
      tracks: {
        root: { y: [[0, 0, 'sine'], [0.5, -0.05, 'sine'], [1, 0]] },
        hem:  { sx: [[0, 1, 'sine'], [0.5, 1.1, 'sine'], [1, 1]], y: [[0, 0, 'sine'], [0.5, 0.03, 'sine'], [1, 0]] },
        gem:  { s: [[0, 1, 'sine'], [0.5, 1.15, 'sine'], [1, 1]] },
      },
    },
    // заносит посох и бросает заклинание
    attack: {
      len: 0.5, loop: false, next: 'idle',
      tracks: {
        armF: { y: [[0, 0, 'out'], [0.4, -0.16, 'in'], [0.55, 0.03], [1, 0]], x: [[0, 0, 'out'], [0.4, -0.04, 'in'], [0.55, 0.1], [1, 0]] },
        gem:  { s: [[0, 1, 'out'], [0.4, 1.7, 'in'], [0.6, 0.8], [1, 1]] },
        jaw:  { y: [[0, 0, 'out'], [0.4, 0.05], [1, 0]] },
      },
    },
    // долгая ворожба: обе руки подняты
    cast: {
      len: 0.5,
      tracks: {
        armF: { y: [[0, -0.16, 'sine'], [0.5, -0.19, 'sine'], [1, -0.16]] },
        armB: { y: [[0, -0.2, 'sine'], [0.5, -0.17, 'sine'], [1, -0.2]] },
        gem:  { s: [[0, 1.3, 'sine'], [0.5, 1.8, 'sine'], [1, 1.3]] },
        jaw:  { y: [[0, 0.05], [1, 0.05]] },
        root: { y: [[0, -0.04, 'sine'], [0.5, -0.07, 'sine'], [1, -0.04]] },
      },
    },
    hurt: {
      len: 0.3, loop: false, next: 'idle',
      tracks: { root: { x: [[0, -0.05, 'out'], [1, 0]], sx: [[0, 0.94, 'out'], [1, 1]] } },
    },
  },
});
