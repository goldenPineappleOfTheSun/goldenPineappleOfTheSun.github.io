# Engine

Маленький 2D-движок на HTML/JS. Работает без сервера: открыть `index.html`
двойным кликом (через `file://`). Без сборки и зависимостей, кроме лежащего
локально Matter.js.

| файл | что это |
|---|---|
| `index.html` | меню: список игр и инструментов |
| `games/<имя>/` | **игры — каждая в своей папке** (см. ниже) |
| `games/gates/` | «Врата»: шутер вид сбоку — оружие с дальностью, ловушки, лавка, эффекты, боссы ([описание](games/gates/README.md)) |
| `games/knight/` | «Рыцарь против орков»: меч, прыжок на голову, ящики-снаряды, волны |
| `games/demo/` | демо движка: бег, прыжки, монеты, триггеры, ящики |
| `sprite-lab.html` | просмотр и проверка спрайтов, вставка кода от нейросети |
| `engine/engine.js` | ядро: цикл, сущности, физика, коллизии/триггеры, камера, ввод |
| `engine/sprites.js` | блочные спрайты: формат, валидация, анимация, отрисовка |
| `sprites/*.js` | спрайты (по файлу на спрайт), `sprites/manifest.js` — их список |
| `sprites/README.md` | **формат и стиль спрайтов — инструкция для нейросети** |
| `lib/matter.min.js` | физический движок Matter.js 0.20 (MIT) |

## Соглашения

- **1 юнит = 1 метр.** Ось **Y вниз**. Скорость — м/с, гравитация — м/с²
  (по умолчанию 20).
- Позиция сущности = центр её физического тела.
- Масштаб экрана: `ppm` пикселей на метр (по умолчанию 64), плюс `camera.zoom`.
- Физика идёт фиксированным шагом 1/60 с, отрисовка интерполируется.
- `` ` `` или `F2` — режим отладки (контуры тел, сетка 1 м):
  голубой — статика, красный — динамика, зелёный — стоит на земле, жёлтый — сенсор.

## Игры

Каждая игра — отдельная папка `games/<имя>/` со своим `index.html` (и, если
кода много, `game.js`). Движок и спрайты общие, подключаются относительными
путями. Новую игру добавь ссылкой в корневой `index.html`.

```
games/
  knight/
    index.html   ← подключает ../../lib, ../../engine и game.js
    game.js      ← вся логика игры
```

## Быстрый старт (файл `games/<имя>/index.html`)

```html
<script src="../../lib/matter.min.js"></script>
<script src="../../engine/sprites.js"></script>
<script src="../../engine/engine.js"></script>
<script>
(async () => {
  Sprites.basePath = '../../sprites/';             // общая папка спрайтов
  await Sprites.load(['hero']);                    // только нужные спрайты
  const game = Engine.create({ canvas: '#game', gravity: 25 });

  game.solid(0, 1, 30, 2, { color: 'green' });     // пол, верх на y = 0

  const hero = game.add({
    sprite: 'hero', x: 0, y: -1, tags: ['player'],
    body: { fixedRotation: true, friction: 0 },
    update(dt, g) {
      this.vx = g.input.axis(['ArrowLeft'], ['ArrowRight']) * 6;
      if (g.input.pressed('Space') && this.grounded) this.vy = -10;
      this.play(this.grounded ? (Math.abs(this.vx) > 0.5 ? 'run' : 'idle') : 'jump');
      if (this.vx) this.flip = this.vx < 0;
    },
  });

  game.camera.follow(hero);
  game.start();
})();
</script>
```

## Сущности — `game.add(spec)`

| поле spec | смысл |
|---|---|
| `x, y, angle` | позиция (м) и угол (рад) |
| `sprite, anim` | id спрайта и стартовая анимация |
| `scale, flip, alpha, z` | масштаб, зеркало по X, прозрачность, порядок отрисовки |
| `color, w, h, r` | цветной прямоугольник без спрайта (цвет из палитры) |
| `body` | физическое тело (см. ниже); `true` — по хитбоксу спрайта |
| `tags, name` | для поиска `game.find()` / `game.findAll()` и фильтров |
| любые другие поля | копируются на сущность (свои данные и колбэки) |

`body`: `{ shape: 'box'|'circle', w, h, r, static, sensor, fixedRotation,
friction, frictionStatic, restitution, density, frictionAir, chamfer,
collisionFilter }`. Без размеров тело берётся из `hitbox` спрайта (с учётом `scale`).

Колбэки (все необязательные):

```js
init(game)
update(dt, game)                 // каждый шаг физики, до него
onCollisionStart(other, {nx, ny})  // нормаль от себя к other
onCollisionEnd(other)
onTriggerEnter(other)            // вызывается у обоих, если один из них сенсор
onTriggerExit(other)
onAnimEvent(name)                // события из anims[...].events
onAnimEnd(name)                  // окончание незацикленной анимации
onDestroy()
draw(ctx, game)                  // доп. отрисовка, ctx в метрах сущности
```

Свойства и методы: `vx, vy` (м/с, читаются и пишутся), `setVelocity(vx, vy)`,
`impulse(ix, iy)`, `mass`, `angularVelocity`, `grounded`, `contacts`,
`touching` (в каких сенсорах сейчас), `teleport(x, y)`, `moveTo(x, y)`
(для статичных/движущихся платформ), `play(anim, {restart, blend, speed})`,
`is(tag)`, `destroy()`, `sprite` (экземпляр анимации: `animName`, `speed`,
`finished`, `phase`).

## Игра — `Engine.create(opts)`

`opts`: `canvas`, `ppm`, `gravity`, `background`, `debug`, `snap` (пиксельная
привязка блоков).

```js
game.solid(x, y, w, h, opts)    // статичный блок уровня (центр x,y)
game.trigger({ x, y, w, h, tag, once, visible, onEnter(other), onExit(other) })
game.find('player'); game.findAll('coin')
game.queryRect(x, y, w, h); game.queryPoint(x, y); game.raycast(x1, y1, x2, y2)
game.on('update' | 'lateUpdate' | 'collision' | 'collisionEnd' | 'trigger'
        | 'triggerExit' | 'renderBackground' | 'hud', fn)
game.camera.follow(entity, { lerp, offset: [x, y] }); game.camera.zoom; game.camera.bounds
game.input.down(...codes) / pressed(...) / released(...) / axis(neg[], pos[]) / mouse
game.worldToScreen(x, y); game.screenToWorld(sx, sy)
game.paused; game.gravity; game.debug; game.time
game.physics                     // сам Matter.Engine, если нужно что-то особое
```

## Спрайты

Каждый спрайт — отдельный файл `sprites/<id>.js`, вызывающий
`Sprites.define({...})`. Спрайт собирается из блоков со скруглением и заливкой
цвета из палитры, блоки разложены по **группам** (иерархия с точками опоры),
анимации — ключевые кадры смещения и масштаба групп.

Формат и правила стиля: **[sprites/README.md](sprites/README.md)**.

Процесс:
1. Попросить нейросеть сделать спрайт по шаблону из `sprites/README.md` §7.
2. Открыть `sprite-lab.html` — проверить вид, анимации, предупреждения.
   Код можно вставить прямо в лабораторию (или перетащить `.js` файл) и
   поправить на месте, не перезагружая страницу.
3. Сохранить в `sprites/<id>.js`, добавить id в `sprites/manifest.js`.

Почему загрузка через `<script>`, а не `fetch`/ES-модули: из `file://` браузер
не даёт читать файлы, а обычные скрипты подключать можно.
