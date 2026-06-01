// ============== COMBAT — RPS COUNTERS & DAMAGE ==============
// Pure logic — no DOM, no Canvas.

import { COUNTER_TABLE } from './config.js';

/**
 * Calculate damage from attacker to defender including armor and RPS counter.
 * @param {import('./types.js').UnitState} attacker
 * @param {import('./types.js').UnitState} defender
 * @returns {number}
 */
export function calculateDamage(attacker, defender) {
  const baseDmg = Math.max(1, attacker.dmg - (defender.armor || 0));
  const counterMult = (COUNTER_TABLE[attacker.role] && COUNTER_TABLE[attacker.role][defender.role]) || 1.0;
  // WarCry boost
  const warCryMult = (attacker.abilityState && attacker.abilityState.warCryBoost) || 1.0;
  return Math.floor(baseDmg * counterMult * warCryMult);
}

/**
 * Check if attacker's role counters defender's role.
 * @param {import('./types.js').UnitRole} attackerRole
 * @param {import('./types.js').UnitRole} defenderRole
 * @returns {boolean}
 */
export function isCounter(attackerRole, defenderRole) {
  const mult = (COUNTER_TABLE[attackerRole] && COUNTER_TABLE[attackerRole][defenderRole]) || 1.0;
  return mult > 1.0;
}

/**
 * Resolve unit-specific abilities. Called each time a unit attacks.
 * @param {import('./types.js').UnitState} unit
 * @param {import('./types.js').UnitState|null} target
 * @param {import('./types.js').UnitState[]} enemies
 * @param {import('./vfx.js').VFXQueue} vfxQueue
 * @returns {import('./types.js').AbilityResult|null}
 */
