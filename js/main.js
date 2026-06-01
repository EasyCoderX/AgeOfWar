// ============== ENTRY POINT ==============
// Owns the canvas, instantiates VFXQueue, runs the rAF loop,
// and wires all event listeners.

import { W, H, AGES, ACHIEVEMENTS } from './config.js';
import { game, createGame, setDifficulty, gameStarted, selectedDifficulty, beginGame } from './state.js';
import { VFXQueue } from './vfx.js';
import { tick } from './simulation.js';
import { draw } from './renderer.js';
import { spawnUnit, spawnHero, advanceAge, toggleAutoSpawn, purchaseUpgrade } from './player.js';
import { resetUnitIds } from './units.js';
import { SoundFX } from './sound.js';
import { initHUD, updateHUD, setEraTheme } from './hud.js';
import { initUnitPanel, initUpgradePanel, updatePanels } from './panels.js';
import {
  initStartScreen, hideStartScreen, showGameOver, hideGameOver,
  showAchievementPopup, toggleAchievementLog, buildUnitPreview, initThemeToggle
} from './screens.js';
import { checkAchievement, loadAchievements } from './achievements.js';

// ===== Canvas =====
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// ===== VFX Queue =====
const vfxQueue = new VFXQueue();

// ===== Slow-mo frame skip =====
let _skipFrame = 0;
let _prevAge = -1;
let _lastAchCount = 0;

// ===== Game Lifecycle =====

function startGame() {
  hideStartScreen();
  resetUnitIds();
  createGame(selectedDifficulty);
  beginGame();
  vfxQueue.clear();
  _prevAge = -1;
  _lastAchCount = 0;
  initGameUI();
}

function restartGame() {
  hideGameOver();
  resetUnitIds();
  createGame(selectedDifficulty);
  beginGame();
  vfxQueue.clear();
  _prevAge = -1;
  _lastAchCount = 0;
  initGameUI();
}

function initGameUI() {
  initHUD();
  initUnitPanel(game, spawnUnit, spawnHero);
  initUpgradePanel(game, purchaseUpgrade);
  setEraTheme(game.age);
  updatePanels(game);
  updateHUD(game);

  // Achievement count in HUD
  const achCountEl = document.getElementById('achCount');
  if (achCountEl) {
    const allAch = loadAchievements();
    const count = Object.keys(allAch).filter(k => k !== '_heroSummoned').length;
    achCountEl.textContent = count;
  }
}

// ===== Age Advance Wrapper =====
function doAdvanceAge() {
  const prevAge = game ? game.age : 0;
  advanceAge();
  if (game && game.age !== prevAge) {
    // Reinit UI panels for new age units
    initUnitPanel(game, spawnUnit, spawnHero);
    setEraTheme(game.age);
  }
}

// ===== Game Loop =====

let _gameOverShown = false;

function gameLoop() {
  if (!game) { requestAnimationFrame(gameLoop); return; }

  // Era change detection
  if (game.age !== _prevAge) {
    setEraTheme(game.age);
    if (_prevAge >= 0) {
      initUnitPanel(game, spawnUnit, spawnHero);
    }
    _prevAge = game.age;
  }

  if (game.paused) {
    draw(ctx, game, vfxQueue);
  } else if (vfxQueue.slowMoTimer > 0) {
    _skipFrame = (_skipFrame + 1) % 3;
    if (_skipFrame === 0) {
      tick(game, gameStarted, vfxQueue, spawnUnit);
    }
    draw(ctx, game, vfxQueue);
  } else {
    tick(game, gameStarted, vfxQueue, spawnUnit);
    draw(ctx, game, vfxQueue);
  }

  // Update UI every frame
  if (gameStarted && !game.gameOver) {
    updateHUD(game);
    updatePanels(game);
  }

  // Game over detection
  if (game.gameOver && !_gameOverShown) {
    _gameOverShown = true;
    showGameOver(game, game.won, restartGame);
  }
  if (!game.gameOver) {
    _gameOverShown = false;
  }

  // Achievement popup — check for newly unlocked achievements
  if (game && game.unlockedThisGame) {
    while (game.unlockedThisGame.length > _lastAchCount) {
      const id = game.unlockedThisGame[_lastAchCount];
      const ach = ACHIEVEMENTS.find(a => a.id === id);
      if (ach) {
        showAchievementPopup(ach);
        SoundFX.play('achievement');
      }
      _lastAchCount++;
    }
  }

  requestAnimationFrame(gameLoop);
}

// ===== Initial Setup =====

// Create initial game state for start screen preview
createGame('normal');
initHUD();
buildUnitPreview();

// Wire screens
initStartScreen(startGame, (diff) => setDifficulty(diff));
initThemeToggle();

// Wire buttons
document.getElementById('ageBtn').onclick = doAdvanceAge;
document.getElementById('autoSpawnBtn').onclick = toggleAutoSpawn;

// Keyboard shortcuts
document.addEventListener('keydown', e => {
  SoundFX.init();
  if (!game || !gameStarted) return;

  const k = parseInt(e.key);
  if (k >= 1 && k <= 9) {
    const btns = document.querySelectorAll('.unit-btn');
    if (btns[k-1]) btns[k-1].click();
  }
  if (e.key === 'a' || e.key === 'A') document.getElementById('ageBtn').click();
  if (e.key === 's' || e.key === 'S') document.getElementById('autoSpawnBtn').click();
  if (e.key === 'h' || e.key === 'H') document.getElementById('heroBtn')?.click();
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
    if (game.gameOver) return;
    game.paused = !game.paused;
  }
  if (e.key === 't' || e.key === 'T') toggleAchievementLog();
});

// First click initializes audio
document.addEventListener('click', () => SoundFX.init(), { once: true });

// Start the loop!
gameLoop();

// ===== Fullscreen & Viewport Scaling =====

const gameContainer = document.getElementById('gameContainer');
const gameWrapper = document.getElementById('gameWrapper');
const fullscreenBtn = document.getElementById('fullscreenBtn');
const GW = 900, GH = 500;

function resizeGame() {
  const w = gameWrapper.clientWidth;
  const h = gameWrapper.clientHeight;
  const scale = Math.min(w / GW, h / GH);
  const ox = Math.floor((w - GW * scale) / 2);
  const oy = Math.floor((h - GH * scale) / 2);
  gameContainer.style.transform = `translate(${ox}px, ${oy}px) scale(${scale})`;
}

window.addEventListener('resize', resizeGame);
resizeGame();

function toggleFullscreen() {
  if (!document.documentElement.requestFullscreen) return;
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    document.documentElement.requestFullscreen();
  }
}

if (fullscreenBtn) {
  fullscreenBtn.addEventListener('click', toggleFullscreen);
}
document.addEventListener('fullscreenchange', () => {
  if (fullscreenBtn) {
    fullscreenBtn.classList.toggle('active', !!document.fullscreenElement);
    fullscreenBtn.textContent = '⛶';
  }
  setTimeout(resizeGame, 100);
});
