// ============== UNIT FACTORY & UPDATE LOGIC ==============
// Plain-object unit creation and per-frame update.
// NO DOM, NO Canvas. Uses VFXQueue for all visual effects.

import { AGES, UPGRADES } from './config.js';
import { calculateDamage, resolveAbility, isCounter } from './combat.js';
import { SoundFX } from './sound.js';

let _nextId = 0;

/**
 * Reset unit ID counter. Call on game restart.
 */
export function resetUnitIds() { _nextId = 0; }

/**
 * Create a plain-object UnitState.
 * @param {number} x
 * @param {number} y
 * @param {import('./types.js').UnitConfig} cfg
 * @param {'player'|'enemy'} team
 * @param {number} ageLevel
 * @returns {import('./types.js').UnitState}
 */
export function createUnit(x, y, cfg, team, ageLevel) {
  const unit = {
    id: _nextId++,
    x, y,
    hp: cfg.hp,
    maxHp: cfg.hp,
    dmg: cfg.dmg,
    speed: cfg.speed,
    range: cfg.range,
    atkSpeed: cfg.atkSpeed,
    armor: cfg.armor || 0,
    name: cfg.name,
    role: cfg.role || 'melee',
    team,
    ageLevel,
    atkCooldown: 0,
    alive: true,
    dir: team === 'player' ? 1 : -1,
    size: 13 + ageLevel * 3,
    ranged: cfg.range > 60,
    retreatTimer: 0,
    isRetreating: false,
    abilityCounter: 0,
    abilityCooldown: 0,
    abilityState: {},
    animFrame: Math.random() * Math.PI * 2,
    isMoving: false,
    attackAnim: 0,
    prevX: x
  };

  // Set initial ability states based on unit name
  if (cfg.name === 'Swordsman') {
    unit.abilityState.riposteReady = true;
  }
  if (cfg.name === 'Rifleman') {
    unit.abilityState.quickDraw = true;
    unit.abilityState.quickDrawTimer = 0;
  }
  if (cfg.name === 'Soldier') {
    unit.abilityState.suppressionStacks = 0;
    unit.abilityState.suppressionTimer = 0;
  }

  return unit;
}

/**
 * Apply upgrade effects to a unit config copy.
 * @param {import('./types.js').UnitConfig} cfg - original config (will be copied)
 * @param {import('./types.js').UpgradeState} upgrades
 * @returns {import('./types.js').UnitConfig} modified copy
 */
export function applyUpgrades(cfg, upgrades) {
  const u = { ...cfg };
  for (let i = 0; i < upgrades.atk; i++) UPGRADES[0].effect(u);
  for (let i = 0; i < upgrades.def; i++) UPGRADES[1].effect(u);
  for (let i = 0; i < upgrades.spd; i++) UPGRADES[2].effect(u);
  for (let i = 0; i < upgrades.hp;  i++) UPGRADES[3].effect(u);
  return u;
}

/**
 * Update a single unit for one frame.
 * @param {import('./types.js').UnitState} unit
 * @param {import('./types.js').UnitState[]} enemies - units on the opposing team
 * @param {import('./types.js').BaseState} enemyBase - the base this unit is attacking
 * @param {import('./types.js').UnitState[]} allies - units on this unit's own team (for support abilities)
 * @param {import('./vfx.js').VFXQueue} vfxQueue
 * @param {number} frame - current game frame
 */
