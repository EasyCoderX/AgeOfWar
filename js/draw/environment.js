// ============== ENVIRONMENT ==============
// Pure draw helper — accepts all state as params.
import { W, H } from '../config.js';
import { drawPlayerBase, drawEnemyBase } from './buildings.js';

// Per-age caches for random geometry that should stay stable within an age.
const _cache = {};

function getCache(age) {
  if (_cache[age]) return _cache[age];
  const stars = Array.from({ length: 90 }, () => ({
    x: Math.random() * W,
    y: Math.random() * 185,
    s: 0.4 + Math.random() * 1.4
  }));
  const terrain = Array.from({ length: 8 }, (_, i) => ({
    x: i * 130 + (i * 37 + 13) % 45,
    h: 60 + (i * 23 + 7) % 80,
    w: 115 + (i * 17 + 11) % 70
  }));
  const hills = Array.from({ length: 14 }, (_, i) => ({
    x: i * 68 + (i * 13 + 19) % 35,
    h: 20 + (i * 7 + 3) % 30,
    w: 72 + (i * 11 + 5) % 42
  }));
  _cache[age] = { stars, terrain, hills };
  return _cache[age];
}

/**
 * Draw the full background: sky, moon, stars, terrain, ground, grass, then bases.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} age          - player age index (0-4)
 * @param {number} frame        - current animation frame counter
 * @param {object} theme        - ERA_THEMES[age]
 * @param {object} base         - { hp, maxHp, x }
 * @param {object} enemyBase    - { hp, maxHp, x }
 * @param {number} enemyAge     - enemy age index
 */
export function drawBackground(ctx, age, frame, theme, base, enemyBase, enemyAge) {
  // --- Sky gradient ---
  const sky = ctx.createLinearGradient(0, 0, 0, 410);
  sky.addColorStop(0, theme.skyTop);
  sky.addColorStop(0.4, theme.skyMid);
  sky.addColorStop(0.75, theme.skyLow);
  sky.addColorStop(1, theme.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 410);

  // --- Moon ---
  const mx = 680, my = 55, mr = 20;
  const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 55);
  mg.addColorStop(0, 'rgba(200,210,255,0.14)');
  mg.addColorStop(1, 'rgba(200,210,255,0)');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 55, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = theme.moonTint;
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
  // Crescent shadow
  ctx.fillStyle = theme.skyMid;
  ctx.beginPath(); ctx.arc(mx + 5, my - 4, mr * 0.88, 0, Math.PI * 2); ctx.fill();
  // Craters
  ctx.fillStyle = 'rgba(200,210,230,0.28)';
  [[-7, -5, 3.5], [8, 4, 2.5]].forEach(([dx, dy, r]) => {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
  });

  // --- Stars (twinkling) ---
  const cached = getCache(age);
  for (const st of cached.stars) {
    const f = 0.45 + 0.55 * Math.sin(frame * 0.025 + st.x * 0.3);
    ctx.fillStyle = `${theme.starTint}${(f * theme.starOpacity).toFixed(2)})`;
    ctx.beginPath(); ctx.arc(st.x, st.y, st.s * 0.5, 0, Math.PI * 2); ctx.fill();
  }

  // --- Terrain silhouettes ---
  ctx.fillStyle = theme.terrainFill;
  ctx.beginPath(); ctx.moveTo(0, 410);
  for (const p of cached.terrain) {
    ctx.lineTo(p.x - p.w / 2, 410);
    ctx.quadraticCurveTo(p.x - p.w / 4, 410 - p.h * 0.72, p.x, 410 - p.h);
    ctx.quadraticCurveTo(p.x + p.w / 4, 410 - p.h * 0.72, p.x + p.w / 2, 410);
  }
  ctx.lineTo(W, 410); ctx.closePath(); ctx.fill();

  // --- Hills ---
  ctx.fillStyle = theme.hillFill;
  ctx.beginPath(); ctx.moveTo(0, 410);
  for (const h of cached.hills) {
    ctx.lineTo(h.x - h.w / 2, 410);
    ctx.quadraticCurveTo(h.x - h.w / 4, 410 - h.h * 0.7, h.x, 410 - h.h);
    ctx.quadraticCurveTo(h.x + h.w / 4, 410 - h.h * 0.7, h.x + h.w / 2, 410);
  }
  ctx.lineTo(W, 410); ctx.closePath(); ctx.fill();

  // --- Ground gradient ---
  const gGrad = ctx.createLinearGradient(0, 410, 0, H);
  gGrad.addColorStop(0, theme.groundTop);
  gGrad.addColorStop(0.5, theme.groundMid);
  gGrad.addColorStop(1, theme.groundBottom);
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, 410, W, 90);

  // --- Grass line + blades ---
  const gw = Math.sin(frame * 0.03) * 1.5;
  ctx.fillStyle = theme.grassLine;
  ctx.fillRect(0, 410 + gw, W, 3);
  ctx.strokeStyle = theme.grassBlade;
  ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const gx = i * 15 + Math.sin(i * 0.6) * 4;
    const gy = 411 + gw;
    const gh = 3 + Math.sin(i * 1.1 + frame * 0.025) * 2;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 1.2, gy - gh);
    ctx.moveTo(gx, gy); ctx.lineTo(gx + 1.5, gy - gh - 0.8);
    ctx.stroke();
  }

  // --- Bases ---
  drawPlayerBase(ctx, base, age, frame);
  drawEnemyBase(ctx, enemyBase, enemyAge, frame);
}
