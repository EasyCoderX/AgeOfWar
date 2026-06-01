// ============== UNIT DRAWING — REWRITTEN ==============
// Standalone draw function — no game imports.
// Every sprite is hand-drawn with richer shading, detail, and animation.

// ───────── helpers ─────────

function _shadow(ctx, x, y, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x, y + s * 0.62, s * 0.72, s * 0.19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function _heroGlow(ctx, x, y, s, frame) {
  ctx.save();
  const pulse = 0.06 + Math.sin(frame * 0.04) * 0.03;
  const g = ctx.createRadialGradient(x, y - s * 0.2, s * 0.08, x, y - s * 0.2, s * 1.4);
  g.addColorStop(0, `rgba(240,192,64,${pulse + 0.06})`);
  g.addColorStop(0.5, `rgba(240,192,64,${pulse * 0.5})`);
  g.addColorStop(1, 'rgba(240,192,64,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y - s * 0.2, s * 1.4, 0, Math.PI * 2); ctx.fill();
  // Crown sparkles
  for (let i = 0; i < 3; i++) {
    const a = frame * 0.06 + i * 2.1;
    const sx = x + Math.cos(a) * s * 0.9;
    const sy = y - s * 0.2 + Math.sin(a) * s * 0.6;
    ctx.fillStyle = `rgba(255,220,80,${0.3 + Math.sin(frame * 0.1 + i) * 0.2})`;
    ctx.beginPath(); ctx.arc(sx, sy, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function _abilityVFX(ctx, x, y, s, unit, frame) {
  const ab = unit.abilityState;
  if (!ab) return;
  // Stun stars
  if (ab.stunned && ab.stunned > 0) {
    ctx.save();
    const t = frame * 0.15;
    for (let i = 0; i < 3; i++) {
      const a = t + i * 2.094;
      const sx = x + Math.cos(a) * s * 0.4;
      const sy = y - s * 0.7 + Math.sin(a) * s * 0.15;
      ctx.fillStyle = `rgba(255,255,0,${0.5 + Math.sin(frame * 0.3 + i) * 0.3})`;
      ctx.font = `${s * 0.35}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('★', sx, sy);
    }
    ctx.restore();
  }
  // Riposte ready circle
  if (ab.riposteReady) {
    ctx.save();
    const a = 0.25 + Math.sin(frame * 0.1) * 0.15;
    ctx.strokeStyle = `rgba(255,255,100,${a})`;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([3, 3]);
    ctx.lineDashOffset = -frame * 0.5;
    ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  // Holy shield bubble
  if (ab.holyShield && ab.holyShield > 0) {
    ctx.save();
    const a = 0.15 + Math.sin(frame * 0.08) * 0.08;
    const g = ctx.createRadialGradient(x, y - s * 0.15, s * 0.1, x, y - s * 0.15, s * 0.7);
    g.addColorStop(0, `rgba(240,220,80,${a * 0.5})`);
    g.addColorStop(0.7, `rgba(240,200,60,${a})`);
    g.addColorStop(1, 'rgba(240,200,60,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y - s * 0.15, s * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255,220,80,${a * 1.5})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y - s * 0.15, s * 0.65, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // War cry boost
  if (ab.warCryBoost && ab.warCryTimer && ab.warCryTimer > 0) {
    ctx.save();
    const a = 0.1 + Math.sin(frame * 0.12) * 0.08;
    ctx.strokeStyle = `rgba(255,120,40,${a})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, s * 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  // QuickDraw charging indicator
  if (ab.quickDraw) {
    ctx.save();
    ctx.fillStyle = `rgba(255,180,40,${0.3 + Math.sin(frame * 0.15) * 0.2})`;
    ctx.beginPath(); ctx.arc(x + unit.dir * s * 0.5, y - s * 0.3, s * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function _hpBar(ctx, x, y, s, unit) {
  if (unit.hp >= unit.maxHp && !unit.isHero) return;
  const bw = Math.max(28, s * 1.6);
  const hpR = Math.max(0, unit.hp / unit.maxHp);
  const barY = y - s - 7;
  // Background
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  _roundRect(ctx, x - bw / 2 - 1, barY - 1, bw + 2, 7, 2);
  ctx.fill();
  // HP fill with gradient
  if (hpR > 0) {
    const g = ctx.createLinearGradient(x - bw / 2, barY, x - bw / 2, barY + 5);
    if (hpR > 0.55) {
      g.addColorStop(0, '#6dd870'); g.addColorStop(1, '#3aaf3e');
    } else if (hpR > 0.28) {
      g.addColorStop(0, '#ffb840'); g.addColorStop(1, '#e08820');
    } else {
      g.addColorStop(0, '#ff5545'); g.addColorStop(1, '#cc2218');
    }
    ctx.fillStyle = g;
    _roundRect(ctx, x - bw / 2, barY, bw * hpR, 5, 1.5);
    ctx.fill();
  }
  // Outline
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 0.5;
  _roundRect(ctx, x - bw / 2, barY, bw, 5, 1.5);
  ctx.stroke();
  // Hero gold border
  if (unit.isHero) {
    ctx.strokeStyle = '#f0c040';
    ctx.lineWidth = 1.8;
    _roundRect(ctx, x - bw / 2 - 1.5, barY - 1.5, bw + 3, 8, 2.5);
    ctx.stroke();
  }
}

function _roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (w < 0) { x += w; w = -w; }
  r = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ───────── shared body parts with richer shading ─────────

function _legs(ctx, x, y, s, walk, pantsCol, bootCol, detail) {
  const lw = s * 0.23, lh = s * 0.46, bh = s * 0.15;
  for (const side of [-1, 1]) {
    const lx = x + side * s * 0.18;
    const rot = side * walk * 0.55;
    ctx.save();
    ctx.translate(lx, y + s * 0.28);
    ctx.rotate(rot);
    // Pants with side shade
    ctx.fillStyle = pantsCol;
    ctx.fillRect(-lw / 2, 0, lw, lh);
    // Inner shade
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(-lw / 2, 0, lw * 0.3, lh);
    // Boots
    ctx.fillStyle = bootCol || pantsCol;
    ctx.fillRect(-lw / 2 - 1.5, lh - 1, lw + 3, bh + 1);
    // Boot highlight
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(-lw / 2 + 1, lh, lw * 0.5, bh * 0.5);
    if (detail) {
      // Knee guard
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.beginPath(); ctx.arc(0, lh * 0.45, lw * 0.3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function _body(ctx, x, y, s, col, outlineCol, detail) {
  // Torso trapezoid with gradient
  ctx.save();
  const g = ctx.createLinearGradient(x - s * 0.35, y - s * 0.25, x + s * 0.35, y + s * 0.3);
  g.addColorStop(0, col);
  g.addColorStop(1, _darken(col, 0.15));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.44, y + s * 0.3);
  ctx.lineTo(x - s * 0.32, y - s * 0.26);
  ctx.lineTo(x + s * 0.32, y - s * 0.26);
  ctx.lineTo(x + s * 0.44, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  if (outlineCol) { ctx.strokeStyle = outlineCol; ctx.lineWidth = 1; ctx.stroke(); }
  // Chest highlight
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.15, y - s * 0.2);
  ctx.lineTo(x + s * 0.05, y - s * 0.2);
  ctx.lineTo(x + s * 0.12, y + s * 0.1);
  ctx.lineTo(x - s * 0.08, y + s * 0.1);
  ctx.closePath(); ctx.fill();
  if (detail) {
    // Belt
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(x - s * 0.38, y + s * 0.18, s * 0.76, s * 0.08);
    // Buckle
    ctx.fillStyle = '#c0a040';
    ctx.fillRect(x - s * 0.06, y + s * 0.19, s * 0.12, s * 0.06);
  }
  ctx.restore();
}

function _head(ctx, x, y, s, skinCol, outlineCol) {
  ctx.save();
  // Main head
  const g = ctx.createRadialGradient(x - s * 0.05, y - s * 0.55, s * 0.05, x, y - s * 0.5, s * 0.32);
  g.addColorStop(0, _lighten(skinCol, 0.1));
  g.addColorStop(1, skinCol);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.3, 0, Math.PI * 2); ctx.fill();
  if (outlineCol) { ctx.strokeStyle = outlineCol; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.restore();
}

function _eyes(ctx, x, y, s, dir) {
  // Eye white
  ctx.fillStyle = '#f0f0ee';
  ctx.beginPath(); ctx.ellipse(x + dir * s * 0.1, y - s * 0.54, s * 0.09, s * 0.07, 0, 0, Math.PI * 2); ctx.fill();
  // Pupil
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(x + dir * s * 0.13, y - s * 0.54, s * 0.04, 0, Math.PI * 2); ctx.fill();
  // Eye shine
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.arc(x + dir * s * 0.14, y - s * 0.56, s * 0.015, 0, Math.PI * 2); ctx.fill();
}

function _arm(ctx, x, y, s, col, swingAngle, handCol) {
  ctx.save();
  ctx.translate(x, y - s * 0.06);
  ctx.rotate(swingAngle);
  // Upper arm
  const g = ctx.createLinearGradient(-s * 0.09, 0, s * 0.09, 0);
  g.addColorStop(0, col); g.addColorStop(1, _darken(col, 0.12));
  ctx.fillStyle = g;
  ctx.fillRect(-s * 0.09, 0, s * 0.18, s * 0.38);
  // Hand
  if (handCol) {
    ctx.fillStyle = handCol;
    ctx.beginPath(); ctx.arc(0, s * 0.38, s * 0.07, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function _glow(ctx, x, y, r, col, alpha) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${_colToRGB(col)},${alpha})`);
  g.addColorStop(1, `rgba(${_colToRGB(col)},0)`);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// ───────── color utilities ─────────

function _darken(hex, amt) {
  const c = _hexToRgb(hex);
  if (!c) return hex;
  return `rgb(${Math.max(0, Math.floor(c.r * (1 - amt)))},${Math.max(0, Math.floor(c.g * (1 - amt)))},${Math.max(0, Math.floor(c.b * (1 - amt)))})`;
}

function _lighten(hex, amt) {
  const c = _hexToRgb(hex);
  if (!c) return hex;
  return `rgb(${Math.min(255, Math.floor(c.r + (255 - c.r) * amt))},${Math.min(255, Math.floor(c.g + (255 - c.g) * amt))},${Math.min(255, Math.floor(c.b + (255 - c.b) * amt))})`;
}

function _hexToRgb(hex) {
  if (!hex || hex.charAt(0) !== '#') return null;
  const n = parseInt(hex.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function _colToRGB(col) {
  const c = _hexToRgb(col);
  return c ? `${c.r},${c.g},${c.b}` : '255,255,255';
}

// ===================================================================
//                        STONE AGE UNITS
// ===================================================================

function _clubber(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const skin = isP ? '#c4885e' : '#b86545';
  const skinD = isP ? '#a06840' : '#964830';
  const fur = isP ? '#7a5038' : '#6a3828';
  const furD = isP ? '#5a3820' : '#4a2818';

  _legs(ctx, x, y, s, walk, fur, '#4a2818');

  // Fur body with texture
  ctx.save();
  const bG = ctx.createLinearGradient(x - s * 0.4, y - s * 0.25, x + s * 0.4, y + s * 0.3);
  bG.addColorStop(0, fur); bG.addColorStop(0.5, _lighten(fur, 0.08)); bG.addColorStop(1, furD);
  ctx.fillStyle = bG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y + s * 0.3);
  ctx.lineTo(x - s * 0.4, y - s * 0.28);
  ctx.lineTo(x + s * 0.4, y - s * 0.28);
  ctx.lineTo(x + s * 0.5, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = furD; ctx.lineWidth = 1; ctx.stroke();
  // Fur texture lines
  ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 0.8;
  for (let i = 0; i < 4; i++) {
    const fx = x - s * 0.25 + i * s * 0.17;
    ctx.beginPath(); ctx.moveTo(fx, y - s * 0.2); ctx.lineTo(fx + s * 0.04, y + s * 0.2); ctx.stroke();
  }
  // Belt with bone buckle
  ctx.fillStyle = '#5a3018';
  ctx.fillRect(x - s * 0.42, y + s * 0.12, s * 0.84, s * 0.09);
  ctx.fillStyle = '#d8c8a0';
  ctx.beginPath(); ctx.ellipse(x, y + s * 0.165, s * 0.07, s * 0.04, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Off-hand arm (behind)
  ctx.fillStyle = skin;
  ctx.fillRect(x - dir * s * 0.38, y - s * 0.15, s * 0.17, s * 0.32);
  ctx.fillStyle = skinD;
  ctx.fillRect(x - dir * s * 0.38, y - s * 0.15, s * 0.06, s * 0.32);

  // Club arm with swing
  const swAng = atk * dir * 1.2 - dir * 0.25;
  ctx.save();
  ctx.translate(x + dir * s * 0.34, y - s * 0.1);
  ctx.rotate(swAng);
  // Arm
  ctx.fillStyle = skin; ctx.fillRect(-s * 0.09, -s * 0.1, s * 0.18, s * 0.32);
  ctx.fillStyle = skinD; ctx.fillRect(-s * 0.09, -s * 0.1, s * 0.06, s * 0.32);
  // Club handle
  ctx.fillStyle = '#8B7355';
  ctx.fillRect(-s * 0.07, s * 0.2, s * 0.14, s * 0.5);
  ctx.fillStyle = '#7a6345';
  ctx.fillRect(-s * 0.07, s * 0.2, s * 0.04, s * 0.5);
  // Club head
  const chG = ctx.createRadialGradient(0, s * 0.74, s * 0.04, 0, s * 0.74, s * 0.23);
  chG.addColorStop(0, '#b8a878'); chG.addColorStop(1, '#887050');
  ctx.fillStyle = chG;
  ctx.beginPath(); ctx.arc(0, s * 0.74, s * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 1.2; ctx.stroke();
  // Stone chips
  ctx.fillStyle = '#c8b898';
  ctx.beginPath(); ctx.arc(-s * 0.1, s * 0.68, s * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(s * 0.08, s * 0.8, s * 0.05, 0, Math.PI * 2); ctx.fill();
  // Impact effect
  if (atk > 0.6) {
    ctx.fillStyle = `rgba(255,200,80,${(atk - 0.6) * 1.5})`;
    ctx.beginPath(); ctx.arc(0, s * 0.74, s * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Head
  _head(ctx, x, y, s, skin, '#7a4020');
  // Wild hair
  ctx.fillStyle = '#3a1a08';
  for (let i = 0; i < 6; i++) {
    const hx = x - s * 0.26 + i * s * 0.1;
    const tip = y - s * 0.85 - (i % 2 ? s * 0.1 : s * 0.04) - Math.sin(walk * 2 + i) * s * 0.03;
    ctx.beginPath();
    ctx.moveTo(hx - s * 0.04, y - s * 0.75);
    ctx.quadraticCurveTo(hx + (i % 2 ? s * 0.03 : -s * 0.02), tip, hx + s * 0.04, y - s * 0.75);
    ctx.closePath(); ctx.fill();
  }
  _eyes(ctx, x, y, s, dir);
  // Brow ridge
  ctx.strokeStyle = '#5a3018'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x + dir * s * 0.02, y - s * 0.62); ctx.lineTo(x + dir * s * 0.22, y - s * 0.58); ctx.stroke();
  // Beard
  ctx.fillStyle = '#5a3018';
  ctx.beginPath();
  ctx.ellipse(x, y - s * 0.36, s * 0.18, s * 0.12, 0, 0, Math.PI);
  ctx.fill();
}

function _slinger(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const skin = isP ? '#c4a068' : '#b88848';
  const cloth = isP ? '#6b5a34' : '#5a3a24';
  const clothD = isP ? '#4a3a20' : '#3a2418';

  _legs(ctx, x, y, s, walk, cloth, '#4a3020');

  // Body with woven texture
  _body(ctx, x, y, s, cloth, clothD);
  // Woven pattern
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 0.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.3, y - s * 0.15 + i * s * 0.12);
    ctx.lineTo(x + s * 0.3, y - s * 0.15 + i * s * 0.12); ctx.stroke();
  }

  // Off-hand
  ctx.fillStyle = skin; ctx.fillRect(x - dir * s * 0.32, y - s * 0.1, s * 0.15, s * 0.28);

  // Sling arm
  const slingAng = -dir * 0.6 + atk * dir * 0.9;
  ctx.save();
  ctx.translate(x + dir * s * 0.3, y - s * 0.12);
  ctx.rotate(slingAng);
  ctx.fillStyle = skin; ctx.fillRect(-s * 0.07, -s * 0.28, s * 0.14, s * 0.3);
  // Sling cords
  ctx.strokeStyle = '#b09060'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.28); ctx.quadraticCurveTo(dir * s * 0.2, -s * 0.45, dir * s * 0.36, -s * 0.54); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * 0.28); ctx.quadraticCurveTo(dir * s * 0.15, -s * 0.35, dir * s * 0.3, -s * 0.4); ctx.stroke();
  // Stone projectile
  const stG = ctx.createRadialGradient(dir * s * 0.33, -s * 0.52, 0, dir * s * 0.33, -s * 0.52, s * 0.09);
  stG.addColorStop(0, '#aaa'); stG.addColorStop(1, '#666');
  ctx.fillStyle = stG;
  ctx.beginPath(); ctx.arc(dir * s * 0.34, -s * 0.52, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Head with headband
  _head(ctx, x, y, s, skin, '#7a5020');
  // Headband
  ctx.fillStyle = '#8a6030';
  ctx.beginPath(); ctx.arc(x, y - s * 0.58, s * 0.33, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
  ctx.fillStyle = '#7a5025'; ctx.fillRect(x - s * 0.33, y - s * 0.62, s * 0.66, s * 0.09);
  // Feather detail
  ctx.fillStyle = '#a04020';
  ctx.beginPath();
  ctx.moveTo(x + dir * s * 0.28, y - s * 0.62);
  ctx.lineTo(x + dir * s * 0.38, y - s * 0.88);
  ctx.lineTo(x + dir * s * 0.32, y - s * 0.62);
  ctx.closePath(); ctx.fill();
  _eyes(ctx, x, y, s, dir);

  // Ammo pouch
  ctx.fillStyle = '#6a4a28';
  ctx.fillRect(x - dir * s * 0.3, y + s * 0.02, s * 0.14, s * 0.14);
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 0.5;
  ctx.strokeRect(x - dir * s * 0.3, y + s * 0.02, s * 0.14, s * 0.14);
}

function _shaman(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const skin = isP ? '#b09068' : '#9a7048';
  const robe = isP ? '#3a4848' : '#483830';
  const robeD = isP ? '#2a3434' : '#302420';
  const auraCol = isP ? '#44dd88' : '#dd6644';
  const frame = unit.animFrame * 5 | 0;

  _legs(ctx, x, y, s, walk, robe, '#2a2020');

  // Flowing robe body
  ctx.save();
  const rG = ctx.createLinearGradient(x, y - s * 0.3, x, y + s * 0.35);
  rG.addColorStop(0, robe); rG.addColorStop(1, robeD);
  ctx.fillStyle = rG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.48, y + s * 0.35);
  ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.05, x - s * 0.3, y - s * 0.28);
  ctx.lineTo(x + s * 0.3, y - s * 0.28);
  ctx.quadraticCurveTo(x + s * 0.42, y - s * 0.05, x + s * 0.48, y + s * 0.35);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = robeD; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();

  // Bone necklace
  ctx.strokeStyle = '#d8c8a0'; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.18, s * 0.2, -0.3, Math.PI + 0.3);
  ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const a = -0.3 + i * 0.78;
    const bx = x + Math.cos(a) * s * 0.2;
    const by = y - s * 0.18 + Math.sin(a) * s * 0.2;
    ctx.fillStyle = '#e8d8b0';
    ctx.beginPath(); ctx.ellipse(bx, by, s * 0.035, s * 0.05, a, 0, Math.PI * 2); ctx.fill();
  }

  // Staff arm
  const staffAng = atk * dir * 0.6;
  ctx.save();
  ctx.translate(x + dir * s * 0.28, y - s * 0.08);
  ctx.rotate(staffAng);
  ctx.fillStyle = skin; ctx.fillRect(-s * 0.07, -s * 0.08, s * 0.14, s * 0.26);
  // Staff
  ctx.fillStyle = '#6a5030';
  ctx.fillRect(-s * 0.04, -s * 0.6, s * 0.08, s * 1.0);
  ctx.fillStyle = '#5a4020';
  ctx.fillRect(-s * 0.04, -s * 0.6, s * 0.03, s * 1.0);
  // Crystal on top
  ctx.save();
  ctx.shadowBlur = 12; ctx.shadowColor = auraCol;
  const cPulse = 0.5 + Math.sin(frame * 0.08) * 0.3;
  ctx.fillStyle = auraCol; ctx.globalAlpha = cPulse;
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.72);
  ctx.lineTo(-s * 0.08, -s * 0.6);
  ctx.lineTo(0, -s * 0.5);
  ctx.lineTo(s * 0.08, -s * 0.6);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();

  // Off-hand
  ctx.fillStyle = skin; ctx.fillRect(x - dir * s * 0.32, y - s * 0.1, s * 0.14, s * 0.26);

  // Head with feathered headdress
  _head(ctx, x, y, s, skin, '#6a4828');
  // Headdress base
  ctx.fillStyle = '#5a3818';
  ctx.beginPath(); ctx.arc(x, y - s * 0.6, s * 0.34, Math.PI * 1.1, Math.PI * 1.9); ctx.fill();
  // Feathers
  const featherCols = ['#cc4422', '#44aa44', '#ddaa22'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = featherCols[i];
    const fx = x - s * 0.12 + i * s * 0.12;
    ctx.beginPath();
    ctx.moveTo(fx - s * 0.03, y - s * 0.78);
    ctx.quadraticCurveTo(fx + (i % 2 ? s * 0.04 : -s * 0.03), y - s * 1.1 - i * s * 0.05, fx + s * 0.03, y - s * 0.78);
    ctx.closePath(); ctx.fill();
  }

  // Mystical eye marking
  ctx.fillStyle = auraCol; ctx.globalAlpha = 0.4;
  ctx.beginPath(); ctx.arc(x - dir * s * 0.12, y - s * 0.44, s * 0.04, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  _eyes(ctx, x, y, s, dir);

  // Aura particles (healing when attacking)
  if (atk > 0.2) {
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const a = frame * 0.1 + i * 1.57;
      const pr = s * 0.6 + Math.sin(frame * 0.05 + i) * s * 0.2;
      const px = x + Math.cos(a) * pr;
      const py = y - s * 0.2 + Math.sin(a) * pr * 0.5;
      ctx.fillStyle = `rgba(${isP ? '68,221,136' : '221,102,68'},${0.3 + Math.sin(frame * 0.1 + i) * 0.2})`;
      ctx.beginPath(); ctx.arc(px, py, s * 0.05, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// ===================================================================
//                        MEDIEVAL UNITS
// ===================================================================

function _swordsman(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const metal = isP ? '#6a8aaa' : '#aa6a6a';
  const metalD = isP ? '#4a6a8a' : '#8a4a4a';
  const dark = isP ? '#2a4a6a' : '#6a2a2a';
  const skin = '#c4a080';
  const capeCol = isP ? '#2244aa' : '#aa2244';

  _legs(ctx, x, y, s, walk, metal, '#3a3a4a', true);

  // Cape behind body
  ctx.save();
  ctx.fillStyle = capeCol;
  ctx.globalAlpha = 0.7;
  const capeSway = Math.sin(walk * 1.5) * s * 0.06;
  ctx.beginPath();
  ctx.moveTo(x - dir * s * 0.2, y - s * 0.2);
  ctx.quadraticCurveTo(x - dir * s * 0.5, y + s * 0.1 + capeSway, x - dir * s * 0.45, y + s * 0.4);
  ctx.lineTo(x - dir * s * 0.15, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();

  // Armor body
  ctx.save();
  const aG = ctx.createLinearGradient(x - s * 0.35, y - s * 0.28, x + s * 0.35, y + s * 0.3);
  aG.addColorStop(0, _lighten(metal, 0.1)); aG.addColorStop(0.4, metal); aG.addColorStop(1, metalD);
  ctx.fillStyle = aG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.48, y + s * 0.3);
  ctx.lineTo(x - s * 0.34, y - s * 0.28);
  ctx.lineTo(x + s * 0.34, y - s * 0.28);
  ctx.lineTo(x + s * 0.48, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = metalD; ctx.lineWidth = 1; ctx.stroke();
  // Chest cross
  ctx.fillStyle = dark; ctx.fillRect(x - s * 0.1, y - s * 0.22, s * 0.2, s * 0.38);
  // Shoulder pauldrons
  for (const side of [-1, 1]) {
    const pG = ctx.createRadialGradient(x + side * s * 0.38, y - s * 0.22, 0, x + side * s * 0.38, y - s * 0.22, s * 0.15);
    pG.addColorStop(0, _lighten(metal, 0.15)); pG.addColorStop(1, metalD);
    ctx.fillStyle = pG;
    ctx.beginPath(); ctx.arc(x + side * s * 0.38, y - s * 0.22, s * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = metalD; ctx.lineWidth = 0.8; ctx.stroke();
  }
  ctx.restore();

  // Shield arm (off-hand)
  ctx.save();
  ctx.fillStyle = dark;
  ctx.fillRect(x - dir * s * 0.44, y - s * 0.22, s * 0.24, s * 0.38);
  ctx.strokeStyle = '#8899aa'; ctx.lineWidth = 1; ctx.strokeRect(x - dir * s * 0.44, y - s * 0.22, s * 0.24, s * 0.38);
  // Shield emblem
  ctx.fillStyle = isP ? '#cc3344' : '#4433cc';
  ctx.beginPath();
  ctx.moveTo(x - dir * s * 0.32, y - s * 0.15);
  ctx.lineTo(x - dir * s * 0.32, y + s * 0.05);
  ctx.lineTo(x - dir * s * 0.26, y + s * 0.08);
  ctx.lineTo(x - dir * s * 0.2, y + s * 0.05);
  ctx.lineTo(x - dir * s * 0.2, y - s * 0.15);
  ctx.closePath(); ctx.fill();
  // Shield cross
  ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(x - dir * s * 0.32, y - s * 0.04); ctx.lineTo(x - dir * s * 0.2, y - s * 0.04); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - dir * s * 0.26, y - s * 0.15); ctx.lineTo(x - dir * s * 0.26, y + s * 0.05); ctx.stroke();
  ctx.restore();

  // Sword arm with swing
  const swAng = atk * dir * 1.0 - dir * 0.2;
  ctx.save();
  ctx.translate(x + dir * s * 0.32, y - s * 0.1);
  ctx.rotate(swAng);
  ctx.fillStyle = metal; ctx.fillRect(-s * 0.09, -s * 0.1, s * 0.18, s * 0.28);
  // Sword blade with sheen
  const blG = ctx.createLinearGradient(-s * 0.05, -s * 0.1, s * 0.05, -s * 0.65);
  blG.addColorStop(0, '#ccd8e0'); blG.addColorStop(0.3, '#eef4f8'); blG.addColorStop(0.5, '#ccd8e0'); blG.addColorStop(1, '#dde8f0');
  ctx.fillStyle = blG;
  ctx.beginPath(); ctx.moveTo(-s * 0.04, -s * 0.1); ctx.lineTo(s * 0.04, -s * 0.1); ctx.lineTo(0, -s * 0.68); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#aac0d0'; ctx.lineWidth = 0.5; ctx.stroke();
  // Cross guard
  ctx.fillStyle = '#c0a040'; ctx.fillRect(-s * 0.14, -s * 0.12, s * 0.28, s * 0.06);
  // Pommel
  ctx.fillStyle = '#c0a040'; ctx.beginPath(); ctx.arc(0, s * 0.22, s * 0.04, 0, Math.PI * 2); ctx.fill();
  // Swing trail
  if (atk > 0.3) {
    ctx.globalAlpha = atk * 0.3;
    ctx.strokeStyle = '#eef'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -s * 0.35, s * 0.35, -Math.PI * 0.5, Math.PI * 0.3); ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Helm
  ctx.save();
  const hG = ctx.createRadialGradient(x - s * 0.06, y - s * 0.6, s * 0.05, x, y - s * 0.55, s * 0.33);
  hG.addColorStop(0, _lighten(metal, 0.12)); hG.addColorStop(1, metal);
  ctx.fillStyle = hG;
  ctx.beginPath(); ctx.arc(x, y - s * 0.55, s * 0.33, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = metalD; ctx.lineWidth = 1; ctx.stroke();
  // Visor slit
  ctx.fillStyle = '#1a2a3a'; ctx.fillRect(x + dir * s * 0.04, y - s * 0.57, dir * s * 0.22, s * 0.06);
  // Nose guard
  ctx.fillStyle = metalD; ctx.fillRect(x - s * 0.02, y - s * 0.7, s * 0.04, s * 0.2);
  // Helm crest
  ctx.fillStyle = isP ? '#cc3344' : '#4433cc';
  ctx.beginPath(); ctx.moveTo(x - s * 0.06, y - s * 0.85); ctx.lineTo(x + s * 0.06, y - s * 0.85); ctx.lineTo(x, y - s * 1.0); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function _archer(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const hood = isP ? '#2a5a2a' : '#5a2a2a';
  const hoodD = isP ? '#1a3a1a' : '#3a1a1a';
  const cloth = isP ? '#3a6a3a' : '#6a3a3a';
  const skin = '#c4a070';

  _legs(ctx, x, y, s, walk, '#5a4a28', '#3a3020');
  _body(ctx, x, y, s, cloth, hoodD, true);

  // Quiver
  ctx.fillStyle = '#6a4a28';
  ctx.save();
  ctx.translate(x - dir * s * 0.3, y - s * 0.2);
  ctx.rotate(-dir * 0.15);
  ctx.fillRect(-s * 0.06, -s * 0.15, s * 0.12, s * 0.38);
  ctx.strokeStyle = '#4a3018'; ctx.lineWidth = 0.8; ctx.strokeRect(-s * 0.06, -s * 0.15, s * 0.12, s * 0.38);
  // Arrow fletching tips
  ctx.fillStyle = '#e0b040';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(-s * 0.04 + i * s * 0.03, -s * 0.22 - i * s * 0.02, s * 0.02, s * 0.08);
  }
  ctx.restore();

  // Off-hand arm
  ctx.fillStyle = skin; ctx.fillRect(x - dir * s * 0.3, y - s * 0.1, s * 0.15, s * 0.28);

  // Bow arm
  const drawAngle = atk * 0.3;
  ctx.save();
  ctx.translate(x + dir * s * 0.27, y - s * 0.08);
  ctx.rotate(-dir * 0.15 + drawAngle * dir);
  // Arm
  ctx.fillStyle = skin; ctx.fillRect(-s * 0.07, -s * 0.1, s * 0.14, s * 0.28);
  // Bow with gradient
  ctx.lineWidth = 2.5;
  const bowG = ctx.createLinearGradient(0, -s * 0.38, 0, s * 0.38);
  bowG.addColorStop(0, '#6a3a1a'); bowG.addColorStop(0.5, '#8B5A2B'); bowG.addColorStop(1, '#6a3a1a');
  ctx.strokeStyle = bowG;
  ctx.beginPath(); ctx.arc(0, 0, s * 0.4, -Math.PI * 0.55, Math.PI * 0.55); ctx.stroke();
  // Bow string
  ctx.strokeStyle = '#e8e0d0'; ctx.lineWidth = 0.8;
  const pullback = atk * s * 0.08;
  ctx.beginPath(); ctx.moveTo(0, -s * 0.37); ctx.lineTo(-pullback, 0); ctx.lineTo(0, s * 0.37); ctx.stroke();
  // Arrow
  ctx.fillStyle = '#c8a040'; ctx.fillRect(-pullback - s * 0.28, -s * 0.015, s * 0.28, s * 0.03);
  // Arrowhead
  ctx.fillStyle = '#aabbcc';
  ctx.beginPath(); ctx.moveTo(-pullback - s * 0.28, -s * 0.03); ctx.lineTo(-pullback - s * 0.34, 0); ctx.lineTo(-pullback - s * 0.28, s * 0.03); ctx.closePath(); ctx.fill();
  // Fletching
  ctx.fillStyle = '#cc3333';
  ctx.beginPath(); ctx.moveTo(-pullback, -s * 0.02); ctx.lineTo(-pullback + s * 0.06, 0); ctx.lineTo(-pullback, s * 0.02); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Head with hood
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - s * 0.53, s * 0.28, 0, Math.PI * 2); ctx.fill();
  // Hood
  const hdG = ctx.createRadialGradient(x, y - s * 0.65, s * 0.05, x, y - s * 0.58, s * 0.35);
  hdG.addColorStop(0, _lighten(hood, 0.1)); hdG.addColorStop(1, hood);
  ctx.fillStyle = hdG;
  ctx.beginPath(); ctx.arc(x, y - s * 0.6, s * 0.34, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - s * 0.53, s * 0.3, Math.PI * 1.0, 0, true); ctx.fill();
  // Hood point
  ctx.beginPath();
  ctx.moveTo(x - dir * s * 0.1, y - s * 0.9);
  ctx.lineTo(x - dir * s * 0.28, y - s * 0.78);
  ctx.lineTo(x, y - s * 0.85);
  ctx.closePath(); ctx.fill();
  _eyes(ctx, x, y, s, dir);
}

function _priest(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const robe = isP ? '#e0d8c8' : '#c8b0a0';
  const robeD = isP ? '#c0b8a0' : '#a89080';
  const accent = isP ? '#c8a040' : '#a06030';
  const holyCol = isP ? '#ffe888' : '#ffaa66';
  const frame = unit.animFrame * 5 | 0;

  _legs(ctx, x, y, s, walk, robe, robeD);

  // Flowing white robes
  ctx.save();
  const rG = ctx.createLinearGradient(x, y - s * 0.3, x, y + s * 0.4);
  rG.addColorStop(0, robe); rG.addColorStop(0.7, robeD); rG.addColorStop(1, _darken(robeD, 0.1));
  ctx.fillStyle = rG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y + s * 0.38);
  ctx.quadraticCurveTo(x - s * 0.44, y, x - s * 0.32, y - s * 0.28);
  ctx.lineTo(x + s * 0.32, y - s * 0.28);
  ctx.quadraticCurveTo(x + s * 0.44, y, x + s * 0.5, y + s * 0.38);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = _darken(robeD, 0.15); ctx.lineWidth = 1; ctx.stroke();
  // Robe trim
  ctx.fillStyle = accent;
  ctx.fillRect(x - s * 0.42, y + s * 0.28, s * 0.84, s * 0.05);
  // Cross emblem on chest
  ctx.fillStyle = accent;
  ctx.fillRect(x - s * 0.03, y - s * 0.22, s * 0.06, s * 0.2);
  ctx.fillRect(x - s * 0.08, y - s * 0.16, s * 0.16, s * 0.05);
  ctx.restore();

  // Staff arm
  const staffAng = atk * dir * 0.5;
  ctx.save();
  ctx.translate(x + dir * s * 0.3, y - s * 0.1);
  ctx.rotate(staffAng);
  // Sleeve
  ctx.fillStyle = robe; ctx.fillRect(-s * 0.09, -s * 0.08, s * 0.18, s * 0.28);
  // Staff
  ctx.fillStyle = '#8a7040';
  ctx.fillRect(-s * 0.035, -s * 0.65, s * 0.07, s * 1.05);
  ctx.fillStyle = '#7a6030';
  ctx.fillRect(-s * 0.035, -s * 0.65, s * 0.025, s * 1.05);
  // Cross top
  ctx.fillStyle = accent;
  ctx.fillRect(-s * 0.035, -s * 0.75, s * 0.07, s * 0.12);
  ctx.fillRect(-s * 0.09, -s * 0.68, s * 0.18, s * 0.06);
  // Glow at cross
  ctx.save();
  ctx.shadowBlur = 10; ctx.shadowColor = holyCol;
  ctx.fillStyle = `rgba(${isP ? '255,232,136' : '255,170,102'},${0.3 + Math.sin(frame * 0.08) * 0.2})`;
  ctx.beginPath(); ctx.arc(0, -s * 0.68, s * 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();

  // Off-hand — book
  ctx.save();
  ctx.translate(x - dir * s * 0.3, y - s * 0.02);
  ctx.fillStyle = '#6a3020'; ctx.fillRect(-s * 0.08, -s * 0.05, s * 0.16, s * 0.12);
  ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-s * 0.06, -s * 0.04, s * 0.12, s * 0.1);
  ctx.restore();

  // Head
  const skinCol = '#d4b898';
  _head(ctx, x, y, s, skinCol, '#8a6848');

  // Golden halo
  ctx.save();
  ctx.strokeStyle = accent; ctx.lineWidth = 2;
  ctx.shadowBlur = 8; ctx.shadowColor = holyCol;
  ctx.beginPath();
  ctx.ellipse(x, y - s * 0.82, s * 0.25, s * 0.08, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = `rgba(${isP ? '255,232,136' : '255,170,102'},0.12)`;
  ctx.fill();
  ctx.restore();

  // Tonsure hairstyle
  ctx.fillStyle = '#5a3a20';
  ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.31, Math.PI * 0.7, Math.PI * 1.3, true); ctx.fill();

  _eyes(ctx, x, y, s, dir);

  // Divine glow when attacking (healing)
  if (atk > 0.3) {
    ctx.save();
    ctx.globalAlpha = atk * 0.35;
    _glow(ctx, x, y - s * 0.2, s * 0.8, holyCol, 0.25);
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}

// ===================================================================
//                        INDUSTRIAL UNITS
// ===================================================================

function _rifleman(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const uniform = isP ? '#2a3a5a' : '#5a2a2a';
  const uniformD = isP ? '#1a2a3a' : '#3a1a1a';
  const cap = isP ? '#1a2a4a' : '#4a1a1a';
  const skin = '#c8a880';

  _legs(ctx, x, y, s, walk, uniform, '#1a1a2a', true);
  _body(ctx, x, y, s, uniform, uniformD, true);

  // Epaulettes
  ctx.fillStyle = '#c0a040';
  ctx.fillRect(x - s * 0.46, y - s * 0.22, s * 0.14, s * 0.08);
  ctx.fillRect(x + s * 0.32, y - s * 0.22, s * 0.14, s * 0.08);
  // Buttons
  ctx.fillStyle = '#d0b060';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(x, y - s * 0.15 + i * s * 0.1, s * 0.025, 0, Math.PI * 2); ctx.fill();
  }

  // Off-hand arm (stabilizing)
  ctx.fillStyle = skin; ctx.fillRect(x - dir * s * 0.32, y - s * 0.08, s * 0.14, s * 0.28);

  // Rifle arm
  const gunRecoil = atk * s * 0.05;
  ctx.save();
  ctx.translate(x + dir * s * 0.27, y - s * 0.06);
  ctx.rotate(-dir * 0.12);
  // Arm
  ctx.fillStyle = uniform; ctx.fillRect(-s * 0.08, -s * 0.08, s * 0.16, s * 0.26);
  ctx.fillStyle = skin; ctx.fillRect(-s * 0.06, s * 0.16, s * 0.12, s * 0.08);
  // Rifle stock
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(dir * s * 0.08 - gunRecoil, -s * 0.05, dir * s * 0.35, s * 0.1);
  // Rifle barrel
  const barG = ctx.createLinearGradient(0, -s * 0.04, 0, s * 0.04);
  barG.addColorStop(0, '#555'); barG.addColorStop(0.5, '#3a3a3a'); barG.addColorStop(1, '#444');
  ctx.fillStyle = barG;
  ctx.fillRect(dir * s * 0.42 - gunRecoil, -s * 0.035, dir * s * 0.38, s * 0.07);
  // Barrel tip
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(dir * s * 0.78 - gunRecoil, -s * 0.04, dir * s * 0.06, s * 0.08);
  // Bayonet
  ctx.fillStyle = '#cce0f0';
  ctx.beginPath();
  ctx.moveTo(dir * s * 0.84 - gunRecoil, -s * 0.03);
  ctx.lineTo(dir * s * 0.98 - gunRecoil, 0);
  ctx.lineTo(dir * s * 0.84 - gunRecoil, s * 0.03);
  ctx.closePath(); ctx.fill();
  // Muzzle flash
  if (atk > 0.65) {
    ctx.save();
    const fAlpha = (atk - 0.65) * 2.8;
    ctx.shadowBlur = 12; ctx.shadowColor = '#ffcc44';
    ctx.fillStyle = `rgba(255,200,50,${fAlpha})`;
    ctx.beginPath(); ctx.arc(dir * s * 0.85 - gunRecoil, 0, s * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,255,200,${fAlpha * 0.6})`;
    ctx.beginPath(); ctx.arc(dir * s * 0.85 - gunRecoil, 0, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Head
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - s * 0.53, s * 0.27, 0, Math.PI * 2); ctx.fill();
  // Kepi cap
  const capG = ctx.createLinearGradient(x, y - s * 0.82, x, y - s * 0.56);
  capG.addColorStop(0, _lighten(cap, 0.08)); capG.addColorStop(1, cap);
  ctx.fillStyle = capG;
  ctx.fillRect(x - s * 0.23, y - s * 0.8, s * 0.46, s * 0.32);
  // Brim
  ctx.fillStyle = cap;
  ctx.fillRect(x - s * 0.26, y - s * 0.62, s * 0.52, s * 0.08);
  // Cap badge
  ctx.fillStyle = '#c0a040';
  ctx.beginPath(); ctx.arc(x, y - s * 0.72, s * 0.06, 0, Math.PI * 2); ctx.fill();
  // Mustache
  ctx.fillStyle = '#4a3020';
  ctx.beginPath();
  ctx.moveTo(x - s * 0.12, y - s * 0.42);
  ctx.quadraticCurveTo(x, y - s * 0.38, x + s * 0.12, y - s * 0.42);
  ctx.quadraticCurveTo(x, y - s * 0.35, x - s * 0.12, y - s * 0.42);
  ctx.fill();
  _eyes(ctx, x, y, s, dir);
}

function _cannon(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const wood = isP ? '#7a5a28' : '#6a3a18';
  const woodD = isP ? '#5a4018' : '#4a2810';
  const metal = '#4a4a54';
  const recoil = atk * s * 0.1;

  // Wheels
  for (const wx of [-s * 0.38, s * 0.38]) {
    ctx.save();
    ctx.translate(x + wx, y + s * 0.34);
    ctx.rotate(walk * 0.3);
    // Wheel rim
    const wG = ctx.createRadialGradient(0, 0, s * 0.06, 0, 0, s * 0.32);
    wG.addColorStop(0, '#5a4020'); wG.addColorStop(0.6, wood); wG.addColorStop(1, woodD);
    ctx.fillStyle = wG;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.32, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 2.5; ctx.stroke();
    // Spokes
    ctx.strokeStyle = '#5a4020'; ctx.lineWidth = 1.5;
    for (let sp = 0; sp < 8; sp++) {
      const a = sp * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 0.28, Math.sin(a) * s * 0.28); ctx.stroke();
    }
    // Hub
    const hubG = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.1);
    hubG.addColorStop(0, '#666'); hubG.addColorStop(1, '#444');
    ctx.fillStyle = hubG;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1; ctx.stroke();
    // Iron rim band
    ctx.strokeStyle = '#555'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // Carriage body
  ctx.save();
  const cG = ctx.createLinearGradient(x - s * 0.4, y - s * 0.06, x + s * 0.4, y + s * 0.3);
  cG.addColorStop(0, _lighten(wood, 0.05)); cG.addColorStop(1, wood);
  ctx.fillStyle = cG;
  ctx.fillRect(x - s * 0.44, y - s * 0.06, s * 0.88, s * 0.38);
  ctx.strokeStyle = woodD; ctx.lineWidth = 1.5; ctx.stroke();
  // Wood grain lines
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 0.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.4, y + i * s * 0.1); ctx.lineTo(x + s * 0.4, y + i * s * 0.1); ctx.stroke();
  }
  // Elevation mechanism
  ctx.fillStyle = '#5a4a3a'; ctx.fillRect(x - s * 0.1, y - s * 0.18, s * 0.2, s * 0.14);
  ctx.restore();

  // Barrel
  ctx.save();
  ctx.translate(x - recoil * dir * 0.5, y - s * 0.06);
  ctx.rotate(-dir * 0.1);
  const bl = s * 0.78;
  // Barrel gradient
  const bG = ctx.createLinearGradient(0, -s * 0.12, 0, s * 0.12);
  bG.addColorStop(0, '#5a5a64'); bG.addColorStop(0.3, '#4a4a54'); bG.addColorStop(1, '#3a3a44');
  ctx.fillStyle = bG;
  ctx.fillRect(dir * s * 0.08, -s * 0.11, dir * bl, s * 0.22);
  // Barrel bands
  ctx.fillStyle = '#666';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(dir * (s * 0.2 + i * s * 0.22), -s * 0.12, dir * s * 0.06, s * 0.24);
  }
  // Muzzle
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(dir * (s * 0.08 + bl - s * 0.08), -s * 0.12, dir * s * 0.1, s * 0.24);
  // Muzzle flash
  if (atk > 0.6) {
    const alpha = (atk - 0.6) * 2.5;
    ctx.save(); ctx.shadowBlur = 18; ctx.shadowColor = '#ffcc44';
    ctx.fillStyle = `rgba(255,200,60,${alpha})`;
    ctx.beginPath(); ctx.arc(dir * (s * 0.08 + bl + s * 0.05), 0, s * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,255,200,${alpha * 0.7})`;
    ctx.beginPath(); ctx.arc(dir * (s * 0.08 + bl + s * 0.05), 0, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Crew member
  const crewX = x - dir * s * 0.4;
  const crewUniform = isP ? '#3a4a6a' : '#4a2a2a';
  ctx.fillStyle = crewUniform;
  ctx.fillRect(crewX - s * 0.1, y - s * 0.4, s * 0.2, s * 0.34);
  ctx.fillStyle = '#c4a080'; ctx.beginPath(); ctx.arc(crewX, y - s * 0.48, s * 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isP ? '#1a2a4a' : '#3a1a1a';
  ctx.fillRect(crewX - s * 0.12, y - s * 0.58, s * 0.24, s * 0.1);

  // Smoke trail
  if (atk > 0.4) {
    const a = (atk - 0.4) * 1.5;
    ctx.fillStyle = `rgba(160,160,160,${a * 0.25})`;
    ctx.beginPath(); ctx.arc(x + dir * s * 0.9, y - s * 0.15, s * 0.2 * a, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(180,180,180,${a * 0.15})`;
    ctx.beginPath(); ctx.arc(x + dir * s * 1.05, y - s * 0.25, s * 0.15 * a, 0, Math.PI * 2); ctx.fill();
  }
}

function _medic(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const uniform = isP ? '#3a5a4a' : '#5a3a3a';
  const uniformD = isP ? '#2a4a3a' : '#4a2a2a';
  const skin = '#c8a888';
  const frame = unit.animFrame * 5 | 0;

  _legs(ctx, x, y, s, walk, uniform, '#2a2a2a', true);
  _body(ctx, x, y, s, uniform, uniformD, true);

  // Red cross armband (on arm closest to viewer)
  ctx.save();
  ctx.fillStyle = '#fff';
  ctx.fillRect(x + dir * s * 0.3, y - s * 0.18, s * 0.14, s * 0.1);
  ctx.fillStyle = '#cc2222';
  ctx.fillRect(x + dir * s * 0.34, y - s * 0.17, s * 0.06, s * 0.08);
  ctx.fillRect(x + dir * s * 0.32, y - s * 0.15, s * 0.1, s * 0.04);
  ctx.restore();

  // Medical bag
  ctx.save();
  ctx.translate(x - dir * s * 0.38, y + s * 0.05);
  ctx.fillStyle = '#8a6a4a';
  _roundRect(ctx, -s * 0.1, -s * 0.06, s * 0.2, s * 0.14, 2);
  ctx.fill();
  ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 0.8; ctx.stroke();
  // Cross on bag
  ctx.fillStyle = '#cc2222';
  ctx.fillRect(-s * 0.02, -s * 0.04, s * 0.04, s * 0.1);
  ctx.fillRect(-s * 0.05, -s * 0.01, s * 0.1, s * 0.04);
  ctx.restore();

  // Off-hand arm
  ctx.fillStyle = skin; ctx.fillRect(x - dir * s * 0.32, y - s * 0.08, s * 0.14, s * 0.26);

  // Syringe/bandage arm
  const healAng = atk * dir * 0.4;
  ctx.save();
  ctx.translate(x + dir * s * 0.28, y - s * 0.06);
  ctx.rotate(healAng);
  ctx.fillStyle = uniform; ctx.fillRect(-s * 0.08, -s * 0.06, s * 0.16, s * 0.24);
  ctx.fillStyle = skin; ctx.fillRect(-s * 0.06, s * 0.16, s * 0.12, s * 0.06);
  // Syringe
  ctx.fillStyle = '#ddd';
  ctx.fillRect(-s * 0.025, s * 0.2, s * 0.05, s * 0.25);
  ctx.fillStyle = '#88ccee';
  ctx.fillRect(-s * 0.02, s * 0.22, s * 0.04, s * 0.15);
  ctx.fillStyle = '#aaa';
  ctx.beginPath();
  ctx.moveTo(-s * 0.015, s * 0.45);
  ctx.lineTo(s * 0.015, s * 0.45);
  ctx.lineTo(0, s * 0.52);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Head
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.27, 0, Math.PI * 2); ctx.fill();
  // Helmet with red cross
  ctx.fillStyle = isP ? '#4a6a5a' : '#5a3a3a';
  ctx.beginPath(); ctx.arc(x, y - s * 0.58, s * 0.3, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + dir * s * 0.12, y - s * 0.66, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cc2222';
  ctx.fillRect(x + dir * s * 0.1, y - s * 0.7, s * 0.04, s * 0.08);
  ctx.fillRect(x + dir * s * 0.08, y - s * 0.68, s * 0.08, s * 0.04);
  _eyes(ctx, x, y, s, dir);

  // Heal pulse aura
  if (atk > 0.3) {
    ctx.save();
    const pulseR = s * 0.5 + atk * s * 0.4;
    ctx.globalAlpha = (1 - atk) * 0.3;
    ctx.strokeStyle = isP ? '#44ee88' : '#ee6644';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, pulseR, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
  }
}

// ===================================================================
//                        MODERN UNITS
// ===================================================================

function _soldier(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const tact = isP ? '#3a5a38' : '#5a3838';
  const tactD = isP ? '#2a4a28' : '#4a2828';
  const helm = isP ? '#2a4a28' : '#4a2828';
  const skin = '#c4a880';

  _legs(ctx, x, y, s, walk, tact, '#2a2a1a', true);

  // Tactical vest body
  ctx.save();
  const bG = ctx.createLinearGradient(x - s * 0.4, y - s * 0.25, x + s * 0.4, y + s * 0.3);
  bG.addColorStop(0, _lighten(tact, 0.06)); bG.addColorStop(0.5, tact); bG.addColorStop(1, tactD);
  ctx.fillStyle = bG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.46, y + s * 0.3);
  ctx.lineTo(x - s * 0.32, y - s * 0.26);
  ctx.lineTo(x + s * 0.32, y - s * 0.26);
  ctx.lineTo(x + s * 0.46, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = tactD; ctx.lineWidth = 1; ctx.stroke();
  // Vest plate carrier
  ctx.fillStyle = _darken(tact, 0.1);
  ctx.fillRect(x - s * 0.26, y - s * 0.2, s * 0.52, s * 0.4);
  // MOLLE webbing
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 0.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.24, y - s * 0.14 + i * s * 0.1); ctx.lineTo(x + s * 0.24, y - s * 0.14 + i * s * 0.1); ctx.stroke();
  }
  // Mag pouches
  ctx.fillStyle = tactD;
  ctx.fillRect(x - s * 0.24, y + s * 0.04, s * 0.1, s * 0.12);
  ctx.fillRect(x + s * 0.14, y + s * 0.04, s * 0.1, s * 0.12);
  ctx.restore();

  // Off-hand arm
  ctx.fillStyle = tact; ctx.fillRect(x - dir * s * 0.4, y - s * 0.14, s * 0.18, s * 0.32);

  // Rifle arm
  const recoil = atk * s * 0.04;
  ctx.save();
  ctx.translate(x + dir * s * 0.3, y - s * 0.08);
  ctx.fillStyle = tact; ctx.fillRect(-s * 0.08, -s * 0.06, s * 0.16, s * 0.26);
  // Assault rifle
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(dir * s * 0.08 - recoil, -s * 0.06, dir * s * 0.55, s * 0.12);
  // Magazine
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(dir * s * 0.2 - recoil, s * 0.04, dir * s * 0.08, s * 0.12);
  // Rail & accessories
  ctx.fillStyle = '#333'; ctx.fillRect(dir * s * 0.42 - recoil, -s * 0.08, dir * s * 0.16, s * 0.04);
  // Red dot sight
  ctx.fillStyle = '#444'; ctx.fillRect(dir * s * 0.24 - recoil, -s * 0.12, dir * s * 0.1, s * 0.06);
  ctx.fillStyle = 'rgba(255,40,40,0.7)'; ctx.beginPath(); ctx.arc(dir * s * 0.29 - recoil, -s * 0.09, s * 0.015, 0, Math.PI * 2); ctx.fill();
  // Muzzle flash
  if (atk > 0.7) {
    ctx.save(); ctx.shadowBlur = 10; ctx.shadowColor = '#ffcc44';
    ctx.fillStyle = `rgba(255,200,80,${(atk - 0.7) * 3.3})`;
    ctx.beginPath(); ctx.arc(dir * s * 0.64 - recoil, 0, s * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Head
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.27, 0, Math.PI * 2); ctx.fill();
  // Helmet
  const helmG = ctx.createRadialGradient(x - s * 0.05, y - s * 0.62, s * 0.05, x, y - s * 0.56, s * 0.33);
  helmG.addColorStop(0, _lighten(helm, 0.1)); helmG.addColorStop(1, helm);
  ctx.fillStyle = helmG;
  ctx.beginPath(); ctx.arc(x, y - s * 0.58, s * 0.32, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
  ctx.fillRect(x - s * 0.32, y - s * 0.58, s * 0.64, s * 0.08);
  // NVG mount
  ctx.fillStyle = '#444';
  ctx.fillRect(x - s * 0.06, y - s * 0.82, s * 0.12, s * 0.1);
  // Goggles
  ctx.fillStyle = 'rgba(60,120,80,0.5)'; ctx.fillRect(x + dir * s * 0.06, y - s * 0.54, dir * s * 0.2, s * 0.06);
  _eyes(ctx, x, y, s, dir);
}

function _tank(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const hull = isP ? '#3a5a44' : '#5a3a3a';
  const hullD = isP ? '#2a4a34' : '#4a2a2a';
  const tread = '#2a2a2a';
  const recoil = atk * s * 0.12;

  // Tracks
  ctx.save();
  const tG = ctx.createLinearGradient(x, y + s * 0.18, x, y + s * 0.66);
  tG.addColorStop(0, '#333'); tG.addColorStop(1, '#1a1a1a');
  ctx.fillStyle = tG;
  ctx.beginPath(); ctx.roundRect(x - s * 0.6, y + s * 0.18, s * 1.2, s * 0.48, s * 0.14); ctx.fill();
  ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.stroke();
  // Track links
  ctx.strokeStyle = '#444'; ctx.lineWidth = 1;
  for (let i = 0; i < 10; i++) {
    const tx = x - s * 0.54 + i * s * 0.12;
    ctx.beginPath(); ctx.moveTo(tx, y + s * 0.2); ctx.lineTo(tx, y + s * 0.64); ctx.stroke();
  }
  // Road wheels
  for (const rx of [-s * 0.44, -s * 0.22, 0, s * 0.22, s * 0.44]) {
    ctx.save();
    ctx.translate(x + rx, y + s * 0.42);
    ctx.rotate(walk * 0.5);
    const wG = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 0.11);
    wG.addColorStop(0, '#666'); wG.addColorStop(1, '#3a3a3a');
    ctx.fillStyle = wG;
    ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#555'; ctx.lineWidth = 0.5;
    for (let sp = 0; sp < 4; sp++) {
      const a = sp * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 0.08, Math.sin(a) * s * 0.08); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // Hull body
  ctx.save();
  const hG = ctx.createLinearGradient(x - s * 0.45, y - s * 0.16, x + s * 0.45, y + s * 0.22);
  hG.addColorStop(0, _lighten(hull, 0.08)); hG.addColorStop(0.5, hull); hG.addColorStop(1, hullD);
  ctx.fillStyle = hG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.52, y + s * 0.22);
  ctx.lineTo(x - s * 0.42, y - s * 0.16);
  ctx.lineTo(x + s * 0.42, y - s * 0.16);
  ctx.lineTo(x + s * 0.52, y + s * 0.22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = hullD; ctx.lineWidth = 1.5; ctx.stroke();
  // Hull detail line
  ctx.strokeStyle = hullD; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - s * 0.38, y + s * 0.04); ctx.lineTo(x + s * 0.38, y + s * 0.04); ctx.stroke();
  // ERA panels
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fillRect(x - s * 0.35, y - s * 0.12, s * 0.3, s * 0.14);
  ctx.fillRect(x + s * 0.05, y - s * 0.12, s * 0.3, s * 0.14);
  ctx.restore();

  // Turret
  ctx.save();
  const turG = ctx.createRadialGradient(x, y - s * 0.18, s * 0.05, x, y - s * 0.14, s * 0.32);
  turG.addColorStop(0, _lighten(hull, 0.1)); turG.addColorStop(1, hull);
  ctx.fillStyle = turG;
  ctx.beginPath(); ctx.arc(x, y - s * 0.14, s * 0.32, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = hullD; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();

  // Main gun barrel
  ctx.save();
  const barG = ctx.createLinearGradient(0, y - s * 0.22, 0, y - s * 0.1);
  barG.addColorStop(0, '#4a4a4a'); barG.addColorStop(1, '#2a2a2a');
  ctx.fillStyle = barG;
  ctx.fillRect(x + dir * s * 0.3 - recoil * dir, y - s * 0.2, dir * s * 0.55, s * 0.1);
  // Muzzle brake
  ctx.fillStyle = '#222';
  ctx.fillRect(x + dir * s * 0.82 - recoil * dir, y - s * 0.22, dir * s * 0.08, s * 0.14);
  // Muzzle flash
  if (atk > 0.65) {
    const alpha = (atk - 0.65) * 3;
    ctx.save(); ctx.shadowBlur = 22; ctx.shadowColor = '#ffaa44';
    ctx.fillStyle = `rgba(255,180,60,${alpha})`;
    ctx.beginPath(); ctx.arc(x + dir * s * 0.92 - recoil * dir, y - s * 0.15, s * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,240,200,${alpha * 0.7})`;
    ctx.beginPath(); ctx.arc(x + dir * s * 0.92 - recoil * dir, y - s * 0.15, s * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Commander's hatch
  ctx.fillStyle = hullD; ctx.fillRect(x - s * 0.12, y - s * 0.4, s * 0.24, s * 0.08);
  ctx.fillStyle = hull; ctx.beginPath(); ctx.arc(x, y - s * 0.36, s * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.stroke();
  // Antenna
  ctx.strokeStyle = '#666'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x - dir * s * 0.22, y - s * 0.16); ctx.lineTo(x - dir * s * 0.26, y - s * 0.55); ctx.stroke();
  ctx.fillStyle = '#f44'; ctx.beginPath(); ctx.arc(x - dir * s * 0.26, y - s * 0.55, 1.5, 0, Math.PI * 2); ctx.fill();
}

function _engineer(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const vest = isP ? '#c8a040' : '#a06838';
  const vestD = isP ? '#a88030' : '#885028';
  const pants = isP ? '#3a5a5a' : '#5a3a3a';
  const skin = '#c8aa88';
  const droneCol = isP ? '#4488cc' : '#cc4444';
  const frame = unit.animFrame * 5 | 0;

  _legs(ctx, x, y, s, walk, pants, '#2a2a2a', true);

  // Utility vest body
  ctx.save();
  const bG = ctx.createLinearGradient(x - s * 0.35, y - s * 0.25, x + s * 0.35, y + s * 0.3);
  bG.addColorStop(0, vest); bG.addColorStop(1, vestD);
  ctx.fillStyle = bG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.46, y + s * 0.3);
  ctx.lineTo(x - s * 0.32, y - s * 0.26);
  ctx.lineTo(x + s * 0.32, y - s * 0.26);
  ctx.lineTo(x + s * 0.46, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = vestD; ctx.lineWidth = 1; ctx.stroke();
  // Tool pockets
  ctx.fillStyle = _darken(vest, 0.15);
  ctx.fillRect(x - s * 0.36, y - s * 0.05, s * 0.16, s * 0.18);
  ctx.fillRect(x + s * 0.2, y - s * 0.05, s * 0.16, s * 0.18);
  // Reflective strips
  ctx.fillStyle = 'rgba(255,255,200,0.15)';
  ctx.fillRect(x - s * 0.4, y + s * 0.12, s * 0.8, s * 0.04);
  ctx.restore();

  // Off-hand arm
  ctx.fillStyle = skin; ctx.fillRect(x - dir * s * 0.32, y - s * 0.08, s * 0.14, s * 0.26);

  // Wrench arm
  const wrenchAng = atk * dir * 0.5;
  ctx.save();
  ctx.translate(x + dir * s * 0.3, y - s * 0.06);
  ctx.rotate(wrenchAng);
  ctx.fillStyle = vest; ctx.fillRect(-s * 0.08, -s * 0.06, s * 0.16, s * 0.24);
  ctx.fillStyle = skin; ctx.fillRect(-s * 0.06, s * 0.16, s * 0.12, s * 0.06);
  // Wrench
  ctx.fillStyle = '#888';
  ctx.fillRect(-s * 0.03, s * 0.2, s * 0.06, s * 0.32);
  ctx.fillStyle = '#999';
  ctx.beginPath();
  ctx.moveTo(-s * 0.07, s * 0.5);
  ctx.lineTo(s * 0.07, s * 0.5);
  ctx.lineTo(s * 0.09, s * 0.56);
  ctx.lineTo(s * 0.03, s * 0.56);
  ctx.lineTo(s * 0.03, s * 0.52);
  ctx.lineTo(-s * 0.03, s * 0.52);
  ctx.lineTo(-s * 0.03, s * 0.56);
  ctx.lineTo(-s * 0.09, s * 0.56);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  // Head with hard hat
  ctx.fillStyle = skin; ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.27, 0, Math.PI * 2); ctx.fill();
  // Hard hat
  const hatG = ctx.createRadialGradient(x - s * 0.05, y - s * 0.7, s * 0.05, x, y - s * 0.6, s * 0.32);
  hatG.addColorStop(0, '#eecc44'); hatG.addColorStop(1, '#ccaa22');
  ctx.fillStyle = hatG;
  ctx.beginPath(); ctx.arc(x, y - s * 0.62, s * 0.32, Math.PI * 0.85, Math.PI * 2.15); ctx.fill();
  ctx.fillRect(x - s * 0.34, y - s * 0.6, s * 0.68, s * 0.06);
  // Hard hat brim
  ctx.fillStyle = '#ccaa22';
  ctx.fillRect(x - s * 0.36, y - s * 0.56, s * 0.72, s * 0.04);
  _eyes(ctx, x, y, s, dir);

  // Hovering drone
  ctx.save();
  const droneY = y - s * 1.1 + Math.sin(frame * 0.06) * s * 0.08;
  const droneX = x + Math.cos(frame * 0.04) * s * 0.12;
  // Drone body
  ctx.fillStyle = '#444';
  ctx.fillRect(droneX - s * 0.1, droneY - s * 0.03, s * 0.2, s * 0.06);
  // Rotors
  ctx.strokeStyle = 'rgba(150,150,150,0.4)'; ctx.lineWidth = 1;
  const rotA = frame * 0.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(droneX + side * s * 0.12, droneY - s * 0.03, s * 0.1, s * 0.02, rotA * side, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Drone light
  ctx.save(); ctx.shadowBlur = 6; ctx.shadowColor = droneCol;
  ctx.fillStyle = droneCol;
  ctx.beginPath(); ctx.arc(droneX, droneY + s * 0.02, s * 0.025, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Drone beam (when attacking/repairing)
  if (atk > 0.2) {
    ctx.strokeStyle = `rgba(${isP ? '68,136,204' : '204,68,68'},${atk * 0.4})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 3]);
    ctx.beginPath(); ctx.moveTo(droneX, droneY + s * 0.04); ctx.lineTo(x + dir * s * 0.3, y - s * 0.1); ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

// ===================================================================
//                        FUTURE UNITS
// ===================================================================

function _cyborg(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const organic = isP ? '#3a4a6a' : '#6a3a3a';
  const organicD = isP ? '#2a3a5a' : '#5a2a2a';
  const mech = '#3a3a4a';
  const mechD = '#2a2a3a';
  const glow = isP ? '#44ddff' : '#ff4466';
  const skin = '#b0987a';

  // Legs — one organic, one mechanical
  // Organic leg
  ctx.save(); ctx.translate(x - s * 0.17, y + s * 0.3); ctx.rotate(walk * 0.45);
  ctx.fillStyle = organic; ctx.fillRect(-s * 0.1, 0, s * 0.2, s * 0.45);
  ctx.fillStyle = organicD; ctx.fillRect(-s * 0.1, 0, s * 0.06, s * 0.45);
  ctx.fillStyle = organic; ctx.fillRect(-s * 0.12, s * 0.4, s * 0.26, s * 0.14);
  ctx.restore();
  // Mech leg
  ctx.save(); ctx.translate(x + s * 0.17, y + s * 0.3); ctx.rotate(-walk * 0.45);
  ctx.fillStyle = mech; ctx.fillRect(-s * 0.1, 0, s * 0.2, s * 0.45);
  ctx.fillStyle = mechD; ctx.fillRect(-s * 0.1, 0, s * 0.06, s * 0.45);
  ctx.fillStyle = '#555'; ctx.fillRect(-s * 0.12, s * 0.38, s * 0.26, s * 0.18);
  // Glow joint
  ctx.save(); ctx.shadowBlur = 8; ctx.shadowColor = glow;
  ctx.fillStyle = glow; ctx.fillRect(-s * 0.1, s * 0.2, s * 0.2, s * 0.04);
  ctx.restore();
  // Foot glow
  ctx.save(); ctx.shadowBlur = 6; ctx.shadowColor = glow;
  ctx.fillStyle = glow; ctx.fillRect(-s * 0.1, s * 0.52, s * 0.2, s * 0.04);
  ctx.restore();
  ctx.restore();

  // Body — split organic/mech
  ctx.save();
  // Organic half
  const oG = ctx.createLinearGradient(x - s * 0.42, y - s * 0.25, x, y + s * 0.3);
  oG.addColorStop(0, _lighten(organic, 0.08)); oG.addColorStop(1, organic);
  ctx.fillStyle = oG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.44, y + s * 0.3);
  ctx.lineTo(x - s * 0.32, y - s * 0.25);
  ctx.lineTo(x, y - s * 0.25);
  ctx.lineTo(x, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  // Mech half
  const mG = ctx.createLinearGradient(x, y - s * 0.25, x + s * 0.42, y + s * 0.3);
  mG.addColorStop(0, mech); mG.addColorStop(1, mechD);
  ctx.fillStyle = mG;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.3);
  ctx.lineTo(x, y - s * 0.25);
  ctx.lineTo(x + s * 0.32, y - s * 0.25);
  ctx.lineTo(x + s * 0.44, y + s * 0.3);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.25); ctx.lineTo(x, y + s * 0.3); ctx.stroke();
  // Tech lines on mech side
  ctx.strokeStyle = glow; ctx.lineWidth = 0.7; ctx.globalAlpha = 0.35;
  for (let ln = 0; ln < 3; ln++) {
    ctx.beginPath(); ctx.moveTo(x + s * 0.06, y - s * 0.2 + ln * s * 0.15);
    ctx.lineTo(x + s * 0.38, y - s * 0.2 + ln * s * 0.15); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Core power unit
  ctx.save(); ctx.shadowBlur = 8; ctx.shadowColor = glow;
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x + s * 0.15, y, s * 0.06, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();

  // Organic arm (behind)
  ctx.fillStyle = skin; ctx.fillRect(x - dir * s * 0.38, y - s * 0.12, s * 0.16, s * 0.3);

  // Energy blade arm
  const swAng = atk * dir * 0.9;
  ctx.save();
  ctx.translate(x + dir * s * 0.32, y - s * 0.15);
  ctx.rotate(swAng);
  // Mech arm
  ctx.fillStyle = mech; ctx.fillRect(-s * 0.1, -s * 0.05, s * 0.2, s * 0.34);
  ctx.fillStyle = mechD; ctx.fillRect(-s * 0.1, -s * 0.05, s * 0.06, s * 0.34);
  // Joint
  ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(0, s * 0.15, s * 0.06, 0, Math.PI * 2); ctx.fill();
  // Energy blade
  ctx.save(); ctx.shadowBlur = 14; ctx.shadowColor = glow;
  const bladeAlpha = 0.7 + atk * 0.3;
  ctx.globalAlpha = bladeAlpha;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.moveTo(-s * 0.04, s * 0.3);
  ctx.lineTo(s * 0.04, s * 0.3);
  ctx.lineTo(s * 0.015, s * 0.78);
  ctx.lineTo(-s * 0.015, s * 0.78);
  ctx.closePath(); ctx.fill();
  // Blade core
  ctx.fillStyle = '#fff'; ctx.globalAlpha = bladeAlpha * 0.6;
  ctx.beginPath();
  ctx.moveTo(-s * 0.02, s * 0.32);
  ctx.lineTo(s * 0.02, s * 0.32);
  ctx.lineTo(s * 0.008, s * 0.74);
  ctx.lineTo(-s * 0.008, s * 0.74);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();

  // Head — half organic, half mech
  // Organic side
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#7a6050'; ctx.lineWidth = 1; ctx.stroke();
  // Mech overlay
  ctx.fillStyle = mech;
  ctx.beginPath();
  ctx.arc(x, y - s * 0.52, s * 0.3, -Math.PI * 0.15, Math.PI * 0.5 + dir * 0.3);
  ctx.lineTo(x, y - s * 0.52);
  ctx.closePath(); ctx.fill();
  // Cyber eye (mech side)
  ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = glow;
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x + dir * s * 0.14, y - s * 0.54, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + dir * s * 0.15, y - s * 0.55, s * 0.035, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Organic eye
  ctx.fillStyle = '#f0f0ee';
  ctx.beginPath(); ctx.arc(x - dir * s * 0.08, y - s * 0.54, s * 0.07, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a3a6a';
  ctx.beginPath(); ctx.arc(x - dir * s * 0.07, y - s * 0.54, s * 0.04, 0, Math.PI * 2); ctx.fill();

  // Self-repair effect
  if (unit.hp < unit.maxHp * 0.5) {
    ctx.save();
    const repAlpha = 0.15 + Math.sin(unit.animFrame * 0.2) * 0.1;
    ctx.strokeStyle = `rgba(${isP ? '68,221,255' : '255,68,102'},${repAlpha})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 4]);
    ctx.beginPath(); ctx.arc(x, y, s * 0.55, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

function _mech(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const frame_c = '#3a3a4a';
  const frameD = '#2a2a3a';
  const panel = isP ? '#2a4a5a' : '#5a2a2a';
  const panelD = isP ? '#1a3a4a' : '#4a1a1a';
  const glow = isP ? '#44ddff' : '#ff4466';
  const recoil = atk * s * 0.07;
  const f = unit.animFrame * 5 | 0;

  // Legs — heavy mech legs
  for (const side of [-1, 1]) {
    const lx = x + side * s * 0.3;
    ctx.save(); ctx.translate(lx, y + s * 0.22); ctx.rotate(side * walk * 0.35);
    // Upper leg
    const ulG = ctx.createLinearGradient(-s * 0.13, 0, s * 0.13, 0);
    ulG.addColorStop(0, frame_c); ulG.addColorStop(0.5, _lighten(frame_c, 0.08)); ulG.addColorStop(1, frameD);
    ctx.fillStyle = ulG;
    ctx.fillRect(-s * 0.13, 0, s * 0.26, s * 0.36);
    ctx.fillStyle = panel; ctx.fillRect(-s * 0.09, s * 0.08, s * 0.18, s * 0.15);
    // Knee joint
    ctx.fillStyle = '#555'; ctx.beginPath(); ctx.arc(0, s * 0.36, s * 0.11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#666'; ctx.lineWidth = 1; ctx.stroke();
    // Lower leg
    ctx.fillStyle = frame_c; ctx.fillRect(-s * 0.11, s * 0.36, s * 0.22, s * 0.34);
    ctx.fillStyle = panel; ctx.fillRect(-s * 0.08, s * 0.4, s * 0.16, s * 0.2);
    // Foot
    ctx.fillStyle = panelD;
    ctx.fillRect(-s * 0.2, s * 0.66, s * 0.4, s * 0.14);
    // Foot glow
    ctx.save(); ctx.shadowBlur = 8; ctx.shadowColor = glow;
    ctx.fillStyle = glow; ctx.fillRect(-s * 0.18, s * 0.76, s * 0.36, s * 0.04);
    ctx.restore();
    ctx.restore();
  }

  // Main torso
  ctx.save();
  const tG = ctx.createLinearGradient(x - s * 0.5, y - s * 0.36, x + s * 0.5, y + s * 0.22);
  tG.addColorStop(0, _lighten(frame_c, 0.06)); tG.addColorStop(0.5, frame_c); tG.addColorStop(1, frameD);
  ctx.fillStyle = tG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.52, y + s * 0.22);
  ctx.lineTo(x - s * 0.44, y - s * 0.36);
  ctx.lineTo(x + s * 0.44, y - s * 0.36);
  ctx.lineTo(x + s * 0.52, y + s * 0.22);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#555'; ctx.lineWidth = 1.5; ctx.stroke();
  // Central panel
  ctx.fillStyle = panel;
  ctx.fillRect(x - s * 0.38, y - s * 0.28, s * 0.76, s * 0.42);
  // Panel glow border
  ctx.save(); ctx.shadowBlur = 8; ctx.shadowColor = glow;
  ctx.strokeStyle = glow; ctx.lineWidth = 1; ctx.globalAlpha = 0.5;
  ctx.strokeRect(x - s * 0.36, y - s * 0.26, s * 0.72, s * 0.38);
  ctx.globalAlpha = 1; ctx.restore();
  // Internal grid lines
  ctx.strokeStyle = `rgba(${_colToRGB(glow)},0.15)`; ctx.lineWidth = 0.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(x - s * 0.34, y - s * 0.18 + i * s * 0.14);
    ctx.lineTo(x + s * 0.34, y - s * 0.18 + i * s * 0.14); ctx.stroke();
  }
  ctx.restore();

  // Shoulder-mounted weapon pods
  for (const side of [-1, 1]) {
    ctx.save();
    // Shoulder
    const shG = ctx.createLinearGradient(x + side * s * 0.42, y - s * 0.3, x + side * s * 0.66, y - s * 0.1);
    shG.addColorStop(0, _lighten(frame_c, 0.05)); shG.addColorStop(1, frame_c);
    ctx.fillStyle = shG;
    ctx.fillRect(x + side * s * 0.42, y - s * 0.32, side * s * 0.26, s * 0.24);
    // Gun barrels
    const barR = (side === dir) ? recoil : 0;
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(x + side * s * 0.67 + side * barR, y - s * 0.26, side * s * 0.3, s * 0.06);
    ctx.fillRect(x + side * s * 0.67 + side * barR, y - s * 0.18, side * s * 0.3, s * 0.06);
    // Muzzle flash
    if (atk > 0.6 && side === dir) {
      const alpha = (atk - 0.6) * 2.5;
      ctx.save(); ctx.shadowBlur = 16; ctx.shadowColor = glow;
      ctx.fillStyle = glow; ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(x + side * s * 0.98 + side * barR, y - s * 0.2, s * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1; ctx.restore();
    }
    ctx.restore();
  }

  // Head/cockpit
  ctx.save();
  const hG = ctx.createRadialGradient(x, y - s * 0.3, s * 0.05, x, y - s * 0.28, s * 0.26);
  hG.addColorStop(0, '#2a3a4a'); hG.addColorStop(1, '#1a2a3a');
  ctx.fillStyle = hG;
  ctx.beginPath(); ctx.arc(x, y - s * 0.28, s * 0.26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = panel; ctx.lineWidth = 2; ctx.stroke();
  // Visor glow
  ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = glow;
  ctx.fillStyle = glow; ctx.globalAlpha = 0.25 + atk * 0.4;
  ctx.beginPath(); ctx.arc(x, y - s * 0.28, s * 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  // Center eye
  ctx.fillStyle = glow; ctx.globalAlpha = 0.6;
  ctx.beginPath(); ctx.arc(x, y - s * 0.32, s * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();
  ctx.restore();

  // Reactor core
  ctx.save(); ctx.shadowBlur = 14; ctx.shadowColor = glow;
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - s * 0.08, s * 0.08, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x, y - s * 0.08, s * 0.035, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function _nanite(ctx, x, y, dir, s, walk, atk, unit) {
  const isP = unit.team === 'player';
  const baseCol = isP ? '#3344aa' : '#aa3344';
  const glowCol = isP ? '#6688ff' : '#ff6688';
  const coreCol = isP ? '#88bbff' : '#ffaa88';
  const f = unit.animFrame * 5 | 0;
  const time = f * 0.05;

  // Semi-translucent humanoid form
  ctx.save();

  // Nanite swarm particles around body
  for (let i = 0; i < 12; i++) {
    const a = time + i * 0.524;
    const r = s * (0.35 + Math.sin(time * 2 + i * 0.8) * 0.15);
    const px = x + Math.cos(a) * r;
    const py = y - s * 0.2 + Math.sin(a) * r * 0.6;
    const pSize = s * 0.03 + Math.sin(time * 3 + i) * s * 0.015;
    ctx.fillStyle = `rgba(${_colToRGB(glowCol)},${0.3 + Math.sin(time * 2 + i) * 0.2})`;
    ctx.beginPath(); ctx.arc(px, py, pSize, 0, Math.PI * 2); ctx.fill();
  }

  // Legs — translucent shifting
  for (const side of [-1, 1]) {
    const lx = x + side * s * 0.16;
    const rot = side * walk * 0.4;
    ctx.save();
    ctx.translate(lx, y + s * 0.25);
    ctx.rotate(rot);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = baseCol;
    ctx.fillRect(-s * 0.09, 0, s * 0.18, s * 0.42);
    // Glow lines
    ctx.save(); ctx.shadowBlur = 4; ctx.shadowColor = glowCol;
    ctx.fillStyle = glowCol; ctx.globalAlpha = 0.3;
    ctx.fillRect(-s * 0.06, s * 0.1, s * 0.12, s * 0.02);
    ctx.fillRect(-s * 0.06, s * 0.25, s * 0.12, s * 0.02);
    ctx.globalAlpha = 1; ctx.restore();
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  // Body — shifting, translucent
  ctx.save();
  ctx.globalAlpha = 0.55;
  const bShift = Math.sin(time * 1.5) * s * 0.02;
  const bG = ctx.createLinearGradient(x - s * 0.35, y - s * 0.3, x + s * 0.35, y + s * 0.3);
  bG.addColorStop(0, baseCol);
  bG.addColorStop(0.5, _lighten(baseCol, 0.15));
  bG.addColorStop(1, baseCol);
  ctx.fillStyle = bG;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.42 + bShift, y + s * 0.28);
  ctx.quadraticCurveTo(x - s * 0.35, y, x - s * 0.28 + bShift, y - s * 0.26);
  ctx.lineTo(x + s * 0.28 - bShift, y - s * 0.26);
  ctx.quadraticCurveTo(x + s * 0.35, y, x + s * 0.42 - bShift, y + s * 0.28);
  ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // Glowing circuit-like lines inside body
  ctx.save(); ctx.shadowBlur = 6; ctx.shadowColor = glowCol;
  ctx.strokeStyle = glowCol; ctx.lineWidth = 1; ctx.globalAlpha = 0.3;
  ctx.beginPath(); ctx.moveTo(x - s * 0.2, y - s * 0.15); ctx.lineTo(x + s * 0.2, y - s * 0.15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - s * 0.2); ctx.lineTo(x, y + s * 0.15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - s * 0.15, y + s * 0.05); ctx.lineTo(x + s * 0.15, y + s * 0.05); ctx.stroke();
  ctx.globalAlpha = 1; ctx.restore();
  ctx.restore();

  // Core energy
  ctx.save(); ctx.shadowBlur = 16; ctx.shadowColor = coreCol;
  const corePulse = 0.5 + Math.sin(time * 3) * 0.3;
  ctx.fillStyle = coreCol; ctx.globalAlpha = corePulse;
  ctx.beginPath(); ctx.arc(x, y - s * 0.05, s * 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.globalAlpha = corePulse * 0.6;
  ctx.beginPath(); ctx.arc(x, y - s * 0.05, s * 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();

  // Arms — translucent
  for (const side of [-1, 1]) {
    ctx.save();
    const armAng = side === dir ? atk * dir * 0.5 : -walk * 0.3 * side;
    ctx.translate(x + side * s * 0.32, y - s * 0.12);
    ctx.rotate(armAng);
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = baseCol;
    ctx.fillRect(-s * 0.07, -s * 0.04, s * 0.14, s * 0.3);
    ctx.globalAlpha = 1;
    // Glow at "hand"
    ctx.save(); ctx.shadowBlur = 6; ctx.shadowColor = glowCol;
    ctx.fillStyle = glowCol; ctx.globalAlpha = 0.4;
    ctx.beginPath(); ctx.arc(0, s * 0.28, s * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.restore();
    ctx.restore();
  }

  // Head — glowing orb
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = baseCol;
  ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.28, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  // Face glow
  ctx.save(); ctx.shadowBlur = 12; ctx.shadowColor = glowCol;
  ctx.fillStyle = glowCol; ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.arc(x, y - s * 0.52, s * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1; ctx.restore();
  // Eyes — two bright points
  ctx.save(); ctx.shadowBlur = 8; ctx.shadowColor = '#fff';
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x + dir * s * 0.08, y - s * 0.54, s * 0.04, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x - dir * s * 0.06, y - s * 0.54, s * 0.035, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();

  // Nanite repair/attack effect
  if (atk > 0.2) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const a = time * 2 + i * 1.047;
      const r = s * 0.4 + atk * s * 0.3;
      const px = x + Math.cos(a) * r * 1.2;
      const py = y - s * 0.1 + Math.sin(a) * r * 0.4;
      ctx.fillStyle = `rgba(${_colToRGB(glowCol)},${atk * 0.5})`;
      ctx.beginPath(); ctx.arc(px, py, s * 0.04, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

// ===================================================================
//                     MAIN EXPORT
// ===================================================================

export function drawUnit(ctx, unit, frame) {
  if (!unit.alive) return;
  const x = unit.x, y = unit.y;
  const dir = unit.dir, s = unit.size;
  const walk = unit.isMoving ? Math.sin(unit.animFrame) : 0;
  const bob = unit.isMoving ? Math.abs(Math.sin(unit.animFrame)) * 2.0 : 0;
  const atk = unit.attackAnim / 12;

  // Ground shadow
  _shadow(ctx, x, y, s);

  // Hero glow
  if (unit.isHero) _heroGlow(ctx, x, y, s, frame);

  // Bobbed y position
  const yy = y - bob;

  // Ability VFX
  _abilityVFX(ctx, x, yy, s, unit, frame);

  // Draw the right sprite
  ctx.save();
  switch (unit.name) {
    case 'Clubber':   _clubber(ctx, x, yy, dir, s, walk, atk, unit);   break;
    case 'Slinger':   _slinger(ctx, x, yy, dir, s, walk, atk, unit);   break;
    case 'Shaman':    _shaman(ctx, x, yy, dir, s, walk, atk, unit);    break;
    case 'Swordsman': _swordsman(ctx, x, yy, dir, s, walk, atk, unit); break;
    case 'Archer':    _archer(ctx, x, yy, dir, s, walk, atk, unit);    break;
    case 'Priest':    _priest(ctx, x, yy, dir, s, walk, atk, unit);    break;
    case 'Rifleman':  _rifleman(ctx, x, yy, dir, s, walk, atk, unit);  break;
    case 'Cannon':    _cannon(ctx, x, yy, dir, s, walk, atk, unit);    break;
    case 'Medic':     _medic(ctx, x, yy, dir, s, walk, atk, unit);     break;
    case 'Soldier':   _soldier(ctx, x, yy, dir, s, walk, atk, unit);   break;
    case 'Tank':      _tank(ctx, x, yy, dir, s, walk, atk, unit);      break;
    case 'Engineer':  _engineer(ctx, x, yy, dir, s, walk, atk, unit);  break;
    case 'Cyborg':    _cyborg(ctx, x, yy, dir, s, walk, atk, unit);    break;
    case 'Mech':      _mech(ctx, x, yy, dir, s, walk, atk, unit);      break;
    case 'Nanite':    _nanite(ctx, x, yy, dir, s, walk, atk, unit);    break;
  }
  ctx.restore();

  // HP bar
  _hpBar(ctx, x, yy, s, unit);
}

// Backward-compat: also export as unitMethods mixin so game.js still works
export const unitMethods = {
  draw(ctx) {
    drawUnit(ctx, this, this.animFrame * 5 | 0);
  }
};
