// Эльф-лучник. Смотрит вправо. Лук — ребёнок ближней руки; тетива и стрела — отдельные
// группы: натяжение делается смещением, стрела появляется через прозрачность (особый случай).
// Блоки armor* — броня: игра «Врата» убирает их, когда броня разбита.
Sprites.define({
  id: 'elf',
  title: 'Эльф-лучник',
  size: 1,
  hitbox: [0, 0.03, 0.38, 0.94],

  palette: {
    fair: '#f0d3b4', fairShade: '#cfa888', hairGold: '#ecd27a', hairDark: '#c2a34e',
    leaf: '#3f8f74', leafDark: '#28604f', gold: '#d9b45a',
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

    { name: 'hairBack', g: 'head', x: -0.16, y: -0.12, w: 0.16, h: 0.42, r: [0.08, 0.02, 0.03, 0.08], c: 'hairDark' },
    { name: 'torso',   g: 'body', x: 0,     y: 0.12,  w: 0.32, h: 0.38, r: [0.1, 0.1, 0.03, 0.03], c: 'leaf' },
    { name: 'skirt',   g: 'body', x: 0,     y: 0.29,  w: 0.36, h: 0.08, r: [0.02, 0.02, 0.04, 0.04], c: 'leafDark' },
    { name: 'armorChest', g: 'body', x: 0.02, y: 0.09, w: 0.27, h: 0.22, r: [0.05, 0.05, 0.08, 0.08], c: 'gold' },
    { name: 'belt',    g: 'body', x: 0,     y: 0.23,  w: 0.32, h: 0.05, r: 0.02, c: 'woodDark' },
    { name: 'collar',  g: 'body', x: 0.02,  y: -0.04, w: 0.24, h: 0.07, r: 0.03, c: 'leafDark' },

    { name: 'legF',    g: 'legF', x: 0.09,  y: 0.38,  w: 0.11, h: 0.2,  r: 0.03, c: 'leafDark' },
    { name: 'bootF',   g: 'legF', x: 0.11,  y: 0.455, w: 0.15, h: 0.09, r: [0.03, 0.05, 0.03, 0.03], c: 'wood' },

    { name: 'face',    g: 'head', x: 0.03,  y: -0.24, w: 0.38, h: 0.38, r: [0.12, 0.12, 0.14, 0.14], c: 'fair' },
    { name: 'hair',    g: 'head', x: 0,     y: -0.4,  w: 0.42, h: 0.12, r: [0.09, 0.08, 0.02, 0.02], c: 'hairGold' },
    { name: 'lock',    g: 'head', x: -0.12, y: -0.25, w: 0.12, h: 0.24, r: [0.02, 0.02, 0.05, 0.05], c: 'hairGold' },
    { name: 'ear',     g: 'head', x: -0.13, y: -0.24, w: 0.24, h: 0.07, r: [0.03, 0.03, 0.03, 0.01], c: 'fairShade' },
    { name: 'eyeB',    g: 'head', x: 0.08,  y: -0.23, w: 0.05, h: 0.09, r: 0.02, c: 'leafDark' },
    { name: 'eyeF',    g: 'head', x: 0.17,  y: -0.23, w: 0.05, h: 0.09, r: 0.02, c: 'leafDark' },
    { name: 'armorHelm', g: 'head', x: 0.01, y: -0.38, w: 0.44, h: 0.13, r: [0.1, 0.1, 0.02, 0.02], c: 'gold' },
    { name: 'armorGem', g: 'head', x: 0.16, y: -0.36, w: 0.06, h: 0.07, r: 0.02, c: 'teal' },

    { name: 'arrow',   g: 'arrow', x: 0.45, y: 0.06,  w: 0.36, h: 0.04, r: 0.01, c: 'wood' },
    { name: 'arrowTip', g: 'arrow', x: 0.65, y: 0.06, w: 0.07, h: 0.07, r: [0, 0.03, 0.03, 0], c: 'mist' },
    { name: 'string',  g: 'string', x: 0.27, y: 0.06, w: 0.02, h: 0.62, r: 0.01, c: 'paper' },
    { name: 'limbT',   g: 'bow',  x: 0.32,  y: -0.2,  w: 0.12, h: 0.12, r: [0.02, 0.08, 0.02, 0.02], c: 'woodDark' },
    { name: 'limbB',   g: 'bow',  x: 0.32,  y: 0.32,  w: 0.12, h: 0.12, r: [0.02, 0.02, 0.08, 0.02], c: 'woodDark' },
    { name: 'stave',   g: 'bow',  x: 0.38,  y: 0.06,  w: 0.06, h: 0.44, r: 0.03, c: 'wood' },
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
    // натянул тетиву → пауза → отпустил
    attack: {
      len: 1, loop: false, next: 'idle',
      events: [[0.7, 'hit']],
      tracks: {
        string: { x: [[0, 0, 'out'], [0.45, -0.15], [0.7, -0.15, 'step'], [0.71, 0.03, 'out'], [0.8, 0], [1, 0]] },
        arrow:  { a: [[0, 0, 'step'], [0.08, 1, 'step'], [0.7, 0, 'step'], [1, 0]] },
        armB:   { x: [[0, 0.1, 'out'], [0.45, -0.05], [0.7, -0.05, 'out'], [0.8, -0.1, 'inOut'], [1, 0]] },
        body:   { x: [[0, 0, 'out'], [0.45, -0.02], [0.7, -0.02, 'out'], [0.76, 0.03, 'inOut'], [1, 0]] },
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
