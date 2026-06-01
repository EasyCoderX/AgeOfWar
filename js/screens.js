import { AGES, ACHIEVEMENTS, DIFFICULTIES } from './config.js';
import { loadAchievements, loadStats, saveStats, checkAchievement } from './achievements.js';

let _startCallback = null;
let _restartCallback = null;

export function initStartScreen(startCallback, difficultyCallback) {
  _startCallback = startCallback;
  document.getElementById('startBtn').onclick = startCallback;
  document.querySelectorAll('.diff-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.diff-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      difficultyCallback(btn.dataset.diff);
    });
  });
}

export function hideStartScreen() {
  const ss = document.getElementById('startScreen');
  if (ss) ss.style.display = 'none';
}

export function showGameOver(game, won, restartCallback) {
  _restartCallback = restartCallback;
  const el = document.getElementById('gameOver');
  el.classList.add('show');
  document.getElementById('resultTitle').textContent = won ? 'VICTORY' : 'DEFEAT';
  document.getElementById('resultTitle').className = won ? 'victory' : 'defeat';
  document.getElementById('resultMsg').textContent = won ? 'The enemy fortress has been destroyed!' : 'Your base has fallen!';

  // Check difficulty achievements
  if (won) {
    if (game.difficulty === 'hard') checkAchievement(game, 'hard_win');
    if (game.difficulty === 'insane') checkAchievement(game, 'insane_win');
  }

  const stats = loadStats();
  stats.gamesPlayed = (stats.gamesPlayed || 0) + 1;
  if (won) stats.gamesWon = (stats.gamesWon || 0) + 1;
  stats.maxWave = Math.max(stats.maxWave || 0, game.wave.number);
  if (!stats.difficulties) stats.difficulties = {};
  stats.difficulties[game.difficulty] = true;
  saveStats(stats);

  if (stats.gamesPlayed >= 10) checkAchievement(game, 'veteran');
  if (stats.gamesWon >= 5) checkAchievement(game, 'legend');
  if (stats.difficulties.easy && stats.difficulties.normal && stats.difficulties.hard && stats.difficulties.insane) {
    checkAchievement(game, 'conqueror');
  }

  const heroList = game.heroesSummonedThisGame || [];
  const sessionAch = game.unlockedThisGame || [];
  const achNames = sessionAch.map(id => { const a = ACHIEVEMENTS.find(aa => aa.id === id); return a ? a.name : id; });

  document.getElementById('gameOverStats').innerHTML =
    '<div>Wave Reached: <span>' + game.wave.number + '</span></div>' +
    '<div>Age Reached: <span>' + (game.age+1) + ' (' + AGES[game.age].name + ')</span></div>' +
    '<div>Units Spawned: <span>' + game.unitsSpawned + '</span></div>' +
    '<div>Units Killed: <span>' + (game.unitsKilledThisGame||0) + '</span></div>' +
    '<div>Difficulty: <span>' + (game.difficulty||'normal').toUpperCase() + '</span></div>' +
    '<div>Heroes: <span>' + (heroList.length > 0 ? heroList.join(', ') : 'None') + '</span></div>' +
    '<div class="ach-summary">Achievements: ' + (sessionAch.length > 0 ? '<span>' + sessionAch.length + '</span>' : 'None') + '</div>' +
    (achNames.length > 0 ? '<div class="ach-names">' + achNames.join(', ') + '</div>' : '');

  document.getElementById('playAgainBtn').onclick = restartCallback;
}

export function hideGameOver() {
  document.getElementById('gameOver').classList.remove('show');
}

export function showAchievementPopup(ach) {
  const existing = document.getElementById('achPopup');
  if (existing) existing.remove();
  const popup = document.createElement('div');
  popup.id = 'achPopup';
  popup.innerHTML = '<div class="ach-icon">🏆</div><div><div class="ach-title">' + ach.name + '</div><div class="ach-desc">' + ach.desc + '</div></div>';
  document.getElementById('gameContainer').appendChild(popup);
  requestAnimationFrame(() => { popup.style.transform = 'translateX(0)'; popup.style.opacity = '1'; });
  setTimeout(() => { popup.style.transform = 'translateX(120%)'; popup.style.opacity = '0'; setTimeout(() => popup.remove(), 400); }, 3000);
}

export function toggleAchievementLog() {
  const log = document.getElementById('achLog');
  if (!log) return;
  if (log.style.display !== 'none' && log.style.display !== '') {
    log.style.display = 'none';
    return;
  }
  log.style.display = 'flex';
  const allAch = loadAchievements();
  const list = document.getElementById('achLogList');
  list.innerHTML = '';
  let unlocked = 0;
  ACHIEVEMENTS.forEach(ach => {
    const isUnlocked = allAch[ach.id] && allAch[ach.id].unlocked;
    if (isUnlocked) unlocked++;
    const div = document.createElement('div');
    div.className = 'ach-item ' + (isUnlocked ? 'unlocked' : 'locked');
    div.innerHTML = '<span class="ach-icon">' + (isUnlocked ? '🏆' : '🔒') + '</span><span class="ach-name">' + ach.name + '</span><span class="ach-cat">' + ach.cat + '</span>';
    list.appendChild(div);
  });
  document.getElementById('achLogCount').textContent = unlocked + '/' + ACHIEVEMENTS.length;
}

export function buildUnitPreview() {
  const meleeContainer = document.getElementById('meleePreview');
  const rangedContainer = document.getElementById('rangedPreview');
  const supportContainer = document.getElementById('supportPreview');
  if (!meleeContainer || !rangedContainer || !supportContainer) return;
  meleeContainer.innerHTML = '';
  rangedContainer.innerHTML = '';
  supportContainer.innerHTML = '';
  AGES.forEach((age, ageIdx) => {
    age.units.forEach(u => {
      const row = document.createElement('div');
      row.className = 'preview-row';
      row.innerHTML = '<span class="p-name">' + u.name + '</span><span class="p-age">' + age.name + '</span><span class="p-stats"><span>❤' + u.hp + '</span> <span>⚔' + u.dmg + '</span> <span>🛡' + (u.armor||0) + '</span></span>';
      if (u.role === 'melee') meleeContainer.appendChild(row);
      else if (u.role === 'ranged') rangedContainer.appendChild(row);
      else supportContainer.appendChild(row);
    });
  });
}

export function initThemeToggle() {
  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  const saved = localStorage.getItem('aow_theme') || 'dark';
  document.documentElement.dataset.theme = saved;
  btn.textContent = saved === 'dark' ? '🌙' : '☀️';
  btn.onclick = () => {
    const current = document.documentElement.dataset.theme;
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    btn.textContent = next === 'dark' ? '🌙' : '☀️';
    localStorage.setItem('aow_theme', next);
  };
}
