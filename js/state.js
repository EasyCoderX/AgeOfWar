// ============== GAME STATE FACTORY ==============
// Pure data — replaces the old game.js.
// NO DOM, NO Canvas, NO particles/floatingTexts (those live in VFXQueue).

import { AGES, DIFFICULTIES } from './config.js';

/** @type {import('./types.js').GameState|null} */
export let game = null;

export let gameStarted = false;
export let selectedDifficulty = 'normal';

export function beginGame() { gameStarted = true; }
export function setDifficulty(d) { selectedDifficulty = d; }

/**
 * Create a fresh GameState and assign it to the module-level `game` singleton.
 * @param {string} [difficulty='normal']
 * @returns {import('./types.js').GameState}
 */
export function createGame(difficulty) {
  const diff = DIFFICULTIES[difficulty] || DIFFICULTIES.normal;
  const g = {
    age: 0,
    gold: diff.startGold,
    frame: 0,

    base:      { hp: 100, maxHp: 100, x: 30  },
    enemyBase: { hp: 100, maxHp: 100, x: 870 },

    units: [],
    enemyUnits: [],

    upgrades: { atk: 0, def: 0, spd: 0, hp: 0 },

    running: true,
    gameOver: false,
    won: false,
    paused: false,

    wave: {
      number: 0,
      active: false,
      timer: 0,
      cooldown: 240,
      unitsSpawned: 0,
      maxUnits: 3,
      unitsKilled: 0
    },

    enemyState: {
      gold: 60,
      age: 0,
      spawnTimer: 0,
      spawnInterval: 90
    },

    autoSpawn: false,
    unitsSpawned: 0,

    difficulty: difficulty || 'normal',
    difficultyMod: diff,

    playerMeleeCount: 0,
    playerRangedCount: 0,
    playerSupportCount: 0,

    enemyRushMode: false,
    enemyRushTriggered: false,

    sessionAchievements: [],
    unlockedThisGame: [],
    heroesSummonedThisGame: [],

    waveHpLossStreak: 0,
    unitsKilledThisGame: 0,
    waveWithoutHpLoss: true,

    heroAlive: null,
    heroSpawnedThisWave: false
  };

  game = g;
  return g;
}
