// ============== SIMULATION — PER-FRAME TICK ORCHESTRATOR ==============
// Coordinates all game systems per frame.
// NO DOM, NO Canvas. Reads/writes game state, drives VFXQueue.

import { AGES, W } from './config.js';
import { updateUnit } from './units.js';
import { updateEnemyAI } from './ai.js';
import { updateWaveSystem } from './waves.js';
import { checkAchievement } from './achievements.js';
import { SoundFX } from './sound.js';

/**
 * Run one simulation frame.
 * @param {import('./types.js').GameState} game
 * @param {boolean} gameStarted
 * @param {import('./vfx.js').VFXQueue} vfxQueue
 * @param {function} [spawnUnitFn] - spawnUnit function ref (for auto-spawn)
 */
export function tick(game, gameStarted, vfxQueue, spawnUnitFn) {
  if (!game || game.gameOver || !gameStarted) return;
  game.frame++;

  const ageData = AGES[game.age];

  // ---- 1. Gold income ----
  game.gold += ageData.goldPerSec / 60;
  if (game.frame % 60 === 0) {
    vfxQueue.emitFloatingText(160, 22, '+★' + ageData.goldPerSec, '#f0c040', 11);
  }

  // ---- 2. Auto-spawn ----
  if (game.autoSpawn && game.frame % 28 === 0 && spawnUnitFn) {
    let cheapIdx = 0;
    for (let i = 1; i < ageData.units.length; i++) {
      if (ageData.units[i].cost < ageData.units[cheapIdx].cost) cheapIdx = i;
    }
    if (game.gold >= ageData.units[cheapIdx].cost) spawnUnitFn(cheapIdx);
  }

  // ---- 3. Update all player units ----
  for (const u of game.units) {
    updateUnit(u, game.enemyUnits, game.enemyBase, game.units, vfxQueue, game.frame);
  }

  // ---- 4. Update all enemy units ----
  for (const u of game.enemyUnits) {
    updateUnit(u, game.units, game.base, game.enemyUnits, vfxQueue, game.frame);
  }

  // ---- 5. Hero passive/active effects ----
  if (game.heroAlive && game.heroAlive.alive) {
    const h = game.heroAlive;
    if (h.heroActiveCooldown > 0) h.heroActiveCooldown--;
    if (h.heroActiveTimer > 0) h.heroActiveTimer--;

    const heroDef = h.heroDef;

    // Passive effects
    if (heroDef.passive === 'atkSpeedAura') {
      if (game.frame % 15 === 0) {
        for (const u of game.units) {
          if (u === h || !u.alive || Math.abs(u.x - h.x) > heroDef.passiveRadius) continue;
          if (u.atkCooldown > 0) u.atkCooldown = Math.max(0, u.atkCooldown - 1);
        }
      }
    } else if (heroDef.passive === 'healAura') {
      for (const u of game.units) {
        if (u === h || !u.alive || Math.abs(u.x - h.x) > heroDef.passiveRadius) continue;
        u.hp = Math.min(u.maxHp, u.hp + u.maxHp * heroDef.passiveValue / 60);
      }
    } else if (heroDef.passive === 'atkBuff') {
      if (game.frame % 10 === 0) {
        for (const u of game.units) {
          if (u === h || !u.alive || Math.abs(u.x - h.x) > heroDef.passiveRadius) continue;
          if (u.atkCooldown > 0) u.atkCooldown = Math.max(0, u.atkCooldown - 1);
        }
      }
    } else if (heroDef.passive === 'splash') {
      // Artillerist splash is already handled by combat AoE
    } else if (heroDef.passive === 'shieldAllies') {
      // Overlord: periodically apply shield to all allies
      if (game.frame % 300 === 0) {
        for (const u of game.units) {
          if (u === h || !u.alive) continue;
          if (!u.abilityState) u.abilityState = {};
          u.abilityState.holyShield = (u.abilityState.holyShield || 0) + (heroDef.passiveValue || 20);
        }
        vfxQueue.emitParticles(h.x, h.y, '#cc66ff', 10, 5);
      }
    }

    // Auto-activate hero ability
    if (h.heroActiveCooldown === 0 && h.heroActiveTimer === 0) {
      if (heroDef.active === 'warCry' && game.units.length > 1) {
        h.heroActiveTimer = heroDef.activeDuration || 180;
        h.heroActiveCooldown = heroDef.activeCooldown;
        for (const u of game.units) {
          if (u === h || !u.alive || Math.abs(u.x - h.x) > 80) continue;
          u.abilityState.warCryBoost = 1.2;
          u.abilityState.warCryTimer = heroDef.activeDuration || 180;
        }
        vfxQueue.emitScreenFlash('#ff8800', 10, 0.3);
        vfxQueue.emitFloatingText(h.x, h.y - 20, 'WAR CRY!', '#ff8800', 18);

      } else if (heroDef.active === 'holyShield' && game.units.length > 1) {
        let lowest = null, lowHp = 1;
        for (const u of game.units) {
          if (u === h || !u.alive) continue;
          const r = u.hp / u.maxHp;
          if (r < lowHp) { lowHp = r; lowest = u; }
        }
        if (lowest) {
          lowest.abilityState.holyShield = heroDef.activeValue || 80;
          h.heroActiveCooldown = heroDef.activeCooldown;
          vfxQueue.emitParticles(lowest.x, lowest.y, '#ffdd88', 8);
          vfxQueue.emitFloatingText(lowest.x, lowest.y - 10, 'HOLY SHIELD', '#ffdd88', 14);
        }

      } else if (heroDef.active === 'barrage' && game.enemyUnits.length > 0) {
        h.heroActiveTimer = 20;
        h.heroActiveCooldown = heroDef.activeCooldown;
        for (let i = 0; i < (heroDef.activeValue || 5); i++) {
          const targets = game.enemyUnits.filter(u => u.alive);
          if (targets.length === 0) break;
          const t = targets[Math.floor(Math.random() * targets.length)];
          const dmg = Math.floor(h.dmg * 0.5);
          t.hp -= dmg;
          vfxQueue.emitParticles(t.x, t.y, '#ff8800', 4);
          vfxQueue.emitHitmarker(t.x, t.y, dmg, false, false);
          if (t.hp <= 0) t.alive = false;
        }
        vfxQueue.emitFloatingText(h.x, h.y - 20, 'BARRAGE!', '#ff8800', 16);

      } else if (heroDef.active === 'airstrike' && game.enemyUnits.length > 0) {
        h.heroActiveCooldown = heroDef.activeCooldown;
        const targetZone = game.enemyUnits.reduce(
          (a, b) => a.x < b.x ? a : b, game.enemyUnits[0]
        );
        vfxQueue.emitFloatingText(targetZone.x, 300, 'AIRSTRIKE', '#ff4444', 18);
        // Delayed damage — use frame-based delay instead of setTimeout
        h._airstrikeTarget = { x: targetZone.x, delay: 60 };

      } else if (heroDef.active === 'orbitalStrike' && game.enemyUnits.length > 0) {
        h.heroActiveCooldown = heroDef.activeCooldown;
        for (const u of game.enemyUnits) {
          if (!u.alive) continue;
          u.hp -= heroDef.activeValue;
          vfxQueue.emitParticles(u.x, u.y, '#cc66ff', 8);
          vfxQueue.emitHitmarker(u.x, u.y, heroDef.activeValue, false, false);
          if (u.hp <= 0) u.alive = false;
        }
        vfxQueue.emitFloatingText(W / 2, 200, 'ORBITAL STRIKE', '#cc66ff', 22);
        vfxQueue.emitScreenFlash('#cc66ff', 15, 0.4);
        vfxQueue.emitShake(10, 6);
      }
    }

    // Process airstrike delayed damage
    if (h._airstrikeTarget) {
      h._airstrikeTarget.delay--;
      if (h._airstrikeTarget.delay <= 0) {
        const targetX = h._airstrikeTarget.x;
        for (const u of game.enemyUnits) {
          if (!u.alive || Math.abs(u.x - targetX) > 80) continue;
          u.hp -= heroDef.activeValue;
          vfxQueue.emitParticles(u.x, u.y, '#ff4444', 6);
          vfxQueue.emitHitmarker(u.x, u.y, heroDef.activeValue, false, false);
          if (u.hp <= 0) u.alive = false;
        }
        vfxQueue.emitShake(8, 5);
        vfxQueue.emitScreenFlash('#ff4444', 8, 0.3);
        h._airstrikeTarget = null;
      }
    }
  }

  // ---- 6. WarCry / suppression timer decay ----
  for (const u of game.units) {
    if (u.abilityState.warCryTimer && u.abilityState.warCryTimer > 0) {
      u.abilityState.warCryTimer--;
      if (u.abilityState.warCryTimer === 0) u.abilityState.warCryBoost = null;
    }
    if (u.abilityState.suppressionTimer !== undefined) {
      u.abilityState.suppressionTimer = Math.max(0, u.abilityState.suppressionTimer - 1);
      if (u.abilityState.suppressionTimer === 0) u.abilityState.suppressionStacks = 0;
    }
  }
  // Same for enemy units
  for (const u of game.enemyUnits) {
    if (u.abilityState.warCryTimer && u.abilityState.warCryTimer > 0) {
      u.abilityState.warCryTimer--;
      if (u.abilityState.warCryTimer === 0) u.abilityState.warCryBoost = null;
    }
    if (u.abilityState.suppressionTimer !== undefined) {
      u.abilityState.suppressionTimer = Math.max(0, u.abilityState.suppressionTimer - 1);
      if (u.abilityState.suppressionTimer === 0) u.abilityState.suppressionStacks = 0;
    }
  }

  // ---- 7. Filter dead units, count kills ----
  const prevEnemyLen = game.enemyUnits.length;
  game.units = game.units.filter(u => u.alive);
  game.enemyUnits = game.enemyUnits.filter(u => u.alive);

  if (game.wave.active) {
    game.wave.unitsKilled += prevEnemyLen - game.enemyUnits.length;
  }
  if (prevEnemyLen > game.enemyUnits.length) {
    game.unitsKilledThisGame += prevEnemyLen - game.enemyUnits.length;
  }

  // ---- 8. Count melee/ranged/support ----
  game.playerMeleeCount = 0;
  game.playerRangedCount = 0;
  game.playerSupportCount = 0;
  for (const u of game.units) {
    if (u.role === 'melee') game.playerMeleeCount++;
    else if (u.role === 'ranged') game.playerRangedCount++;
    else if (u.role === 'support') game.playerSupportCount++;
  }

  // ---- 9. Ambient dust ----
  if (game.frame % 30 === 0 && vfxQueue.particles.length < 60) {
    vfxQueue.emitDust();
  }

  // ---- 10. Wave system ----
  updateWaveSystem(game, vfxQueue);

  // ---- 11. Enemy AI ----
  updateEnemyAI(game, vfxQueue);

  // ---- 12. Win/loss check ----
  if (game.enemyBase.hp <= 0) {
    game.gameOver = true;
    game.won = true;
    SoundFX.play('victory');
  }
  if (game.base.hp <= 0) {
    game.gameOver = true;
    game.won = false;
    SoundFX.play('defeat');
  }

  // ---- 13. Achievement checks ----
  if (game.unitsKilledThisGame >= 1)  checkAchievement(game, 'first_blood');
  if (game.wave.number >= 10)         checkAchievement(game, 'wave_10');
  if (game.age >= 4)                  checkAchievement(game, 'future_age');
  if (game.units.length >= 10)        checkAchievement(game, 'army_of_one');
  if (game.gold >= 2000)              checkAchievement(game, 'gold_hoard');
  if (game.wave.number >= 50)         checkAchievement(game, 'wave_50');
  if (game.unitsKilledThisGame >= 100) checkAchievement(game, 'overkill');

  if (game.base.hp <= 10 && game.won) checkAchievement(game, 'clutch');
  if (game.won && !game.autoSpawn)    checkAchievement(game, 'iron_man');
  if (game.won && game.wave.number < 20) checkAchievement(game, 'speedrun');

  // Untouchable: 3 consecutive waves without base HP loss
  if (game.wave.active && game.wave.unitsSpawned === 0 && game.base.hp < game.base.maxHp) {
    game.waveWithoutHpLoss = false;
  }
  if (!game.wave.active && game.wave.number > 0 && game.waveWithoutHpLoss && !game.gameOver) {
    game.waveHpLossStreak++;
    if (game.waveHpLossStreak >= 3) checkAchievement(game, 'untouchable');
  } else if (!game.wave.active && game.wave.number > 0 && !game.gameOver) {
    game.waveHpLossStreak = 0;
    game.waveWithoutHpLoss = true;
  }

  // Role-restriction achievements
  if (game.won) {
    if (game.units.length > 0 && game.units.every(u => u.role === 'ranged')) {
      checkAchievement(game, 'glass_cannon');
    }
    if (game.units.length > 0 && game.units.every(u => u.role === 'melee')) {
      checkAchievement(game, 'melee_master');
    }
    // Counter king: used all 3 roles
    if (game.playerMeleeCount > 0 && game.playerRangedCount > 0 && game.playerSupportCount > 0) {
      checkAchievement(game, 'counter_king');
    }
    // Difficulty-specific wins
    if (game.difficulty === 'hard' || game.difficulty === 'insane') {
      checkAchievement(game, 'hard_win');
    }
    if (game.difficulty === 'insane') {
      checkAchievement(game, 'insane_win');
    }
  }

  // Max upgrades
  if (game.upgrades.atk >= 8 && game.upgrades.def >= 8 &&
      game.upgrades.spd >= 6 && game.upgrades.hp >= 6) {
    checkAchievement(game, 'max_upgrades');
  }

  // Hero achievements
  if (game.heroesSummonedThisGame.length >= 5) {
    checkAchievement(game, 'hero_all');
  }

  // ---- Tick VFX ----
  vfxQueue.tick();
}
