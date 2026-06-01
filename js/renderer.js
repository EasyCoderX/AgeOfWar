// ============== RENDERER ==============
// Parameterised render pipeline — no game singleton import.
import { W, H, ERA_THEMES } from './config.js';
import { drawBackground } from './draw/environment.js';
import { drawUnit } from './draw/units.js';
import {
  drawParticles,
  drawProjectiles,
  drawFloatingTexts,
  drawHitmarkers,
  drawScreenFlashes,
  drawPauseOverlay,
  drawWaveAnnouncement
} from './draw/effects.js';

/**
 * Main render entry-point. Called once per frame.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} game - full game state
 * @param {import('./vfx.js').VFXQueue} vfx
 */
export function draw(ctx, game, vfx) {
  if (!game) return;
  ctx.save();

  // Screen shake from vfx
  if (vfx.shakeTimer > 0) {
    const intensity = vfx.shakeIntensity || 3;
    ctx.translate(
      (Math.random() - 0.5) * intensity * 2,
      (Math.random() - 0.5) * intensity * 2
    );
  }

  ctx.clearRect(0, 0, W, H);

  const theme = ERA_THEMES[game.age] || ERA_THEMES[0];

  // Background (sky, moon, stars, terrain, ground, grass, bases)
  drawBackground(ctx, game.age, game.frame, theme, game.base, game.enemyBase, game.enemyState.age);

  // Wave announcement overlay
  drawWaveAnnouncement(ctx, game.wave, game.frame, W, H);

  // Units
  for (const u of game.units) drawUnit(ctx, u, game.frame);
  for (const u of game.enemyUnits) drawUnit(ctx, u, game.frame);

  // Projectiles
  drawProjectiles(ctx, game.units, game.enemyUnits, game.frame);

  // VFX layers
  drawParticles(ctx, vfx);
  drawFloatingTexts(ctx, vfx);
  drawHitmarkers(ctx, vfx);
  drawScreenFlashes(ctx, vfx, W, H);

  // Pause overlay
  drawPauseOverlay(ctx, game.paused, W, H);

  // Low-HP vignette
  if (game.base.hp / game.base.maxHp < 0.25) {
    const pulse = 0.3 + Math.sin(game.frame * 0.052) * 0.15;
    const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W / 1.5);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, `rgba(180,0,0,${pulse * 0.35})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();
}