export function resolveAbility(unit, target, enemies, vfxQueue) {
  if (unit.abilityCooldown > 0) { unit.abilityCooldown--; return null; }
  const name = unit.name;
  let result = null;

  switch (name) {
    // ---- Stone Age ----
    case 'Clubber':
      unit.abilityCounter++;
      if (unit.abilityCounter % 5 === 0 && target) {
        if (!target.abilityState) target.abilityState = {};
        target.abilityState.stunned = 90;
        unit.abilityCooldown = 10;
        vfxQueue.emitParticles(target.x, target.y, '#ffaa00', 6);
        if (Math.random() < 0.3) {
          result = { type: 'crit', mult: 2 };
          vfxQueue.emitParticles(target.x, target.y, '#ffdd00', 8);
        }
      }
      break;

    case 'Slinger':
      unit.abilityCounter++;
      if (unit.abilityCounter % 4 === 0) {
        result = { type: 'volley', count: 3 };
        unit.abilityCooldown = 5;
        if (target) {
          for (let i = 0; i < 3; i++) {
            vfxQueue.emitParticles(target.x + (Math.random() - 0.5) * 30, target.y, '#cccc88', 3);
          }
        }
      }
      break;

    case 'Shaman':
      // Passive heal: 1% maxHp to allies within 75 range, every 30 frames
      // This is called from updateUnit on a frame-based check, not per-attack
      // We handle it here for consistency — caller checks frame % 30
      if (unit._shamanHealReady) {
        // Heal nearby allies — caller passes enemies as allies of this unit's team
        // Actually, the shaman heal is handled in updateUnit since it needs allies array
        result = { type: 'shamanHeal', range: 75 };
        unit._shamanHealReady = false;
      }
      break;

    // ---- Medieval ----
    case 'Swordsman':
      unit.abilityCooldown = Math.max(0, unit.abilityCooldown);
      if (!unit.abilityState.riposteReady && unit.abilityCooldown === 0) {
        unit.abilityState.riposteReady = true;
      }
      if (unit.abilityState.riposteReady) {
        result = { type: 'riposte' };
        unit.abilityState.riposteReady = false;
        unit.abilityCooldown = 480; // 8 seconds at 60fps
        vfxQueue.emitParticles(unit.x, unit.y, '#4488ff', 5);
      }
      break;

    case 'Archer':
      unit.abilityCounter++;
      if (unit.abilityCounter % 3 === 0) {
        result = { type: 'pierce', maxTargets: 2 };
        unit.abilityCooldown = 5;
        if (target) vfxQueue.emitParticles(target.x, target.y, '#88ff88', 4);
      }
      break;

    case 'Priest':
      // Every 300 frames, shield lowest HP ally (absorbs 40 dmg)
      // Frame check done in updateUnit; ability triggered via flag
      if (unit._priestShieldReady) {
        result = { type: 'priestShield', absorb: 40 };
        unit._priestShieldReady = false;
        unit.abilityCooldown = 10;
      }
      break;

    // ---- Industrial ----
    case 'Rifleman':
      if (unit.abilityState.quickDraw === undefined) unit.abilityState.quickDraw = true;
      if (unit.abilityState.quickDrawTimer === undefined) unit.abilityState.quickDrawTimer = 0;
      if (unit.abilityState.quickDraw) {
        result = { type: 'quickDraw', mult: 1.5 };
        unit.abilityState.quickDraw = false;
        unit.abilityState.quickDrawTimer = 0;
        if (target) vfxQueue.emitParticles(target.x, target.y, '#ff8800', 4);
      }
      // Idle timer logic — reset in updateUnit when not moving and not attacking
      if (!unit.isMoving && unit.atkCooldown <= 0) {
        unit.abilityState.quickDrawTimer++;
        if (unit.abilityState.quickDrawTimer >= 720) {
          unit.abilityState.quickDraw = true;
          unit.abilityState.quickDrawTimer = 0;
        }
      } else {
        unit.abilityState.quickDrawTimer = 0;
      }
      break;

    case 'Cannon':
      result = { type: 'splash', radius: 30, dmgMult: 0.5 };
      unit.abilityCooldown = 2;
      break;

    case 'Medic':
      // Every 300 frames, AOE heal pulse 15% HP to allies within 85 range
      if (unit._medicHealReady) {
        result = { type: 'medicHeal', range: 85 };
        unit._medicHealReady = false;
        unit.abilityCooldown = 10;
        vfxQueue.emitParticles(unit.x, unit.y, '#44ff44', 8);
      }
      break;

    // ---- Modern ----
    case 'Soldier':
      if (target && (target.abilityState.suppressionStacks || 0) < 1) {
        if (!target.abilityState) target.abilityState = {};
        target.abilityState.suppressionStacks = (target.abilityState.suppressionStacks || 0) + 1;
        target.abilityState.suppressionTimer = 120; // 2 seconds
        result = { type: 'suppression', slowMult: 0.6 };
        unit.abilityCooldown = 5;
        vfxQueue.emitParticles(target.x, target.y, '#aaaaaa', 3);
      }
      break;

    case 'Tank':
      // Armor aura +2 to allies within 40 — handled in updateUnit
      result = { type: 'armorAura', radius: 40, absorb: 2 };
      break;

    case 'Engineer':
      // Every 360 frames, buff nearest ally speed +20% for 3s
      if (unit._engineerBuffReady) {
        result = { type: 'engineerBuff' };
        unit._engineerBuffReady = false;
        unit.abilityCooldown = 10;
        vfxQueue.emitParticles(unit.x, unit.y, '#ffff44', 5);
      }
      break;

    // ---- Future ----
    case 'Cyborg':
      if (unit.hp < unit.maxHp * 0.5) {
        unit.hp = Math.min(unit.maxHp, unit.hp + unit.maxHp * 0.0005);
        result = { type: 'selfRepair' };
        // Subtle green particle every so often
        if (unit.abilityCounter++ % 30 === 0) {
          vfxQueue.emitParticles(unit.x, unit.y, '#44ff88', 2);
        }
      }
      break;

    case 'Mech':
      unit.abilityCounter++;
      if (unit.abilityCounter % 6 === 0) {
        result = { type: 'railgun', range: 400 };
        unit.abilityCooldown = 10;
        vfxQueue.emitParticles(unit.x, unit.y, '#44ddff', 6);
      }
      break;

    case 'Nanite':
      // Passive nanite swarm — repair allies 0.5% HP + reduce nearby enemy dmg by 10%, range 80
      // Handled in updateUnit; this just signals the type
      if (unit._naniteReady) {
        result = { type: 'naniteSwarm', range: 80 };
        unit._naniteReady = false;
        if (unit.abilityCounter++ % 60 === 0) {
          vfxQueue.emitParticles(unit.x, unit.y, '#8888ff', 3);
        }
      }
      break;
  }

  return result;
}
