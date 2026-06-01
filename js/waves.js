// ============== WAVE PROGRESSION ==============
// Manages wave start/end, rewards, scaling.
// NO DOM, NO Canvas. Uses VFXQueue for all visual effects.

import { AGES } from './config.js';
import { SoundFX } from './sound.js';

/**
 * Update the wave system for one frame.
 * @param {import('./types.js').GameState} game
 * @param {import('./vfx.js').VFXQueue} vfxQueue
 */
export function updateWaveSystem(game, vfxQueue) {
  if (game.wave.active) {
    // Check if wave is complete: all enemies spawned AND all enemies dead
    if (game.wave.unitsSpawned >= game.wave.maxUnits && game.enemyUnits.length === 0) {
      game.wave.active = false;
      game.enemyRushMode = false;
      game.enemyRushTriggered = false;

      // Clear dead hero reference
      if (game.heroAlive && !game.heroAlive.alive) {
        game.heroAlive = null;
      }

      game.wave.timer = 0;

      // Celebration effects
      vfxQueue.emitSlowMo(18);
      vfxQueue.emitShake(6, 4);

      // Gold reward
      const reward = 35 + game.wave.number * 12;
      game.gold += reward;

      // Base heal on wave clear
      game.base.hp = Math.min(game.base.hp + 20, game.base.maxHp);

      // Gold celebration floating texts
      for (let i = 0; i < 12; i++) {
        vfxQueue.emitFloatingText(
          870 + (Math.random() - 0.5) * 40,
          250 + (Math.random() - 0.5) * 30,
          '★' + Math.floor(reward / 6),
          '#f0c040',
          10 + Math.random() * 4
        );
      }

      SoundFX.play('gold');
    }
  } else {
    // Between waves — count up to cooldown, then start next wave
    game.wave.timer++;
    const cooldown = game.wave.number === 0 ? 340 : game.wave.cooldown;

    if (game.wave.timer >= cooldown) {
      game.wave.number++;
      game.wave.active = true;
      game.heroSpawnedThisWave = false;
      game.wave.timer = 0;
      game.wave.unitsSpawned = 0;
      game.wave.unitsKilled = 0;

      // Scale wave size based on difficulty
      game.wave.maxUnits = Math.floor(
        (2 + game.wave.number * 1.6) * game.difficultyMod.waveSizeMult
      );

      // Scale enemy spawn interval
      game.enemyState.spawnInterval = Math.max(
        28,
        90 - game.wave.number * 4 + game.difficultyMod.spawnIntervalOffset
      );

      // Give enemy AI gold for the wave
      game.enemyState.gold += 15 + game.wave.number * 4;

      // Scale enemy base HP
      const eBonus = game.wave.number * 22;
      game.enemyBase.maxHp = 100 + eBonus;
      game.enemyBase.hp = Math.min(game.enemyBase.hp + 35, game.enemyBase.maxHp);

      SoundFX.play('waveStart');
    }
  }
}
