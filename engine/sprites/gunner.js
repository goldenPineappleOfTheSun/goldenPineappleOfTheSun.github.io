// Стрелок — герой игры «Врата». Смотрит вправо.
// Руки — отдельные группы: игра «Врата» убирает их и рисует руки с оружием сама (наводка мышью).
// Pivot ног — в ступнях: в приседе (crouch) ноги сжимаются к полу, туловище опускается.
Sprites.define({
  id: 'gunner',
  title: 'Стрелок',
  size: 1,
  hitbox: [0.01, 0.03, 0.44, 0.94],

  palette: {
    coat: '#4a6272', coatDark: '#33465a', pants: '#3b4058',
    leather: '#7a4e2d', leatherDark: '#4f321d',
  },

  groups: {
    root: { pivot: [0, 0.5] },
    body: { pivot: [0, 0.3] },
    head: { parent: 'body', pivot: [0, -0.02] },
    tail: { parent: 'head', pivot: [-0.22, -0.3] },   // узел банданы
    armB: { parent: 'body', pivot: [-0.2, 0.02] },
    armF: { parent: 'body', pivot: [0.2, 0.02] },
    legB: { pivot: [-0.08, 0.5] },
    legF: { pivot: [0.1, 0.5] },
  },

  parts: [
    { name: 'armB',     g: 'armB', x: -0.2,  y: 0.11,  w: 0.12, h: 0.22, r: 0.06, c: 'coatDark' },
    { name: 'handB',    g: 'armB', x: -0.2,  y: 0.21,  w: 0.11, h: 0.08, r: 0.04, c: 'leatherDark' },

    { name: 'legB',     g: 'legB', x: -0.08, y: 0.38,  w: 0.14, h: 0.2,  r: 0.03, c: 'ink' },
    { name: 'bootB',    g: 'legB', x: -0.06, y: 0.455, w: 0.18, h: 0.09, r: [0.04, 0.05, 0.03, 0.03], c: 'leatherDark' },

    { name: 'torso',    g: 'body', x: 0,     y: 0.14,  w: 0.4,  h: 0.34, r: [0.1, 0.1, 0.05, 0.05], c: 'coat' },
    { name: 'vest',     g: 'body', x: 0.02,  y: 0.13,  w: 0.3,  h: 0.24, r: [0.05, 0.05, 0.03, 0.03], c: 'leather' },
    { name: 'pouchA',   g: 'body', x: -0.04, y: 0.17,  w: 0.09, h: 0.1,  r: 0.02, c: 'leatherDark' },
    { name: 'pouchB',   g: 'body', x: 0.09,  y: 0.17,  w: 0.09, h: 0.1,  r: 0.02, c: 'leatherDark' },
    { name: 'belt',     g: 'body', x: 0,     y: 0.285, w: 0.4,  h: 0.05, r: 0.02, c: 'ink' },
    { name: 'scarf',    g: 'body', x: 0.02,  y: -0.01, w: 0.32, h: 0.08, r: 0.04, c: 'redDark' },

    { name: 'legF',     g: 'legF', x: 0.1,   y: 0.38,  w: 0.14, h: 0.2,  r: 0.03, c: 'pants' },
    { name: 'bootF',    g: 'legF', x: 0.12,  y: 0.455, w: 0.18, h: 0.09, r: [0.04, 0.05, 0.03, 0.03], c: 'leather' },

    { name: 'tail',     g: 'tail', x: -0.3,  y: -0.26, w: 0.16, h: 0.07, r: [0.03, 0, 0, 0.03], c: 'redDark' },
    { name: 'hairBack', g: 'head', x: -0.18, y: -0.22, w: 0.14, h: 0.22, r: [0.02, 0.02, 0.04, 0.07], c: 'woodDark' },
    { name: 'face',     g: 'head', x: 0.02,  y: -0.22, w: 0.44, h: 0.4,  r: 0.14, c: 'skin' },
    { name: 'stubble',  g: 'head', x: 0.08,  y: -0.07, w: 0.3,  h: 0.08, r: [0.02, 0.02, 0.06, 0.06], c: 'skinShade' },
    { name: 'hair',     g: 'head', x: 0,     y: -0.4,  w: 0.44, h: 0.12, r: [0.08, 0.08, 0.02, 0.02], c: 'woodDark' },
    { name: 'band',     g: 'head', x: 0,     y: -0.31, w: 0.48, h: 0.08, r: 0.02, c: 'red' },
    { name: 'eyeB',     g: 'head', x: 0.08,  y: -0.2,  w: 0.06, h: 0.09, r: 0.03, c: 'ink' },
    { name: 'eyeF',     g: 'head', x: 0.18,  y: -0.2,  w: 0.06, h: 0.09, r: 0.03, c: 'ink' },

    { name: 'armF',     g: 'armF', x: 0.2,   y: 0.11,  w: 0.12, h: 0.22, r: 0.06, c: 'coat' },
    { name: 'handF',    g: 'armF', x: 0.2,   y: 0.21,  w: 0.12, h: 0.08, r: 0.04, c: 'leatherDark' },
  ],

  anims: {
    idle: {
      len: 1.6,
      tracks: {
        body: { sy: [[0, 1, 'sine'], [0.5, 0.965, 'sine'], [1, 1]] },
        head: { y:  [[0, 0, 'sine'], [0.5, 0.012, 'sine'], [1, 0]] },
        tail: { y:  [[0, 0, 'sine'], [0.6, 0.02, 'sine'], [1, 0]] },
      },
    },
    run: {
      len: 0.42,
      events: [[0.25, 'step'], [0.75, 'step']],
      tracks: {
        legF: {
          x: [[0, 0.08, 'sine'], [0.5, -0.08, 'sine'], [1, 0.08]],
          y: [[0, 0], [0.5, 0, 'out'], [0.75, -0.08, 'in'], [1, 0]],
        },
        legB: {
          x: [[0, -0.08, 'sine'], [0.5, 0.08, 'sine'], [1, -0.08]],
          y: [[0, 0, 'out'], [0.25, -0.08, 'in'], [0.5, 0], [1, 0]],
        },
        body: { y: [[0, 0, 'sine'], [0.25, -0.03, 'sine'], [0.5, 0, 'sine'], [0.75, -0.03, 'sine'], [1, 0]] },
        tail: { y: [[0, -0.02, 'sine'], [0.25, 0.02, 'sine'], [0.5, -0.02, 'sine'], [0.75, 0.02, 'sine'], [1, -0.02]] },
        armF: { x: [[0, -0.05, 'sine'], [0.5, 0.05, 'sine'], [1, -0.05]] },
        armB: { x: [[0, 0.05, 'sine'], [0.5, -0.05, 'sine'], [1, 0.05]] },
      },
    },
    crouch: {
      len: 0.12, loop: false,
      tracks: {
        body: { y: [[0, 0, 'out'], [1, 0.18]], sy: [[0, 1, 'out'], [1, 0.76]], sx: [[0, 1, 'out'], [1, 1.08]] },
        legF: { sy: [[0, 1, 'out'], [1, 0.45]], x: [[0, 0, 'out'], [1, 0.05]] },
        legB: { sy: [[0, 1, 'out'], [1, 0.45]], x: [[0, 0, 'out'], [1, -0.05]] },
      },
    },
    jump: {
      len: 0.35, loop: false,
      tracks: {
        root: { sx: [[0, 0.87, 'out'], [1, 1]], sy: [[0, 1.13, 'out'], [1, 1]] },
        legF: { y: [[0, 0, 'out'], [1, -0.07]], x: [[0, 0], [1, 0.03]] },
        legB: { y: [[0, 0, 'out'], [1, -0.03]], x: [[0, 0], [1, -0.04]] },
        tail: { y: [[0, 0.03, 'out'], [1, -0.02]] },
      },
    },
    land: {
      len: 0.2, loop: false, next: 'idle',
      tracks: { root: { sx: [[0, 1.14, 'out'], [1, 1]], sy: [[0, 0.84, 'out'], [1, 1]] } },
    },
    hurt: {
      len: 0.25, loop: false, next: 'idle',
      tracks: {
        root: { x: [[0, -0.06, 'out'], [1, 0]], sx: [[0, 0.92, 'out'], [1, 1]], sy: [[0, 1.06, 'out'], [1, 1]] },
        head: { x: [[0, -0.04, 'out'], [1, 0]] },
      },
    },
  },
});
