// ============== ENEMY AI ==============
// RPS-aware enemy spawning with counter-picking.
// NO DOM, NO Canvas.

import { AGES, COUNTER_TABLE } from './config.js';
import { createUnit } from './units.js';

/**
 * Determine the dominant role in an array of units.
 * @param {import('./types.js').UnitState[]} units
 * @returns {'melee'|'ranged'|'support'}
 */
function getDominantRole(units) {
  let melee = 0, ranged = 0, support = 0;
  for (const u of units) {
    if (!u.alive) continue;
    if (u.role === 'melee')   melee++;
    else if (u.role === 'ranged')  ranged++;
    else if (u.role === 'support') support++;
  }
  if (melee >= ranged && melee >= support) return 'melee';
  if (ranged >= melee && ranged >= support) return 'ranged';
  return 'support';
}

/**
 * Return the role that counters the given role.
 * melee → ranged counters it; ranged → support counters it; support → melee counters it.
 * @param {'melee'|'ranged'|'support'} role
 * @returns {'melee'|'ranged'|'support'}
 */
function getCounterRole(role) {
  switch (role) {
    case 'melee':   return 'ranged';
    case 'ranged':  return 'support';
    case 'support': return 'melee';
    default: return 'melee';
  }
}

/**
 * Update enemy AI for one frame — handles gold income, age advancement, and unit spawning.
 * @param {import('./types.js').GameState} game
 * @param {import('./vfx.js').VFXQueue} vfxQueue
 */
export function updateEnemyAI(game, vfxQueue) {
  const e = game.enemyState;
  const eAge = Math.min(e.age, AGES.length - 1);
  const ageData = AGES[eAge];

  // Random rush mode at wave start
  if (game.wave.active && game.wave.unitsSpawned === 0 && !game.enemyRushMode && Math.random() < 0.2) {
    game.enemyRushMode = true;
    game.enemyRushTriggered = false;
  }

  // Enemy gold income
  e.gold += ageData.goldPerSec / 60 * 0.38 * game.difficultyMod.enemyGoldMult;

  // Enemy age advancement (follows player, capped at AGES.length-1)
  if (e.age < game.age && e.age < AGES.length - 1) {
    const cost = 150 + e.age * 120;
    if (e.gold >= cost) { e.gold -= cost; e.age++; }
  }

  // Only spawn during active waves
  if (!game.wave.active) return;
  if (game.wave.unitsSpawned >= game.wave.maxUnits) { game.enemyRushMode = false; return; }

  e.spawnTimer++;

  // Rush mode: accelerate spawns at midpoint
  if (game.enemyRushMode && !game.enemyRushTriggered &&
      game.wave.unitsSpawned >= Math.floor(game.wave.maxUnits * 0.5)) {
    game.enemyRushTriggered = true;
    e.spawnTimer = e.spawnInterval; // force immediate spawn
  }

  if (e.spawnTimer >= e.spawnInterval) {
    e.spawnTimer = 0;
    const availUnits = AGES[eAge].units;
    let affordable = availUnits.filter(u => u.cost * 0.8 <= e.gold);

    // Gold bump safety net — prevent AI from stalling
    if (affordable.length === 0 && e.gold < availUnits[0].cost * 0.8) {
      e.gold += availUnits[0].cost * 0.8 * 0.5;
    }

    affordable = availUnits.filter(u => u.cost * 0.8 <= e.gold);
    if (affordable.length > 0) {
      affordable.sort((a, b) => b.cost - a.cost);
      let pick;

      // RPS-aware counter-spawning
      const dominantPlayerRole = getDominantRole(game.units);
      const counterRole = getCounterRole(dominantPlayerRole);
      const counterUnits = affordable.filter(u => u.role === counterRole);

      if (counterUnits.length > 0 && Math.random() < 0.65) {
        // 65% chance to counter-pick
        pick = counterUnits[Math.floor(Math.random() * counterUnits.length)];
      } else {
        // Fallback: legacy melee/ranged ratio logic + random
        const meleeRatio = game.playerMeleeCount / Math.max(1, game.playerMeleeCount + game.playerRangedCount);
        if (meleeRatio > 0.6) {
          const ranged = affordable.filter(u => u.range > 60);
          pick = ranged.length > 0 ? ranged[Math.floor(Math.random() * ranged.length)] : affordable[0];
        } else if (meleeRatio < 0.4) {
          const melee = affordable.filter(u => u.range <= 60);
          pick = melee.length > 0 ? melee[Math.floor(Math.random() * melee.length)] : affordable[0];
        } else {
          pick = Math.random() < 0.6 ? affordable[0] : affordable[Math.floor(Math.random() * affordable.length)];
        }
      }

      e.gold -= pick.cost * 0.8;
      const size = 13 + eAge * 3;
      const spawnY = 410 - size * 0.89 + (Math.random() * 6 - 3);
      const u = createUnit(870, spawnY, pick, 'enemy', eAge);
      u.maxHp = Math.floor(u.maxHp * game.difficultyMod.enemyHpMult);
      u.hp = u.maxHp;
      game.enemyUnits.push(u);
      game.wave.unitsSpawned++;
    }
  }
}
