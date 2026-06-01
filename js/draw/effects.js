// ============== EFFECTS ==============
// Pure draw helpers for VFX effects — no game/config singleton imports except W/H.
import { W, H } from '../config.js';

/**
 * Render all active particles with alpha fade.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../vfx.js').VFXQueue} vfx
 */
export function drawParticles(ctx, vfx) {
  for (const p of vfx.particles) {
    const alpha = (p.life / p.maxLife) * 0.9;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, Math.max(0.4, p.size * (p.life / p.maxLife)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/**
 * Per-age projectile animations.
 * @param {CanvasRenderingContext2D} ctx
 * @param {Array} units       - player units
 * @param {Array} enemyUnits  - enemy units
 * @param {number} frame      - current frame counter
 */
export function drawProjectiles(ctx, units, enemyUnits, frame) {
  const drawProj = (u) => {
    if (!u.alive || !u.ranged || u.attackAnim <= 0) return;
    const t = u.attackAnim / 12;
    if (t < 0.3) return;
    const progress = 1 - (t - 0.3) / 0.7;
    const startX = u.x, startY = u.y;
    const endX = u.x + u.dir * (u.range + 30);
    const px = startX + (endX - startX) * progress;
    const py = startY + Math.sin(progress * Math.PI) * -8;
    const age = u.ageLevel;
    const pCol = u.team === 'player' ? '#88ccff' : '#ff8844';

    ctx.save();
    if (age === 0) {
      // Stone — tumbling rock
      ctx.fillStyle = '#999';
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(progress * Math.PI * 4);
      ctx.fillRect(-3, -3, 6, 5);
      ctx.restore();
      ctx.strokeStyle = 'rgba(150,150,150,0.25)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(px, py); ctx.stroke();
    } else if (age === 1) {
      // Medieval — arrow
      ctx.fillStyle = '#c8a040';
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.atan2(py - startY - 1, (endX - startX) * 0.05) - 0.1);
      ctx.fillRect(-10, -1, 20, 2);
      ctx.fillStyle = '#cc3333';
      ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-14, 0); ctx.lineTo(-10, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(200,160,60,0.2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(px, py); ctx.stroke();
    } else if (age === 2) {
      // Industrial — cannon ball
      const r = 3;
      ctx.fillStyle = '#888';
      ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(180,180,50,${t * 0.3})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(startX, startY); ctx.lineTo(px, py); ctx.stroke();
    } else if (age === 3) {
      // Modern — bullet tracer
      ctx.strokeStyle = pCol; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(px - u.dir * 14, py); ctx.lineTo(px, py); ctx.stroke();
      ctx.shadowBlur = 8; ctx.shadowColor = pCol;
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
    } else {
      // Future — energy beam
      ctx.shadowBlur = 16; ctx.shadowColor = pCol;
      ctx.strokeStyle = pCol; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px - u.dir * 20, py); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = pCol; ctx.lineWidth = 1; ctx.globalAlpha = 0.3;
      ctx.beginPath(); ctx.moveTo(px - u.dir * 30, py - 2); ctx.lineTo(px - u.dir * 8, py - 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px - u.dir * 30, py + 2); ctx.lineTo(px - u.dir * 8, py + 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  for (const u of units) drawProj(u);
  for (const u of enemyUnits) drawProj(u);
}

/**
 * Drift-up floating texts with alpha fade.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../vfx.js').VFXQueue} vfx
 */
export function drawFloatingTexts(ctx, vfx) {
  for (const ft of vfx.floatingTexts) {
    const alpha = ft.life / ft.maxLife;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = ft.color || '#fff';
    ctx.font = `bold ${ft.size || 14}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(ft.text, ft.x, ft.y - (1 - alpha) * 30);
    ctx.restore();
  }
}

/**
 * Pop-in damage numbers — color coded.
 * White = normal, Yellow = crit, Green = counter.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../vfx.js').VFXQueue} vfx
 */
export function drawHitmarkers(ctx, vfx) {
  for (const hm of vfx.hitmarkers) {
    const alpha = hm.life / hm.maxLife;
    const scale = hm.scale || 1;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(hm.x, hm.y);
    ctx.scale(scale, scale);

    let color = '#fff';
    if (hm.isCrit) color = '#ffd740';
    if (hm.isCounter) color = '#69f0ae';

    ctx.font = `bold ${hm.isCrit ? 16 : 13}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Outline
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.lineWidth = 2.5;
    ctx.strokeText(`${hm.dmg}`, 0, 0);

    ctx.fillStyle = color;
    ctx.fillText(`${hm.dmg}`, 0, 0);

    if (hm.isCrit) {
      ctx.fillStyle = '#ffd740';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('CRIT', 0, -12);
    }
    if (hm.isCounter) {
      ctx.fillStyle = '#69f0ae';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('COUNTER', 0, -12);
    }

    ctx.restore();
  }
}

/**
 * Full-screen colour overlay from vfx.screenFlashes.
 * @param {CanvasRenderingContext2D} ctx
 * @param {import('../vfx.js').VFXQueue} vfx
 * @param {number} w
 * @param {number} h
 */
export function drawScreenFlashes(ctx, vfx, w, h) {
  for (const sf of vfx.screenFlashes) {
    const alpha = (sf.life / sf.maxLife) * (sf.intensity || 0.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = sf.color;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/**
 * Dark overlay + PAUSED text when the game is paused.
 * @param {CanvasRenderingContext2D} ctx
 * @param {boolean} paused
 * @param {number} w
 * @param {number} h
 */
export function drawPauseOverlay(ctx, paused, w, h) {
  if (!paused) return;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 42px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', w / 2, h / 2);
  ctx.font = '14px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillText('Press P or Esc to resume', w / 2, h / 2 + 36);
  ctx.textBaseline = 'alphabetic';
}

/**
 * Wave start / cooldown announcement text.
 * @param {CanvasRenderingContext2D} ctx
 * @param {object} wave     - { number, active, timer, maxUnits, cooldown }
 * @param {number} frame
 * @param {number} w
 * @param {number} h
 */
export function drawWaveAnnouncement(ctx, wave, frame, w, h) {
  if (!wave) return;

  if (wave.active && wave.timer < 90) {
    const alpha = Math.min(1, (90 - wave.timer) / 30);
    ctx.fillStyle = `rgba(255,200,80,${alpha})`;
    ctx.font = 'bold 30px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`WAVE ${wave.number}`, w / 2, 162);
    ctx.font = '13px sans-serif';
    ctx.fillStyle = `rgba(255,200,80,${alpha * 0.65})`;
    ctx.fillText(`${wave.maxUnits} enemies inbound!`, w / 2, 184);
    // Pulse overlay
    const pulse = (90 - wave.timer) / 90 * 0.12;
    ctx.fillStyle = `rgba(255,200,80,${pulse})`;
    ctx.fillRect(0, 0, w, h);
  }

  if (!wave.active && wave.number > 0) {
    const prog = wave.timer / (wave.cooldown || 1);
    if (prog > 0.25) {
      ctx.fillStyle = `rgba(80,200,80,${Math.min(1, prog * 0.5)})`;
      ctx.font = '14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Prepare for next wave...', w / 2, 162);
    }
  }
}
