// Гоблин с кинжалом. Мелкий, большеголовый, уши торчат за рамку. Смотрит вправо.
// Блоки armor* — броня: игра «Врата» убирает их, когда броня разбита.
Sprites.define({
  id: 'goblin',
  title: 'Гоблин',
  size: 1,
  hitbox: [0.02, 0.1, 0.44, 0.8],

  palette: {
    gob: '#b3c24a', gobShade: '#87963a', gobDark: '#5d6a28',
    rag: '#7b4a5e', ragDark: '#54324a', tusk: '#f2ead0', leather: '#7a4e2d',
  },

  groups: {
    root: { pivot: [0, 0.5] },
    body: { pivot: [0, 0.34] },
    head: { parent: 'body', pivot: [0.03, 0.08] },
    ears: { parent: 'head', pivot: [0, -0.12] },
    armB: { parent: 'body', pivot: [-0.17, 0.12] },
    armF: { parent: 'body', pivot: [0.18, 0.12] },
    legB: { pivot: [-0.07, 0.34] },
    legF: { pivot: [0.09, 0.34] },
  },

  parts: [
    { name: 'armB',   g: 'armB', x: -0.18, y: 0.2,   w: 0.1,  h: 0.2,  r: 0.05, c: 'gobShade' },
    { name: 'legB',   g: 'legB', x: -0.07, y: 0.41,  w: 0.11, h: 0.16, r: 0.03, c: 'gobShade' },
    { name: 'footB',  g: 'legB', x: -0.04, y: 0.465, w: 0.17, h: 0.07, r: [0.03, 0.04, 0.02, 0.02], c: 'gobDark' },

    { name: 'torso',  g: 'body', x: 0,     y: 0.21,  w: 0.36, h: 0.3,  r: [0.1, 0.1, 0.06, 0.06], c: 'rag' },
    { name: 'belt',   g: 'body', x: 0,     y: 0.3,   w: 0.36, h: 0.06, r: 0.02, c: 'leather' },
    { name: 'armorChest', g: 'body', x: 0.03, y: 0.18, w: 0.3, h: 0.18, r: [0.04, 0.04, 0.06, 0.06], c: 'stone' },
    { name: 'neck',   g: 'body', x: 0.03,  y: 0.08,  w: 0.26, h: 0.06, r: 0.03, c: 'ragDark' },

    { name: 'legF',   g: 'legF', x: 0.09,  y: 0.41,  w: 0.11, h: 0.16, r: 0.03, c: 'gob' },
    { name: 'footF',  g: 'legF', x: 0.12,  y: 0.465, w: 0.17, h: 0.07, r: [0.03, 0.04, 0.02, 0.02], c: 'gobDark' },

    { name: 'earB',   g: 'ears', x: -0.3,  y: -0.15, w: 0.28, h: 0.12, r: [0.02, 0.05, 0.05, 0.1], c: 'gobShade' },
    { name: 'earIn',  g: 'ears', x: -0.27, y: -0.14, w: 0.16, h: 0.05, r: 0.025, c: 'gobDark' },
    { name: 'face',   g: 'head', x: 0.04,  y: -0.11, w: 0.46, h: 0.36, r: [0.15, 0.15, 0.12, 0.12], c: 'gob' },
    { name: 'eyeB',   g: 'head', x: 0.07,  y: -0.14, w: 0.1,  h: 0.1,  r: 0.05, c: 'yellow' },
    { name: 'eyeF',   g: 'head', x: 0.21,  y: -0.14, w: 0.1,  h: 0.1,  r: 0.05, c: 'yellow' },
    { name: 'pupilB', g: 'head', x: 0.09,  y: -0.135, w: 0.04, h: 0.06, r: 0.02, c: 'ink' },
    { name: 'pupilF', g: 'head', x: 0.23,  y: -0.135, w: 0.04, h: 0.06, r: 0.02, c: 'ink' },
    { name: 'nose',   g: 'head', x: 0.31,  y: -0.07, w: 0.14, h: 0.08, r: [0.03, 0.04, 0.04, 0.02], c: 'gobShade' },
    { name: 'mouth',  g: 'head', x: 0.15,  y: 0.0,   w: 0.22, h: 0.04, r: 0.02, c: 'ink' },
    { name: 'tooth',  g: 'head', x: 0.2,   y: -0.01, w: 0.04, h: 0.05, r: 0.01, c: 'tusk' },
    { name: 'armorHelm', g: 'head', x: 0.02, y: -0.27, w: 0.44, h: 0.12, r: [0.1, 0.1, 0.02, 0.02], c: 'stone' },
    { name: 'armorRim', g: 'head', x: 0.03, y: -0.21, w: 0.5, h: 0.04, r: 0.02, c: 'shade' },

    { name: 'armF',   g: 'armF', x: 0.2,   y: 0.2,   w: 0.1,  h: 0.2,  r: 0.05, c: 'gob' },
    { name: 'blade',  g: 'armF', x: 0.42,  y: 0.27,  w: 0.26, h: 0.07, r: [0.01, 0.05, 0.02, 0.01], c: 'mist' },
    { name: 'guard',  g: 'armF', x: 0.28,  y: 0.27,  w: 0.04, h: 0.13, r: 0.015, c: 'woodDark' },
    { name: 'fist',   g: 'armF', x: 0.21,  y: 0.27,  w: 0.11, h: 0.09, r: 0.04, c: 'gobShade' },
  ],

  anims: {
    idle: {
      len: 1.1,
      tracks: {
        body: { sy: [[0, 1, 'sine'], [0.5, 0.95, 'sine'], [1, 1]] },
        ears: { y:  [[0, 0, 'sine'], [0.5, 0.02, 'sine'], [1, 0]] },
      },
    },
    walk: {
      len: 0.34,
      tracks: {
        legF: {
          x: [[0, 0.08, 'sine'], [0.5, -0.08, 'sine'], [1, 0.08]],
          y: [[0, 0], [0.5, 0, 'out'], [0.75, -0.07, 'in'], [1, 0]],
        },
        legB: {
          x: [[0, -0.08, 'sine'], [0.5, 0.08, 'sine'], [1, -0.08]],
          y: [[0, 0, 'out'], [0.25, -0.07, 'in'], [0.5, 0], [1, 0]],
        },
        body: { y: [[0, 0, 'sine'], [0.25, -0.04, 'sine'], [0.5, 0, 'sine'], [0.75, -0.04, 'sine'], [1, 0]] },
        ears: { y: [[0, -0.02, 'sine'], [0.25, 0.03, 'sine'], [0.5, -0.02, 'sine'], [0.75, 0.03, 'sine'], [1, -0.02]] },
        armF: { x: [[0, -0.03, 'sine'], [0.5, 0.03, 'sine'], [1, -0.03]] },
      },
    },
    jump: {
      len: 0.3, loop: false,
      tracks: {
        root: { sx: [[0, 0.85, 'out'], [1, 1]], sy: [[0, 1.15, 'out'], [1, 1]] },
        legF: { y: [[0, 0, 'out'], [1, -0.05]] },
        ears: { y: [[0, 0.04, 'out'], [1, -0.03]] },
        armF: { y: [[0, 0, 'out'], [1, -0.1]] },
      },
    },
    // короткий замах назад и колющий выпад
    attack: {
      len: 0.55, loop: false, next: 'idle',
      events: [[0.55, 'hit']],
      tracks: {
        armF: { x: [[0, 0, 'out'], [0.45, -0.16, 'in'], [0.55, 0.16], [0.75, 0.16, 'inOut'], [1, 0]], y: [[0, 0, 'out'], [0.45, -0.08, 'in'], [0.55, -0.04], [1, 0]] },
        body: { x: [[0, 0, 'out'], [0.45, -0.06, 'in'], [0.55, 0.08], [0.75, 0.08, 'inOut'], [1, 0]] },
      },
    },
    hurt: {
      len: 0.3, loop: false, next: 'idle',
      tracks: {
        root: { x: [[0, -0.08, 'out'], [1, 0]], sx: [[0, 0.88, 'out'], [1, 1]], sy: [[0, 1.1, 'out'], [1, 1]] },
        ears: { y: [[0, -0.05, 'out'], [1, 0]] },
      },
    },
  },
});
