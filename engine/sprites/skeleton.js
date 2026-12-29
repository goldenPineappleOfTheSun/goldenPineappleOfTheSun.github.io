// Скелет с мечом и круглым щитом. Смотрит вправо.
// Щит рисуется поверх корпуса и закрывает его спереди; в attack уходит назад — корпус открыт.
Sprites.define({
  id: 'skeleton',
  title: 'Скелет',
  size: 1,
  hitbox: [0, 0.03, 0.4, 0.94],
  palette: { bone: '#e8e2cf', boneShade: '#bdb49a', boneDark: '#8d846c', rust: '#9a5a3c', cloth: '#4d4a6b', eye: '#6fd6e8' },
  groups: {
    root:   { pivot: [0, 0.5] },
    body:   { pivot: [0, 0.3] },
    head:   { parent: 'body', pivot: [0.02, -0.08] },
    jaw:    { parent: 'head', pivot: [0.08, -0.12] },
    armF:   { parent: 'body', pivot: [-0.12, 0] },
    shield: { parent: 'body', pivot: [0.28, 0.1] },
    legB:   { pivot: [-0.08, 0.29] },
    legF:   { pivot: [0.1, 0.29] },
  },
  parts: [
    { name: 'legB', g: 'legB', x: -0.08, y: 0.37, w: 0.07, h: 0.2, r: 0.03, c: 'boneShade' },
    { name: 'footB', g: 'legB', x: -0.05, y: 0.465, w: 0.15, h: 0.07, r: 0.03, c: 'boneDark' },
    { name: 'spine', g: 'body', x: 0, y: 0.14, w: 0.08, h: 0.34, r: 0.02, c: 'boneDark' },
    { name: 'chest', g: 'body', x: 0, y: 0.05, w: 0.32, h: 0.09, r: 0.04, c: 'bone' },
    { name: 'ribA', g: 'body', x: 0.01, y: 0.14, w: 0.28, h: 0.06, r: 0.03, c: 'bone' },
    { name: 'ribB', g: 'body', x: 0.01, y: 0.215, w: 0.24, h: 0.05, r: 0.025, c: 'boneShade' },
    { name: 'loin', g: 'body', x: 0, y: 0.29, w: 0.3, h: 0.1, r: [0.03, 0.03, 0.05, 0.05], c: 'cloth' },
    { name: 'neck', g: 'body', x: 0.01, y: -0.04, w: 0.1, h: 0.08, r: 0.02, c: 'boneDark' },
    { name: 'legF', g: 'legF', x: 0.1, y: 0.37, w: 0.07, h: 0.2, r: 0.03, c: 'bone' },
    { name: 'footF', g: 'legF', x: 0.13, y: 0.465, w: 0.15, h: 0.07, r: 0.03, c: 'boneShade' },
    { name: 'skull', g: 'head', x: 0.03, y: -0.29, w: 0.42, h: 0.34, r: [0.16, 0.16, 0.08, 0.1], c: 'bone' },
    { name: 'crack', g: 'head', x: -0.08, y: -0.4, w: 0.05, h: 0.1, r: 0.01, c: 'boneShade' },
    { name: 'socketB', g: 'head', x: 0.07, y: -0.27, w: 0.1, h: 0.12, r: 0.04, c: 'ink' },
    { name: 'socketF', g: 'head', x: 0.2, y: -0.27, w: 0.1, h: 0.12, r: 0.04, c: 'ink' },
    { name: 'eyeB', g: 'head', x: 0.08, y: -0.26, w: 0.04, h: 0.05, r: 0.02, c: 'eye' },
    { name: 'eyeF', g: 'head', x: 0.21, y: -0.26, w: 0.04, h: 0.05, r: 0.02, c: 'eye' },
    { name: 'nose', g: 'head', x: 0.15, y: -0.18, w: 0.05, h: 0.05, r: 0.01, c: 'boneDark' },
    { name: 'jaw', g: 'jaw', x: 0.1, y: -0.11, w: 0.27, h: 0.08, r: [0.01, 0.01, 0.05, 0.05], c: 'boneShade' },
    { name: 'teeth', g: 'jaw', x: 0.13, y: -0.15, w: 0.2, h: 0.04, r: 0.01, c: 'bone' },
    { name: 'blade', g: 'armF', x: 0.36, y: 0.17, w: 0.5, h: 0.08, r: [0.01, 0.05, 0.02, 0.01], c: 'mist' },
    { name: 'rustA', g: 'armF', x: 0.32, y: 0.18, w: 0.12, h: 0.04, r: 0.01, c: 'rust' },
    { name: 'guard', g: 'armF', x: 0.09, y: 0.17, w: 0.05, h: 0.18, r: 0.02, c: 'rust' },
    { name: 'armF', g: 'armF', x: -0.11, y: 0.09, w: 0.08, h: 0.2, r: 0.04, c: 'bone' },
    { name: 'hand', g: 'armF', x: -0.02, y: 0.17, w: 0.16, h: 0.08, r: 0.04, c: 'boneShade' },
    { name: 'shield', g: 'shield', x: 0.3, y: 0.12, w: 0.18, h: 0.46, r: 0.09, c: 'woodDark' },
    { name: 'board', g: 'shield', x: 0.31, y: 0.12, w: 0.12, h: 0.38, r: 0.06, c: 'wood' },
    { name: 'boss', g: 'shield', x: 0.35, y: 0.12, w: 0.12, h: 0.14, r: 0.05, c: 'stone' },
    { name: 'rim', g: 'shield', x: 0.31, y: -0.02, w: 0.14, h: 0.04, r: 0.01, c: 'rust' },
  ],
  anims: {
    idle: {
      len: 1.4,
      tracks: {
        body: { y: [[0, 0, 'sine'], [0.5, 0.012, 'sine'], [1, 0]] },
        jaw:  { y: [[0, 0, 'step'], [0.8, 0.02, 'step'], [0.9, 0, 'step'], [1, 0]] },
      },
    },
    walk: {
      len: 0.55,
      tracks: {
        legF: {
          x: [[0, 0.08, 'sine'], [0.5, -0.08, 'sine'], [1, 0.08]],
          y: [[0, 0], [0.5, 0, 'out'], [0.75, -0.06, 'in'], [1, 0]],
        },
        legB: {
          x: [[0, -0.08, 'sine'], [0.5, 0.08, 'sine'], [1, -0.08]],
          y: [[0, 0, 'out'], [0.25, -0.06, 'in'], [0.5, 0], [1, 0]],
        },
        body: { y: [[0, 0, 'sine'], [0.25, -0.03, 'sine'], [0.5, 0, 'sine'], [0.75, -0.03, 'sine'], [1, 0]] },
        jaw:  { y: [[0, 0, 'sine'], [0.25, 0.02, 'sine'], [0.5, 0, 'sine'], [0.75, 0.02, 'sine'], [1, 0]] },
      },
    },
    // щит отходит назад, меч — замах и укол
    attack: {
      len: 0.85, loop: false, next: 'idle',
      events: [[0.5, 'hit']],
      tracks: {
        shield: { x: [[0, 0, 'out'], [0.25, -0.4], [0.8, -0.4, 'inOut'], [1, 0]] },
        armF:   { x: [[0, 0, 'out'], [0.4, -0.18, 'in'], [0.5, 0.3], [0.72, 0.3, 'inOut'], [1, 0]], y: [[0, 0, 'out'], [0.4, -0.12, 'in'], [0.5, -0.02], [1, 0]] },
        body:   { x: [[0, 0, 'out'], [0.4, -0.05, 'in'], [0.5, 0.07], [0.72, 0.07, 'inOut'], [1, 0]] },
        jaw:    { y: [[0, 0, 'out'], [0.4, 0.05], [0.7, 0.05], [1, 0]] },
      },
    },
    hurt: {
      len: 0.32, loop: false, next: 'idle',
      tracks: {
        root:   { x: [[0, -0.07, 'out'], [1, 0]], sx: [[0, 0.9, 'out'], [1, 1]], sy: [[0, 1.08, 'out'], [1, 1]] },
        shield: { x: [[0, -0.3, 'out'], [1, 0]] },
      },
    },
    // встаёт из костей
    rise: {
      len: 1, loop: false, next: 'idle',
      tracks: { root: { sy: [[0, 0.1, 'out'], [0.8, 1.08], [1, 1]], sx: [[0, 1.4, 'out'], [0.8, 0.96], [1, 1]] } },
    },
  },
});
