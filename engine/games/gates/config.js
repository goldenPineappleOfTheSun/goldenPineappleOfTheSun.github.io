// Весь баланс игры — здесь. Дальность в метрах, урон в единицах здоровья.
window.G = {};
(function (G) {
  'use strict';

  // Категории столкновений Matter.js: персонажи не толкают друг друга
  G.CAT = { WORLD: 1, PLAYER: 2, ENEMY: 4, ITEM: 8, GRENADE: 16, PLATFORM: 32, DEBRIS: 64 };
  G.GRAVITY = 25;

  // max — предел запаса, pack — сколько в одной коробке
  G.AMMO = {
    light: { name: '9 мм', sprite: 'ammoLight', max: 90, pack: 13 },
    rifle: { name: 'автоматные', sprite: 'ammoRifle', max: 60, pack: 10 },
    shell: { name: 'дробь', sprite: 'ammoShell', max: 16, pack: 3 },
  };

  // rate — выстрелов в секунду, range — после неё пуля падает и урона не наносит
  G.WEAPONS = {
    pistol: { name: 'Пистолет', sprite: 'gunPistol', ammo: 'light', dmg: 13, rate: 4, range: 11, speed: 34, spread: 1.2, pellets: 1, muzzle: 0.3, kick: 0.05,
      text: 'Слабый, но надёжный. Патроны 9 мм.' },
    smg: { name: 'Пистолет-пулемёт', sprite: 'gunSmg', ammo: 'light', dmg: 9, rate: 12, range: 11, speed: 34, spread: 4, pellets: 1, muzzle: 0.45, kick: 0.05,
      text: 'Высокая скорострельность. Патроны 9 мм.' },
    rifle: { name: 'Автомат', sprite: 'gunRifle', ammo: 'rifle', dmg: 22, rate: 6.5, range: 19, speed: 46, spread: 1.8, pellets: 1, muzzle: 0.7, kick: 0.08,
      text: 'Бьёт дальше всех, высокий урон.' },
    shotgun: { name: 'Дробовик', sprite: 'gunShotgun', ammo: 'shell', dmg: 15, rate: 1.05, range: 5.5, speed: 30, spread: 8, pellets: 8, muzzle: 0.7, kick: 0.22,
      text: 'Огромный урон, но только вблизи и редко.' },
  };

  G.PLAYER = {
    hp: 100, speed: 6.6, crouchSpeed: 2.4, jump: 12.4,
    medkits: 3, medkitTo: 80,                 // аптечка поднимает здоровье до 80 %
    melee: { dmg: 28, reach: 1.35, cd: 0.45 },
    start: { light: 45, rifle: 0, shell: 0, medkits: 1, grenades: 2 },
  };
  // Метательное: один слот — либо гранаты, либо коктейли
  G.THROWN = {
    grenade: { name: 'Гранаты', one: 'граната', sprite: 'grenade', max: 4, text: 'Ломают укрытия и сбивают щит' },
    molotov: { name: 'Коктейли Молотова', one: 'коктейль', sprite: 'molotov', max: 3, text: 'Лужа огня на 20 секунд. Горят все, кто в неё попал, и ты тоже' },
  };
  G.MOLOTOV = { time: 20, radius: 2.2, burn: { t: 4, dps: 11 }, playerBurn: { t: 3, dps: 5 } };
  // Отравление игрока (зомби, дротики): 10 секунд
  G.PLAYER_POISON = { t: 10, dps: 1.5 };
  G.TRAPS = {
    dart: { dmg: 8, foeDmg: 14, speed: 20, reload: 3 },
    axe: { dmg: 30, foeDmg: 70, reload: 3 },
    pit: { delay: 0.55 },
  };
  G.GOLD = { mob: 1, boss: 5 };

  G.GRENADE = { dmg: 110, radius: 3, fuse: 1.5, selfFactor: 0.45 };

  // Доля урона, которую принимает на себя броня, пока не разбита
  G.ARMOR_ABSORB = 0.7;

  // Особые эффекты. Уровень растёт при повторном выборе (до 3)
  G.EFFECTS = {
    poison: { name: 'Яд', color: 'lime', time: 10, dps: [3, 5, 8], text: (l) => `Медленно отнимает здоровье 10 секунд, проходит сквозь броню. ${[3, 5, 8][l]} ед./с` },
    fire: { name: 'Огонь', color: 'orange', time: 4, dps: [9, 14, 20], text: (l) => `Поджигает противников на 4 секунды. ${[9, 14, 20][l]} ед./с` },
    ice: { name: 'Лёд', color: 'sky', time: 3, chance: [0.06, 0.1, 0.15], freeze: 30, freezeBoss: 3,
      text: (l) => `Замедляет вдвое. Шанс ${[6, 10, 15][l]} % заморозить на 30 секунд (мини-босса — на 3)` },
  };
  G.EFFECT_MAX = 3;

  // Лавка после комнаты: первый уровень улучшения — 5 монет, следующие — 10.
  // Каждая покупка навсегда усиливает противников (THREAT) в следующих комнатах.
  G.PRICE = (level) => (level === 0 ? 5 : 10);
  G.THREAT = { hp: 0.04, dmg: 0.03 };
  G.PERKS = {
    ammo: { name: 'Подсумки', max: 3, k: 0.4, text: (l) => `Запас всех патронов больше на ${(l + 1) * 40} %` },
    jump: { name: 'Двойной прыжок', max: 1, text: () => 'Ещё один прыжок в воздухе' },
    pierce: { name: 'Пробивной удар', max: 1, text: () => 'Удар вблизи (F) проходит сквозь щиты и магическую защиту' },
    luck: { name: 'Жажда золота', max: 2, coin: 0.4, crowd: 0.25, text: (l) => `Шанс ${(l + 1) * 40} % на лишнюю монету, но противников больше на ${(l + 1) * 25} %` },
  };

  G.ENEMIES = {
    goblin: { sprite: 'goblin', scale: 1.05, hp: 32, armor: 14, armorChance: 0.35, speed: 5, jump: 11.8, dmg: 8, poise: 12, drop: 0.4 },
    orc: { sprite: 'orc', scale: 1.4, hp: 95, armor: 50, armorChance: 0.6, speed: 2.3, jump: 11.8, dmg: 20, poise: 45, drop: 0.65 },
    elf: { sprite: 'elf', scale: 1.25, hp: 48, armor: 22, armorChance: 0.45, speed: 3.3, jump: 12, dmg: 11, meleeDmg: 7, poise: 20, drop: 0.55 },
    skeleton: { sprite: 'skeleton', scale: 1.25, hp: 55, armor: 0, armorChance: 0, speed: 2.7, jump: 11.8, dmg: 13, poise: 26, drop: 0.45, guardHp: 70 },
    zombie: { sprite: 'zombie', scale: 1.35, hp: 190, armor: 0, armorChance: 0, speed: 1.6, jump: 11.8, dmg: 9, poise: 70, drop: 0.6 },
    knight: { sprite: 'spearKnight', scale: 1.75, hp: 720, armor: 0, boss: true, name: 'Рыцарь', speed: 2.2, dmg: 22, chargeDmg: 24, slamDmg: 16, poise: Infinity },
    hunter: { sprite: 'elfHunter', scale: 1.45, hp: 650, armor: 0, boss: true, name: 'Эльф-охотник', speed: 4, jump: 12, fastDmg: 6, rainDmg: 12, snipeDmg: 34, kickDmg: 10, poise: Infinity },
    lich: { sprite: 'lich', scale: 1.7, hp: 800, armor: 0, boss: true, name: 'Лич', speed: 3, boltDmg: 10, novaDmg: 9, poise: Infinity },
  };

  // Порядок комнат: чьё логово (name, theme), планировка (layout) и кто внутри.
  // find — оружие, лежащее в комнате; hp — множитель здоровья боссов
  G.ROOMS = [
    { name: 'Гнездо гоблинов', layout: 'hall', theme: 'nest', foes: { goblin: 6 }, find: 'smg' },
    { name: 'Лагерь орков', layout: 'camp', theme: 'camp', foes: { orc: 5 } },
    { name: 'Эльфийская роща', layout: 'ruins', theme: 'forest', foes: { elf: 6 }, find: 'shotgun' },
    { name: 'Зал рыцаря', layout: 'arena', theme: 'fort', foes: { knight: 1 } },
    { name: 'Склеп скелетов', layout: 'crypt', theme: 'crypt', foes: { skeleton: 7 } },
    { name: 'Кладбище зомби', layout: 'grave', theme: 'grave', foes: { zombie: 6 }, find: 'rifle' },
    { name: 'Орда', layout: 'bridges', theme: 'camp', foes: { orc: 4, goblin: 6 } },
    { name: 'Поляна охотника', layout: 'grove', theme: 'forest', foes: { hunter: 1 } },
    { name: 'Эльфийские башни', layout: 'towers', theme: 'forest', foes: { elf: 9 } },
    { name: 'Катакомбы', layout: 'crypt', theme: 'crypt', foes: { skeleton: 6, zombie: 4 } },
    { name: 'Засада', layout: 'arena', theme: 'fort', foes: { knight: 1, hunter: 1 }, hp: 0.55 },
    { name: 'Трон лича', layout: 'sanctum', theme: 'crypt', foes: { lich: 1, skeleton: 2 } },
  ];
  // Сюда падают через обвал пола
  G.SECRET = { name: 'Подземелье', layout: 'cellar', theme: 'crypt', foes: { zombie: 2, skeleton: 2 } };
})(window.G);
