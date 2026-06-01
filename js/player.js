// ============== PLAYER ACTIONS ==============
// Player-facing commands: spawn, upgrade, age-advance, auto-spawn.
// NO DOM, NO Canvas. Modifies game state directly.

import { AGES, UPGRADES, HEROES } from './config.js';
import { game, gameStarted } from './state.js';
import { createUnit, applyUpgrades } from './units.js';
import { SoundFX } from './sound.js';

/**
 * Spawn a player unit by type index (0=melee, 1=ranged, 2=support).
 * @param {number} typeIdx
 */
export function spawnUnit(typeIdx) {
  if (!game || game.gameOver || !gameStarted) return;
  const ageData = AGES[game.age];
  const cfg = ageData.units[typeIdx];
  if (!cfg || game.gold < cfg.cost) return;
  game.gold -= cfg.cost;

  const uCfg = applyUpgrades(cfg, game.upgrades);
  const size = 13 + game.age * 3;
  const spawnY = 410 - size * 0.89 + (Math.random() * 6 - 3);
  const u = createUnit(46, spawnY, uCfg, 'player', game.age);
  game.units.push(u);
  game.unitsSpawned++;
  SoundFX.play('unitSpawn');
}

/**
 * Spawn a hero unit for the current age.
 */
export function spawnHero() {
  if (!game || game.gameOver || !gameStarted) return;
  if (game.heroAlive && game.heroAlive.alive) return;
  if (game.heroSpawnedThisWave) return;
  if (game.gold < 300) return;

  const heroDef = HEROES[game.age];
  if (!heroDef) return;
  const ageData = AGES[game.age];
  const meleeUnit = ageData.units[0];

  game.gold -= 300;
  const heroCfg = {
    name: heroDef.name,
    cost: 300,
    hp: Math.floor(meleeUnit.hp * 3),
    dmg: Math.floor(meleeUnit.dmg * 2.5),
    speed: meleeUnit.speed,
    range: 25,
    atkSpeed: meleeUnit.atkSpeed,
    armor: Math.floor((meleeUnit.armor || 0) * 2),
    role: 'melee' // heroes are melee role
  };

  const upgradedCfg = applyUpgrades(heroCfg, game.upgrades);
  const size = 13 + game.age * 3;
  const spawnY = 410 - size * 0.89 + (Math.random() * 6 - 3);
  const u = createUnit(46, spawnY, upgradedCfg, 'player', game.age);
  u.isHero = true;
  u.heroDef = heroDef;
  u.heroActiveCooldown = 0;
  u.heroActiveTimer = 0;
  u.abilityState = {};

  game.heroAlive = u;
  game.heroSpawnedThisWave = true;
  game.units.push(u);

  // Track hero summons for achievement
  if (!game.heroesSummonedThisGame.includes(heroDef.name)) {
    game.heroesSummonedThisGame.push(heroDef.name);
  }

  SoundFX.play('unitSpawn');
}

/**
 * Purchase an upgrade by index (0=atk, 1=def, 2=spd, 3=hp).
 * @param {number} idx
 */
export function purchaseUpgrade(idx) {
  if (!game || game.gameOver) return;
  const up = UPGRADES[idx];
  if (!up) return;
  const level = game.upgrades[up.id];
  if (level >= up.max) return;
  const cost = Math.floor(up.cost * Math.pow(up.costMult, level));
  if (game.gold < cost) return;
  game.gold -= cost;
  game.upgrades[up.id]++;
}

/**
 * Advance to the next age.
 */
export function advanceAge() {
  if (!game || game.gameOver || !gameStarted || game.age >= AGES.length - 1) return;
  const cost = getAgeCost();
  if (game.gold < cost) return;
  game.gold -= cost;
  game.age++;
  game.base.maxHp = AGES[game.age].baseHp;
  game.base.hp = Math.min(game.base.hp + 60, game.base.maxHp);
  SoundFX.play('ageAdvance');
}

/**
 * Get the gold cost to advance to the next age.
 * @returns {number}
 */
export function getAgeCost() {
  if (!game) return 0;
  return 300 + game.age * 100;
}

/**
 * Toggle auto-spawn mode.
 */
export function toggleAutoSpawn() {
  if (!game || game.gameOver) return;
  game.autoSpawn = !game.autoSpawn;
}