export function updateUnit(unit, enemies, enemyBase, allies, vfxQueue, frame) {
  if (!unit.alive) return;
  unit.prevX = unit.x;
  if (unit.atkCooldown > 0) unit.atkCooldown--;
  if (unit.attackAnim > 0) unit.attackAnim--;

  // Stunned check
  if (unit.abilityState && unit.abilityState.stunned && unit.abilityState.stunned > 0) {
    unit.abilityState.stunned--;
    unit.isMoving = false;
    return;
  }

  // ---------- Passive abilities (frame-based, not per-attack) ----------

  // Shaman: heal nearby allies 1% maxHp every 30 frames
  if (unit.name === 'Shaman' && frame % 30 === 0) {
    for (const ally of allies) {
      if (ally === unit || !ally.alive) continue;
      if (Math.abs(ally.x - unit.x) <= 75) {
        ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.01);
      }
    }
  }

  // Priest: every 300 frames, shield lowest HP ally (absorbs 40 dmg)
  if (unit.name === 'Priest' && frame % 300 === 0) {
    let lowest = null, lowRatio = 1;
    for (const ally of allies) {
      if (ally === unit || !ally.alive) continue;
      const ratio = ally.hp / ally.maxHp;
      if (ratio < lowRatio) { lowRatio = ratio; lowest = ally; }
    }
    if (lowest) {
      if (!lowest.abilityState) lowest.abilityState = {};
      lowest.abilityState.holyShield = (lowest.abilityState.holyShield || 0) + 40;
      vfxQueue.emitParticles(lowest.x, lowest.y, '#ffdd88', 5);
      vfxQueue.emitFloatingText(lowest.x, lowest.y - 10, 'SHIELD', '#ffdd44', 11);
    }
  }

  // Medic: every 300 frames, AOE heal pulse 15% HP to allies within 85 range
  if (unit.name === 'Medic' && frame % 300 === 0) {
    for (const ally of allies) {
      if (ally === unit || !ally.alive) continue;
      if (Math.abs(ally.x - unit.x) <= 85) {
        ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.15);
      }
    }
    vfxQueue.emitParticles(unit.x, unit.y, '#44ff44', 8);
    vfxQueue.emitFloatingText(unit.x, unit.y - 10, 'HEAL', '#44ff44', 11);
  }

  // Tank: armor aura +2 to allies within 40 (applied as a temporary buff each frame)
  if (unit.name === 'Tank') {
    for (const ally of allies) {
      if (ally === unit || !ally.alive) continue;
      if (Math.abs(ally.x - unit.x) <= 40) {
        if (!ally._tankArmorApplied) {
          ally.armor += 2;
          ally._tankArmorApplied = true;
        }
      }
    }
  }

  // Engineer: every 360 frames, buff nearest ally speed +20% for 3s (180 frames)
  if (unit.name === 'Engineer' && frame % 360 === 0) {
    let nearest = null, nearestDist = Infinity;
    for (const ally of allies) {
      if (ally === unit || !ally.alive) continue;
      const d = Math.abs(ally.x - unit.x);
      if (d < nearestDist) { nearestDist = d; nearest = ally; }
    }
    if (nearest && nearestDist < 120) {
      if (!nearest.abilityState) nearest.abilityState = {};
      nearest.abilityState.speedBoost = 1.2;
      nearest.abilityState.speedBoostTimer = 180;
      vfxQueue.emitParticles(nearest.x, nearest.y, '#ffff44', 5);
      vfxQueue.emitFloatingText(nearest.x, nearest.y - 10, 'BOOST', '#ffff44', 11);
    }
  }

  // Cyborg: self-repair below 50% HP (continuous)
  if (unit.name === 'Cyborg' && unit.hp < unit.maxHp * 0.5) {
    unit.hp = Math.min(unit.maxHp, unit.hp + unit.maxHp * 0.0005);
    if (frame % 30 === 0) vfxQueue.emitParticles(unit.x, unit.y, '#44ff88', 2);
  }

  // Nanite: repair allies 0.5% HP + reduce nearby enemy dmg by 10%, range 80
  if (unit.name === 'Nanite' && frame % 20 === 0) {
    for (const ally of allies) {
      if (ally === unit || !ally.alive) continue;
      if (Math.abs(ally.x - unit.x) <= 80) {
        ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.005);
      }
    }
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      if (Math.abs(enemy.x - unit.x) <= 80) {
        if (!enemy._naniteDmgReduced) {
          enemy._naniteDmgReduced = true;
          enemy._naniteOrigDmg = enemy.dmg;
          enemy.dmg = Math.floor(enemy.dmg * 0.9);
        }
      }
    }
    if (frame % 60 === 0) vfxQueue.emitParticles(unit.x, unit.y, '#8888ff', 3);
  }

  // Speed boost timer decay
  if (unit.abilityState && unit.abilityState.speedBoostTimer > 0) {
    unit.abilityState.speedBoostTimer--;
    if (unit.abilityState.speedBoostTimer === 0) {
      unit.abilityState.speedBoost = null;
    }
  }

  // ---------- Retreat behavior (enemy only) ----------
  if (unit.retreatTimer > 0) unit.retreatTimer--;
  if (unit.hp / unit.maxHp < 0.25 && unit.team === 'enemy' && !unit.isRetreating && unit.retreatTimer === 0) {
    unit.isRetreating = true;
    unit.retreatTimer = 120;
  }
  if (unit.isRetreating && unit.retreatTimer > 60) {
    unit.x -= unit.speed * unit.dir * 1.2;
    unit.isMoving = true;
    unit.animFrame += 0.2;
    if (unit.retreatTimer <= 60) unit.isRetreating = false;
    return;
  }
  if (unit.retreatTimer === 0) unit.isRetreating = false;

  // ---------- Find target ----------
  let nearest = null, nearestDist = Infinity;
  for (const u of enemies) {
    if (!u.alive) continue;
    const d = Math.abs(u.x - unit.x);
    if (d < nearestDist) { nearestDist = d; nearest = u; }
  }

  // Enemy AI: target lowest-HP unit in range
  let target = nearest;
  if (unit.team === 'enemy') {
    let bestHp = Infinity;
    for (const u of enemies) {
      if (!u.alive || Math.abs(u.x - unit.x) > unit.range) continue;
      if (u.hp < bestHp) { bestHp = u.hp; target = u; }
    }
  }

  const suppressionMult = (unit.abilityState && unit.abilityState.suppressionTimer > 0) ? 0.6 : 1.0;
  const speedBoostMult = (unit.abilityState && unit.abilityState.speedBoost) || 1.0;
  const speedMult = suppressionMult * speedBoostMult;

  // ---------- Combat / Movement ----------
  if (target) {
    const d = Math.abs(target.x - unit.x);
    if (d > unit.range) {
      // Move toward target
      unit.x += unit.speed * unit.dir * speedMult;
    } else if (unit.atkCooldown === 0) {
      // Attack target
      let dmgDealt = calculateDamage(unit, target);
      const counterHit = isCounter(unit.role, target.role);

      // Resolve per-attack abilities
      const abilityResult = resolveAbility(unit, target, enemies, vfxQueue);
      if (abilityResult) {
        if (abilityResult.type === 'crit' && abilityResult.mult) {
          dmgDealt = Math.floor(dmgDealt * abilityResult.mult);
        }
        if (abilityResult.type === 'quickDraw') {
          dmgDealt = Math.floor(dmgDealt * (abilityResult.mult || 1));
        }
        if (abilityResult.type === 'splash') {
          for (const u of enemies) {
            if (u === target || !u.alive) continue;
            if (Math.abs(u.x - target.x) <= abilityResult.radius) {
              const splashDmg = Math.floor(dmgDealt * 0.5);
              u.hp -= splashDmg;
              vfxQueue.emitHitmarker(u.x, u.y, splashDmg, false, false);
              if (u.hp <= 0) u.alive = false;
            }
          }
        }
        if (abilityResult.type === 'pierce') {
          // Pierce through additional enemies behind target
          let pierced = 0;
          for (const u of enemies) {
            if (u === target || !u.alive || pierced >= abilityResult.maxTargets) continue;
            const dx = Math.abs(u.x - target.x);
            if (dx < 50 && ((unit.dir === 1 && u.x > target.x) || (unit.dir === -1 && u.x < target.x))) {
              u.hp -= Math.floor(dmgDealt * 0.7);
              vfxQueue.emitParticles(u.x, u.y, '#88ff88', 3);
              vfxQueue.emitHitmarker(u.x, u.y, Math.floor(dmgDealt * 0.7), false, false);
              if (u.hp <= 0) u.alive = false;
              pierced++;
            }
          }
        }
        if (abilityResult.type === 'railgun') {
          for (const u of enemies) {
            if (!u.alive) continue;
            const dx = Math.abs(u.x - unit.x);
            if (dx < abilityResult.range && Math.abs(u.y - unit.y) < 30) {
              const railDmg = Math.floor(dmgDealt * 0.7);
              u.hp -= railDmg;
              vfxQueue.emitParticles(u.x, u.y, '#44ddff', 5);
              vfxQueue.emitHitmarker(u.x, u.y, railDmg, false, false);
              if (u.hp <= 0) u.alive = false;
            }
          }
        }
      }

      // Holy Shield absorbs damage
      if (target.abilityState && target.abilityState.holyShield && target.abilityState.holyShield > 0) {
        const absorbed = Math.min(target.abilityState.holyShield, dmgDealt);
        target.abilityState.holyShield -= absorbed;
        dmgDealt -= absorbed;
        if (absorbed > 0) {
          vfxQueue.emitFloatingText(target.x, target.y - 20, 'BLOCKED ' + absorbed, '#ffdd88', 10);
        }
      }

      target.hp -= dmgDealt;
      unit.atkCooldown = unit.atkSpeed;
      unit.attackAnim = 12;

      // VFX for hit
      const hitColor = unit.team === 'player' ? '#6699ff' : '#ff6644';
      vfxQueue.emitParticles(target.x, target.y, hitColor, 4);

      // Counter-specific VFX
      if (counterHit) {
        vfxQueue.emitParticles(target.x, target.y, '#ffaa00', 6, 5);
      }

      // Hitmarker
      const isCrit = abilityResult && abilityResult.type === 'crit';
      vfxQueue.emitHitmarker(target.x, target.y, dmgDealt, isCrit, counterHit);

      // Floating damage text
      vfxQueue.emitFloatingText(
        target.x + (Math.random() - 0.5) * 10,
        target.y - 10,
        String(dmgDealt),
        dmgDealt > 30 ? '#ff4444' : '#ffffff',
        dmgDealt > 30 ? 16 : 13
      );

      SoundFX.play('unitAttack');

      // Kill check
      if (target.hp <= 0) {
        target.alive = false;
        vfxQueue.emitFloatingText(target.x, target.y - 10, 'KILL!', '#ffdd44', 15);
      }
    }
  } else {
    // No enemy units — attack enemy base
    const d = Math.abs(enemyBase.x - unit.x);
    if (d > unit.range + 22) {
      unit.x += unit.speed * unit.dir * speedMult;
    } else if (unit.atkCooldown === 0) {
      const dmgDealt = Math.max(1, unit.dmg - 5);
      enemyBase.hp = Math.max(0, enemyBase.hp - dmgDealt);
      unit.atkCooldown = unit.atkSpeed;
      unit.attackAnim = 12;
      vfxQueue.emitParticles(enemyBase.x, 250, '#ff6644', 6);
      SoundFX.play('unitAttack');

      if (unit.team === 'enemy') {
        vfxQueue.emitShake(4, Math.min(8, dmgDealt * 0.4));
        vfxQueue.emitFloatingText(
          enemyBase.x, 240,
          '-' + dmgDealt,
          '#ff2222', 18
        );
        SoundFX.play('baseHit');
      }
    }
  }

  // Animation state
  unit.isMoving = Math.abs(unit.x - unit.prevX) > 0.01;
  if (unit.isMoving) unit.animFrame += 0.2;
}
