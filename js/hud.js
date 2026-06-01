import { AGES } from './config.js';
const eraNames = ['stone','medieval','industrial','modern','future'];
const eraRoman = ['I','II','III','IV','V'];
let _cached = {};

export function initHUD() {
  // Cache all DOM refs: baseHp, gold, gpsDisplay, ageDisplay, eraName, waveDisplay, etc.
  _cached = {
    baseHp: document.getElementById('baseHp'),
    hpBarFill: document.getElementById('hpBarFill'),
    gold: document.getElementById('gold'),
    gpsDisplay: document.getElementById('gpsDisplay'),
    enemyHpDisplay: document.getElementById('enemyHpDisplay'),
    ageDisplay: document.getElementById('ageDisplay'),
    eraName: document.getElementById('eraName'),
    waveDisplay: document.getElementById('waveDisplay'),
    hudDiff: document.getElementById('hud-diff'),
    achCount: document.getElementById('achCount'),
    waveProgressBar: document.getElementById('waveProgressBar'),
    waveFill: document.getElementById('waveFill'),
    waveBarLabel: document.getElementById('waveBarLabel'),
    waveCountdown: document.getElementById('waveCountdown'),
  };
}

export function updateHUD(game) {
  if (!_cached.baseHp) return;
  const ageData = AGES[game.age];
  const hpRatio = game.base.hp / game.base.maxHp;

  _cached.baseHp.textContent = Math.floor(game.base.hp);
  if (_cached.hpBarFill) _cached.hpBarFill.style.width = (hpRatio * 100) + '%';
  _cached.gold.textContent = Math.floor(game.gold);
  _cached.gpsDisplay.textContent = ageData.goldPerSec;
  _cached.enemyHpDisplay.textContent = Math.floor(game.enemyBase.hp);
  _cached.ageDisplay.textContent = eraRoman[game.age];
  if (_cached.eraName) _cached.eraName.textContent = ageData.name + ' Age';
  _cached.waveDisplay.textContent = game.wave.number;
  if (_cached.hudDiff) _cached.hudDiff.textContent = (game.difficulty||'normal').toUpperCase();

  // Wave progress
  if (game.wave.active && game.wave.maxUnits > 0) {
    _cached.waveProgressBar.style.display = 'block';
    _cached.waveFill.style.width = Math.min(1, game.wave.unitsKilled / game.wave.maxUnits) * 100 + '%';
    if (_cached.waveBarLabel) _cached.waveBarLabel.textContent = game.wave.unitsKilled + '/' + game.wave.maxUnits;
  } else {
    _cached.waveProgressBar.style.display = 'none';
  }

  // Countdown
  if (_cached.waveCountdown) {
    if (!game.wave.active && game.wave.number > 0) {
      const rem = Math.max(0, Math.ceil((game.wave.cooldown - game.wave.timer) / 60));
      _cached.waveCountdown.textContent = 'Next wave in ' + rem + 's';
    } else if (game.wave.number === 0) {
      const rem = Math.max(0, Math.ceil((340 - game.wave.timer) / 60));
      _cached.waveCountdown.textContent = 'First wave in ' + rem + 's';
    } else {
      _cached.waveCountdown.textContent = '';
    }
  }
}

export function setEraTheme(age) {
  document.documentElement.dataset.era = eraNames[age] || 'stone';
}
