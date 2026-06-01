// ============== VFX QUEUE ==============
// Centralized visual effects queue. NO DOM, NO Canvas.
// All visual side-effects go through this queue; the renderer reads it.

export class VFXQueue {
  constructor() {
    /** @type {import('./types.js').Particle[]} */
    this.particles = [];
    /** @type {import('./types.js').FloatingText[]} */
    this.floatingTexts = [];
    /** @type {import('./types.js').Hitmarker[]} */
    this.hitmarkers = [];
    /** @type {import('./types.js').ScreenFlash[]} */
    this.screenFlashes = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.slowMoTimer = 0;
  }

  /**
   * Emit particle burst at position.
   * @param {number} x
   * @param {number} y
   * @param {string} color
   * @param {number} count
   * @param {number} [spread=3]
   */
  emitParticles(x, y, color, count, spread) {
    const s = spread ?? 3;
    for (let i = 0; i < count; i++) {
      const sp = s + Math.random() * 4;
      this.particles.push({
        x, y,
        vx: (Math.random() - 0.5) * sp,
        vy: (Math.random() - 0.5) * sp - 1.5,
        life: 18 + Math.random() * 20,
        maxLife: 38,
        color,
        size: 1.2 + Math.random() * 2.4
      });
    }
  }

  /**
   * Emit floating text (damage numbers, gold gains, kill text).
   * @param {number} x
   * @param {number} y
   * @param {string} text
   * @param {string} color
   * @param {number} [size=13]
   */
  emitFloatingText(x, y, text, color, size) {
    this.floatingTexts.push({
      x, y,
      text: String(text),
      color,
      life: 40,
      maxLife: 40,
      size: size ?? 13
    });
  }

  /**
   * Emit a hitmarker with pop-in scale animation.
   * @param {number} x
   * @param {number} y
   * @param {number} dmg
   * @param {boolean} isCrit
   * @param {boolean} isCounter
   */
  emitHitmarker(x, y, dmg, isCrit, isCounter) {
    this.hitmarkers.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y - 10,
      dmg,
      isCrit: !!isCrit,
      isCounter: !!isCounter,
      life: 36,
      maxLife: 36,
      scale: 1.8 // starts big, renderer will animate down
    });
  }

  /**
   * Trigger screen shake.
   * @param {number} duration - frames
   * @param {number} intensity - pixel offset
   */
  emitShake(duration, intensity) {
    this.shakeTimer = Math.max(this.shakeTimer, duration);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  /**
   * Trigger slow-motion effect.
   * @param {number} duration - frames
   */
  emitSlowMo(duration) {
    this.slowMoTimer = Math.max(this.slowMoTimer, duration);
  }

  /**
   * Emit a full-screen color flash.
   * @param {string} color
   * @param {number} duration - frames
   * @param {number} [intensity=0.5]
   */
  emitScreenFlash(color, duration, intensity) {
    this.screenFlashes.push({
      color,
      life: duration,
      maxLife: duration,
      intensity: intensity ?? 0.5
    });
  }

  /**
   * Emit ambient dust mote.
   * @param {number} x
   * @param {number} y
   */
  emitDust(x, y) {
    this.particles.push({
      x: x ?? Math.random() * 900,
      y: y ?? (50 + Math.random() * 340),
      vx: (Math.random() - 0.5) * 0.3,
      vy: -0.1 - Math.random() * 0.2,
      life: 180 + Math.random() * 120,
      maxLife: 300,
      color: 'rgba(200,200,180,0.15)',
      size: 1 + Math.random() * 2
    });
  }

  /**
   * Advance all effects by one frame. Called once per tick.
   */
  tick() {
    // Particles: physics + decay
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life--;
    }
    this.particles = this.particles.filter(p => p.life > 0);

    // Floating texts: drift up + decay
    for (const ft of this.floatingTexts) {
      ft.life--;
      ft.y -= 0.5;
    }
    this.floatingTexts = this.floatingTexts.filter(ft => ft.life > 0);

    // Hitmarkers: decay + scale down
    for (const hm of this.hitmarkers) {
      hm.life--;
      hm.scale = Math.max(1.0, hm.scale * 0.92);
    }
    this.hitmarkers = this.hitmarkers.filter(hm => hm.life > 0);

    // Screen flashes
    for (const sf of this.screenFlashes) {
      sf.life--;
    }
    this.screenFlashes = this.screenFlashes.filter(sf => sf.life > 0);

    // Timers
    if (this.shakeTimer > 0) {
      this.shakeTimer--;
      if (this.shakeTimer === 0) this.shakeIntensity = 0;
    }
    if (this.slowMoTimer > 0) {
      this.slowMoTimer--;
    }
  }

  /**
   * Reset all effects. Called on game restart.
   */
  clear() {
    this.particles = [];
    this.floatingTexts = [];
    this.hitmarkers = [];
    this.screenFlashes = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.slowMoTimer = 0;
  }
}
