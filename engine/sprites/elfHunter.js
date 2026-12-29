// Эльф-охотник — мини-босс игры «Врата». Смотрит вправо. Капюшон, маска, плащ, большой лук. Лук — ребёнок ближней руки; тетива и стрела — отдельные
// группы: натяжение делается смещением, стрела появляется через прозрачность (особый случай).
// Анимация draw держит натянутую тетиву, пока игра не включит attack (выстрел).
Sprites.define({
  id: 'elfHunter',
  title: 'Эльф-охотник',
  size: 1,
  hitbox: [0, 0.03, 0.38, 0.94],

  palette: {
    fair: '#e4c3a6', fairShade: '#b99378', leaf: '#5a4a8c', leafDark: '#3a2f63',
    hood: '#2c5a4c', hoodDark: '#1d3d35', gold: '#d9b45a', glow: '#8ff0c0',
  },

  groups: {
    root:   { pivot: [0, 0.5] },
    body:   { pivot: [0, 0.3] },
    head:   { parent: 'body', pivot: [0.02, -0.05] },
    armB:   { parent: 'body', pivot: [-0.14, 0] },
    armF:   { parent: 'body', pivot: [0.16, 0] },
    bow:    { parent: 'armF', pivot: [0.36, 0.06] },
    string: { parent: 'bow', pivot: [0.27, 0.06] },
    arrow:  { parent: 'string', pivot: [0.3, 0.06] },
    legB:   { pivot: [-0.07, 0.29] },
    legF:   { pivot: [0.09, 0.29] },
  },

  parts: [
    { name: 'quiver',  g: 'body', x: -0.22, y: 0.06,  w: 0.11, h: 0.32, r: 0.03, c: 'woodDark' },
    { name: 'fletch',  g: 'body', x: -0.22, y: -0.13, w: 0.09, h: 0.07, r: 0.02, c: 'paper' },
    { name: 'legB',    g: 'legB', x: -0.07, y: 0.38,  w: 0.11, h: 0.2,  r: 0.03, c: 'leafDark' },
    { name: 'bootB',   g: 'legB', x: -0.05, y: 0.455, w: 0.15, h: 0.09, r: [0.03, 0.05, 0.03, 0.03], c: 'woodDark' },

    { name: 'cape',    g: 'body', x: -0.13, y: 0.14,  w: 0.26, h: 0.5,  r: [0.1, 0.02, 0.02, 0.1], c: 'hoodDark' },
    { name: 'torso',   g: 'body', x: 0,     y: 0.12,  w: 0.32, h: 0.38, r: [0.1, 0.1, 0.03, 0.03], c: 'leaf' },
    { name: 'skirt',   g: 'body', x: 0,     y: 0.29,  w: 0.36, h: 0.08, r: [0.02, 0.02, 0.04, 0.04], c: 'leafDark' },
    { name: 'belt',    g: 'body', x: 0,     y: 0.23,  w: 0.32, h: 0.05, r: 0.02, c: 'woodDark' },
    { name: 'strap',   g: 'body', x: 0.03,  y: 0.1,   w: 0.07, h: 0.24, r: 0.02, c: 'gold' },
    { name: 'collar',  g: 'body', x: 0.02,  y: -0.04, w: 0.24, h: 0.07, r: 0.03, c: 'leafDark' },

    { name: 'legF',    g: 'legF', x: 0.09,  y: 0.38,  w: 0.11, h: 0.2,  r: 0.03, c: 'leafDark' },
    { name: 'bootF',   g: 'legF', x: 0.11,  y: 0.455, w: 0.15, h: 0.09, r: [0.03, 0.05, 0.03, 0.03], c: 'wood' },

    { name: 'face',    g: 'head', x: 0.03,  y: -0.24, w: 0.38, h: 0.38, r: [0.12, 0.12, 0.14, 0.14], c: 'fair' },
    { name: 'ear',     g: 'head', x: -0.13, y: -0.24, w: 0.24, h: 0.07, r: [0.03, 0.03, 0.03, 0.01], c: 'fairShade' },
    { name: 'hoodTop', g: 'head', x: -0.01, y: -0.4,  w: 0.48, h: 0.18, r: [0.14, 0.1, 0.02, 0.02], c: 'hood' },
    { name: 'hoodBack', g: 'head', x: -0.17, y: -0.22, w: 0.18, h: 0.4, r: [0.06, 0.02, 0.04, 0.1], c: 'hood' },
    { name: 'hoodTip', g: 'head', x: -0.29, y: -0.36, w: 0.12, h: 0.1, r: [0.05, 0, 0, 0.05], c: 'hoodDark' },
    { name: 'mask',    g: 'head', x: 0.08,  y: -0.12, w: 0.3,  h: 0.15, r: [0.02, 0.03, 0.09, 0.05], c: 'leafDark' },
    { name: 'eyes',    g: 'head', x: 0.13,  y: -0.25, w: 0.16, h: 0.05, r: 0.02, c: 'glow' },

    { name: 'arrow',   g: 'arrow', x: 0.45, y: 0.06,  w: 0.36, h: 0.04, r: 0.01, c: 'wood' },
    { name: 'arrowTip', g: 'arrow', x: 0.65, y: 0.06, w: 0.07, h: 0.07, r: [0, 0.03, 0.03, 0], c: 'mist' },
    { name: 'string',  g: 'string', x: 0.27, y: 0.06, w: 0.02, h: 0.84, r: 0.01, c: 'paper' },
    { name: 'limbT',   g: 'bow',  x: 0.32,  y: -0.3,  w: 0.14, h: 0.14, r: [0.02, 0.08, 0.02, 0.02], c: 'woodDark' },
    { name: 'limbB',   g: 'bow',  x: 0.32,  y: 0.42,  w: 0.14, h: 0.14, r: [0.02, 0.02, 0.08, 0.02], c: 'woodDark' },
    { name: 'stave',   g: 'bow',  x: 0.38,  y: 0.06,  w: 0.07, h: 0.62, r: 0.03, c: 'gold' },
    { name: 'armB',    g: 'armB', x: 0.05,  y: 0.07,  w: 0.24, h: 0.09, r: 0.045, c: 'leafDark' },
    { name: 'armF',    g: 'armF', x: 0.26,  y: 0.05,  w: 0.24, h: 0.1,  r: 0.05, c: 'leaf' },
    { name: 'handF',   g: 'armF', x: 0.38,  y: 0.06,  w: 0.1,  h: 0.1,  r: 0.04, c: 'fair' },
  ],

  anims: {
    idle: {
      len: 1.7,
      tracks: {
        body:  { sy: [[0, 1, 'sine'], [0.5, 0.97, 'sine'], [1, 1]] },
        head:  { y:  [[0, 0, 'sine'], [0.5, 0.01, 'sine'], [1, 0]] },
        arrow: { a: [[0, 0], [1, 0]] },
      },
    },
    walk: {
      len: 0.42,
      tracks: {
        legF: {
          x: [[0, 0.08, 'sine'], [0.5, -0.08, 'sine'], [1, 0.08]],
          y: [[0, 0], [0.5, 0, 'out'], [0.75, -0.08, 'in'], [1, 0]],
        },
        legB: {
          x: [[0, -0.08, 'sine'], [0.5, 0.08, 'sine'], [1, -0.08]],
          y: [[0, 0, 'out'], [0.25, -0.08, 'in'], [0.5, 0], [1, 0]],
        },
        body:  { y: [[0, 0, 'sine'], [0.25, -0.025, 'sine'], [0.5, 0, 'sine'], [0.75, -0.025, 'sine'], [1, 0]] },
        arrow: { a: [[0, 0], [1, 0]] },
      },
    },
    jump: {
      len: 0.3, loop: false,
      tracks: {
        root:  { sx: [[0, 0.87, 'out'], [1, 1]], sy: [[0, 1.13, 'out'], [1, 1]] },
        legF:  { y: [[0, 0, 'out'], [1, -0.07]] },
        legB:  { y: [[0, 0, 'out'], [1, -0.03]], x: [[0, 0], [1, -0.04]] },
        arrow: { a: [[0, 0], [1, 0]] },
      },
    },
    draw: {
      len: 0.35, loop: false,
      tracks: {
        string: { x: [[0, 0, 'out'], [1, -0.15]] },
        armB:   { x: [[0, 0.1, 'out'], [1, -0.05]] },
        body:   { x: [[0, 0, 'out'], [1, -0.02]] },
      },
    },
    // выстрел: стрелу выпускает сама игра, здесь только отдача
    attack: {
      len: 0.16, loop: false, next: 'idle',
      tracks: {
        string: { x: [[0, 0.03, 'out'], [1, 0]] },
        arrow:  { a: [[0, 0], [1, 0]] },
        armB:   { x: [[0, -0.1, 'inOut'], [1, 0]] },
        body:   { x: [[0, 0.03, 'inOut'], [1, 0]] },
      },
    },
    // удар луком вблизи
    melee: {
      len: 0.5, loop: false, next: 'idle',
      events: [[0.5, 'hit']],
      tracks: {
        armF:  { x: [[0, 0, 'out'], [0.4, -0.12, 'in'], [0.5, 0.18], [0.7, 0.18, 'inOut'], [1, 0]] },
        body:  { x: [[0, 0, 'out'], [0.4, -0.04, 'in'], [0.5, 0.06], [1, 0]] },
        arrow: { a: [[0, 0], [1, 0]] },
      },
    },
    hurt: {
      len: 0.32, loop: false, next: 'idle',
      tracks: {
        root:  { x: [[0, -0.07, 'out'], [1, 0]], sx: [[0, 0.9, 'out'], [1, 1]], sy: [[0, 1.08, 'out'], [1, 1]] },
        arrow: { a: [[0, 0], [1, 0]] },
      },
    },
  },
});
