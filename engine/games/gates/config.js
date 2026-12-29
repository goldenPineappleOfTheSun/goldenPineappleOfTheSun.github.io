// Весь баланс игры — здесь. Дальность в метрах, урон в единицах здоровья.
window.G = {};
(function (G) {
  'use strict';

  // Категории столкновений Matter.js: персонажи не толкают друг друга
  G.CAT = { WORLD: 1, PLAYER: 2, ENEMY: 4, ITEM: 8, GRENADE: 16, PLATFORM: 32, DEBRIS: 64 };
  G.GRAVITY = 25;

  G.AMMO = {
    light: { name: '9 мм', sprite: 'ammoLight', max: 160, pack: 22 },
    rifle: { name: 'автоматные', sprite: 'ammoRifle', max: 120, pack: 18 },
    shell: { name: 'дробь', sprite: 'ammoShell', max: 28, pack: 5 },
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
  G.WEAPON_SLOTS = 3;

  G.PLAYER = {
    hp: 100, speed: 6.6, crouchSpeed: 2.4, jump: 12.4,
    medkits: 3, medkitTo: 80,                 // аптечка поднимает здоровье до 80 %
    grenades: 4,
    melee: { dmg: 28, reach: 1.35, cd: 0.45 },
    start: { light: 60, rifle: 0, shell: 0, medkits: 1, grenades: 2 },
  };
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

  G.ENEMIES = {
    goblin: { sprite: 'goblin', scale: 1.05, hp: 32, armor: 14, armorChance: 0.35, speed: 5, jump: 11.8, dmg: 8, poise: 12, drop: 0.4 },
    orc: { sprite: 'orc', scale: 1.4, hp: 95, armor: 50, armorChance: 0.6, speed: 2.3, jump: 11.8, dmg: 20, poise: 45, drop: 0.65 },
    elf: { sprite: 'elf', scale: 1.25, hp: 48, armor: 22, armorChance: 0.45, speed: 3.3, jump: 12, dmg: 11, meleeDmg: 7, poise: 20, drop: 0.55 },
    knight: { sprite: 'spearKnight', scale: 1.75, hp: 720, armor: 0, boss: true, name: 'Рыцарь', speed: 2.2, dmg: 22, chargeDmg: 28, slamDmg: 18, poise: Infinity },
    hunter: { sprite: 'elfHunter', scale: 1.45, hp: 760, armor: 0, boss: true, name: 'Эльф-охотник', speed: 4, jump: 12, fastDmg: 6, rainDmg: 12, snipeDmg: 40, kickDmg: 10, poise: Infinity },
  };

  // Порядок комнат: какая планировка и кто внутри
  G.ROOMS = [
    { layout: 'hall', theme: 'fort', foes: { goblin: 4 }, find: 'smg' },
    { layout: 'bridges', theme: 'fort', foes: { goblin: 4, orc: 1, elf: 1 } },
    { layout: 'ruins', theme: 'forest', foes: { goblin: 3, orc: 2, elf: 2 }, find: 'shotgun' },
    { layout: 'arena', theme: 'fort', foes: { knight: 1 } },
    { layout: 'towers', theme: 'forest', foes: { goblin: 5, orc: 1, elf: 3 }, find: 'rifle' },
    { layout: 'bridges', theme: 'cave', foes: { goblin: 5, orc: 4, elf: 2 } },
    { layout: 'ruins', theme: 'cave', foes: { goblin: 5, orc: 3, elf: 4 } },
    { layout: 'grove', theme: 'forest', foes: { hunter: 1 } },
    { layout: 'towers', theme: 'cave', foes: { goblin: 6, orc: 5, elf: 4 } },
    { layout: 'arena', theme: 'cave', foes: { knight: 1, hunter: 1 }, hp: 0.7 },
  ];
})(window.G);
