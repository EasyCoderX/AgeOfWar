// ============== ACHIEVEMENTS ==============
// Pure logic — no DOM. Returns results instead of mutating UI.
// Saves/loads from localStorage.

import { ACHIEVEMENTS } from './config.js';

/**
 * Load unlocked achievements from localStorage.
 * @returns {Object.<string, {unlocked: boolean, timestamp: number}>}
 */
export function loadAchievements() {
  try {
    return JSON.parse(localStorage.getItem('aow_achievements')) || {};
  } catch (e) {
    return {};
  }
}

/**
 * Save achievements data to localStorage.
 * @param {Object} data
 */
export function saveAchievements(data) {
  localStorage.setItem('aow_achievements', JSON.stringify(data));
}

/**
 * Load player stats from localStorage.
 * @returns {{ gamesPlayed: number, gamesWon: number, totalKills: number, maxWave: number, difficulties: Object }}
 */
export function loadStats() {
  try {
    return JSON.parse(localStorage.getItem('aow_stats')) || {
      gamesPlayed: 0, gamesWon: 0, totalKills: 0, maxWave: 0, difficulties: {}
    };
  } catch (e) {
    return { gamesPlayed: 0, gamesWon: 0, totalKills: 0, maxWave: 0, difficulties: {} };
  }
}

/**
 * Save player stats to localStorage.
 * @param {Object} data
 */
export function saveStats(data) {
  localStorage.setItem('aow_stats', JSON.stringify(data));
}

/**
 * Check and unlock an achievement if conditions are met.
 * Changed API: accepts game as parameter, returns result instead of mutating DOM.
 *
 * @param {import('./types.js').GameState} game
 * @param {string} id - Achievement ID
 * @returns {{ unlocked: boolean, achievement: Object|null }}
 */
export function checkAchievement(game, id) {
  const noop = { unlocked: false, achievement: null };
  if (!game || game.sessionAchievements.includes(id)) return noop;

  const allAch = loadAchievements();
  if (allAch[id] && allAch[id].unlocked) return noop;

  // Mark as unlocked
  allAch[id] = { unlocked: true, timestamp: Date.now() };
  saveAchievements(allAch);

  game.sessionAchievements.push(id);
  game.unlockedThisGame.push(id);

  const ach = ACHIEVEMENTS.find(a => a.id === id);
  return { unlocked: true, achievement: ach || null };
}

/**
 * Get a list of all achievements with their unlocked status.
 * @returns {Array<{ id: string, name: string, desc: string, cat: string, unlocked: boolean }>}
 */
export function getAchievementList() {
  const allAch = loadAchievements();
  return ACHIEVEMENTS.map(ach => ({
    id: ach.id,
    name: ach.name,
    desc: ach.desc,
    cat: ach.cat,
    unlocked: !!(allAch[ach.id] && allAch[ach.id].unlocked)
  }));
}

/**
 * Count total unlocked achievements.
 * @returns {{ unlocked: number, total: number }}
 */
export function getAchievementProgress() {
  const allAch = loadAchievements();
  let unlocked = 0;
  for (const ach of ACHIEVEMENTS) {
    if (allAch[ach.id] && allAch[ach.id].unlocked) unlocked++;
  }
  return { unlocked, total: ACHIEVEMENTS.length };
}

/**
 * Record end-of-game stats to localStorage.
 * @param {import('./types.js').GameState} game
 */
export function recordGameStats(game) {
  const stats = loadStats();
  stats.gamesPlayed++;
  if (game.won) stats.gamesWon++;
  stats.totalKills += game.unitsKilledThisGame;
  stats.maxWave = Math.max(stats.maxWave, game.wave.number);
  if (game.won) {
    stats.difficulties[game.difficulty] = true;
  }
  saveStats(stats);

  // Meta-achievements based on cumulative stats
  if (stats.gamesPlayed >= 10) checkAchievement(game, 'veteran');
  if (stats.gamesWon >= 5) checkAchievement(game, 'legend');
  if (stats.difficulties.easy && stats.difficulties.normal &&
      stats.difficulties.hard && stats.difficulties.insane) {
    checkAchievement(game, 'conqueror');
  }
}
