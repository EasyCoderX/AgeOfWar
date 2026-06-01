import re
path = r'C:\Users\Anthony\Users\Desktop\aow\index.html'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()

changes = 0

# Step 1: Add hero state tracking to createGame()
old1 = '    slowMoTimer: 0,\n  };'
new1 = '''    slowMoTimer: 0,
    heroAlive: null,
    heroSpawnedThisWave: false,
  };'''
if old1 in content:
    content = content.replace(old1, new1, 1)
    changes += 1
    print('Step 1 applied')
else:
    print('Step 1 FAILED')

# Step 2: Add HEROES constant after ACHIEVEMENTS
old2 = "  { id:'conqueror',     name:'Conqueror',           desc:'Win on all 4 difficulties',               cat:'Meta' }\n];\n\nfunction loadAchievements() {"
new2 = old2 + '''

const HEROES = [
  { name:'War Chief',   age:0, passive:'atkSpeedAura', passiveRadius:50, active:'warCry', activeCooldown:600, activeDuration:180 },
  { name:'Paladin',     age:1, passive:'healAura', passiveRadius:40, passiveValue:0.02, active:'holyShield', activeCooldown:900, activeValue:80 },
  { name:'Artillerist', age:2, passive:'splash', passiveRadius:30, passiveValue:0.3, active:'barrage', activeCooldown:600, activeValue:5 },
  { name:'Commander',   age:3, passive:'atkBuff', passiveRadius:50, active:'airstrike', activeCooldown:900, activeValue:150 },
  { name:'Overlord',    age:4, passive:'shieldAllies', passiveValue:20, active:'orbitalStrike', activeCooldown:1200, activeValue:80 }
];'''
if old2 in content:
    content = content.replace(old2, new2, 1)
    changes += 1
    print('Step 2 applied')
else:
    print('Step 2 FAILED')

# Step 3: Add spawnHero() after spawnUnit()
old3 = "  SoundFX.play('unitSpawn');\n}\n\n// ============== UI =============="
new3 = """  SoundFX.play('unitSpawn');
}

function spawnHero() {
  if (!game || game.gameOver || !gameStarted) return;
  if (game.heroAlive && game.heroAlive.alive) return;
  if (game.heroSpawnedThisWave) return;
  if (game.gold < 300) return;

  const heroDef = HEROES[game.age];
  if (!heroDef) return;
  const ageData = AGES[game.age];
  const meleeUnit = ageData.units[0];

  game.gold -= 300;
  const heroCfg = {
    name: heroDef.name, cost: 300,
    hp: Math.floor(meleeUnit.hp * 3),
    dmg: Math.floor(meleeUnit.dmg * 2.5),
    speed: meleeUnit.speed,
    range: 25,
    atkSpeed: meleeUnit.atkSpeed,
    armor: Math.floor((meleeUnit.armor || 0) * 2)
  };

  for (let i=0;i<game.upgrades.atk;i++) UPGRADES[0].effect(heroCfg);
  for (let i=0;i<game.upgrades.def;i++) UPGRADES[1].effect(heroCfg);
  for (let i=0;i<game.upgrades.spd;i++) UPGRADES[2].effect(heroCfg);
  for (let i=0;i<game.upgrades.hp;i++)  UPGRADES[3].effect(heroCfg);

  const size = 13 + game.age * 3;
  const spawnY = 410 - size * 0.89 + (Math.random() * 6 - 3);
  const u = new Unit(46, spawnY, heroCfg, 'player', game.age);
  u.isHero = true;
  u.heroDef = heroDef;
  u.heroActiveCooldown = 0;
  u.heroActiveTimer = 0;
  u.abilityState = {};
  game.heroAlive = u;
  game.heroSpawnedThisWave = true;
  game.units.push(u);
  SoundFX.play('unitSpawn');
}

// ============== UI =============="""
if old3 in content:
    content = content.replace(old3, new3, 1)
    changes += 1
    print('Step 3 applied')
else:
    print('Step 3 FAILED')

# Step 4: Add hero passive/active logic in update()
old4 = "  // Update units — player attacks enemy, enemy attacks player\n  for (const u of game.units)      u.update(game.enemyUnits, game.enemyBase);\n  for (const u of game.enemyUnits) u.update(game.units, game.base);"
new4 = """  // Update units — player attacks enemy, enemy attacks player
  for (const u of game.units)      u.update(game.enemyUnits, game.enemyBase);
  for (const u of game.enemyUnits) u.update(game.units, game.base);

  // Hero passive/active effects
  if (game.heroAlive && game.heroAlive.alive) {
    const h = game.heroAlive;
    if (h.heroActiveCooldown > 0) h.heroActiveCooldown--;
    if (h.heroActiveTimer > 0) h.heroActiveTimer--;

    const heroDef = h.heroDef;
    if (heroDef.passive === 'atkSpeedAura') {
      if (game.frame % 15 === 0) {
        for (const u of game.units) {
          if (u === h || !u.alive || Math.abs(u.x - h.x) > heroDef.passiveRadius) continue;
          if (u.atkCooldown > 0) u.atkCooldown = Math.max(0, u.atkCooldown - 1);
        }
      }
    } else if (heroDef.passive === 'healAura') {
      for (const u of game.units) {
        if (u === h || !u.alive || Math.abs(u.x - h.x) > heroDef.passiveRadius) continue;
        u.hp = Math.min(u.maxHp, u.hp + u.maxHp * 0.02 / 60);
      }
    } else if (heroDef.passive === 'atkBuff') {
      if (game.frame % 10 === 0) {
        for (const u of game.units) {
          if (u === h || !u.alive || Math.abs(u.x - h.x) > heroDef.passiveRadius) continue;
          if (u.atkCooldown > 0) u.atkCooldown = Math.max(0, u.atkCooldown - 1);
        }
      }
    }

    // Auto-activate ability
    if (h.heroActiveCooldown === 0 && h.heroActiveTimer === 0) {
      if (heroDef.active === 'warCry' && game.units.length > 1) {
        h.heroActiveTimer = heroDef.activeDuration || 180;
        h.heroActiveCooldown = heroDef.activeCooldown;
        for (const u of game.units) {
          if (u === h || !u.alive || Math.abs(u.x - h.x) > 80) continue;
          u.abilityState.warCryBoost = 1.2;
          u.abilityState.warCryTimer = heroDef.activeDuration || 180;
        }
      } else if (heroDef.active === 'holyShield' && game.units.length > 1) {
        let lowest = null, lowHp = 1;
        for (const u of game.units) {
          if (u === h || !u.alive) continue;
          const r = u.hp / u.maxHp;
          if (r < lowHp) { lowHp = r; lowest = u; }
        }
        if (lowest) {
          lowest.abilityState.holyShield = heroDef.activeValue || 80;
          h.heroActiveCooldown = heroDef.activeCooldown;
        }
      } else if (heroDef.active === 'barrage' && game.enemyUnits.length > 0) {
        h.heroActiveTimer = 20;
        h.heroActiveCooldown = heroDef.activeCooldown;
        for (let i = 0; i < (heroDef.activeValue || 5); i++) {
          const targets = game.enemyUnits.filter(u => u.alive);
          if (targets.length === 0) break;
          const t = targets[Math.floor(Math.random() * targets.length)];
          t.hp -= Math.floor(h.dmg * 0.5);
          spawnParticles(t.x, t.y, '#ff8800', 4);
          if (t.hp <= 0) t.alive = false;
        }
      } else if (heroDef.active === 'airstrike' && game.enemyUnits.length > 0) {
        h.heroActiveCooldown = heroDef.activeCooldown;
        const targetZone = game.enemyUnits.reduce((a, b) => a.x < b.x ? a : b, game.enemyUnits[0]);
        game.floatingTexts.push({ x: targetZone.x, y: 300, text: 'AIRSTRIKE', color: '#ff4444', life: 60, maxLife: 60, size: 18 });
        setTimeout(() => {
          if (!game || game.gameOver) return;
          for (const u of game.enemyUnits) {
            if (!u.alive || Math.abs(u.x - targetZone.x) > 80) continue;
            u.hp -= heroDef.activeValue;
            spawnParticles(u.x, u.y, '#ff4444', 6);
            if (u.hp <= 0) u.alive = false;
          }
        }, 1000);
      } else if (heroDef.active === 'orbitalStrike' && game.enemyUnits.length > 0) {
        h.heroActiveCooldown = heroDef.activeCooldown;
        for (const u of game.enemyUnits) {
          if (!u.alive) continue;
          u.hp -= heroDef.activeValue;
          spawnParticles(u.x, u.y, '#cc66ff', 8);
        }
        game.floatingTexts.push({ x: W/2, y: 200, text: 'ORBITAL STRIKE', color: '#cc66ff', life: 60, maxLife: 60, size: 22 });
      }
    }
  }

  // WarCry timer decay, holy shield tracking
  for (const u of game.units) {
    if (u.abilityState.warCryTimer && u.abilityState.warCryTimer > 0) {
      u.abilityState.warCryTimer--;
      if (u.abilityState.warCryTimer === 0) u.abilityState.warCryBoost = null;
    }
    if (u.abilityState.suppressionTimer !== undefined) {
      u.abilityState.suppressionTimer = Math.max(0, u.abilityState.suppressionTimer - 1);
      if (u.abilityState.suppressionTimer === 0) u.abilityState.suppressionStacks = 0;
    }
  }"""
if old4 in content:
    content = content.replace(old4, new4, 1)
    changes += 1
    print('Step 4 applied')
else:
    print('Step 4 FAILED')

# Step 5a: Reset heroSpawnedThisWave on wave start
old5a = "	      game.waveActive       = true;\n	      game.waveTimer        = 0;"
new5a = "	      game.waveActive       = true;\n	      game.heroSpawnedThisWave = false;\n	      game.waveTimer        = 0;"
if old5a in content:
    content = content.replace(old5a, new5a, 1)
    changes += 1
    print('Step 5a applied')
else:
    print('Step 5a FAILED')

# Step 5b: Hero died during wave check
old5b = "	      game.enemyRushTriggered = false;\n	      game.waveTimer  = 0;"
new5b = """	      game.enemyRushTriggered = false;
	      // If hero died during wave, allow next wave
	      if (game.heroAlive && !game.heroAlive.alive) {
	        game.heroAlive = null;
	      }
	      game.waveTimer  = 0;"""
if old5b in content:
    content = content.replace(old5b, new5b, 1)
    changes += 1
    print('Step 5b applied')
else:
    print('Step 5b FAILED')

# Step 6: Hero summon button in initUI()
old6 = "    panel.appendChild(btn);\n  });\n  setupUpgradePanel(); updateUI();"
new6 = """    panel.appendChild(btn);
  });
  // Hero summon button
  const heroBtn = document.createElement('button');
  heroBtn.id = 'heroBtn';
  heroBtn.className = 'hero-btn';
  heroBtn.innerHTML = '★ SUMMON HERO<span class="cost">★300</span><span class="key">[H]</span>';
  heroBtn.onclick = spawnHero;
  panel.appendChild(heroBtn);
  setupUpgradePanel(); updateUI();"""
if old6 in content:
    content = content.replace(old6, new6, 1)
    changes += 1
    print('Step 6 applied')
else:
    print('Step 6 FAILED')

# Step 7: CSS for hero button
old7 = "  #autoSpawnBtn.active { border-color: #4caf50; color: #4caf50; background: rgba(76,175,80,0.15); }"
new7 = """  #autoSpawnBtn.active { border-color: #4caf50; color: #4caf50; background: rgba(76,175,80,0.15); }
.hero-btn { padding: 6px 12px; border: 2px solid #f0c040; border-radius: 4px; background: rgba(240,192,64,0.12); color: #f0c040; font-size: 11px; cursor: pointer; text-align: center; min-width: 72px; transition: all 0.2s; }
.hero-btn:hover:not(:disabled) { background: rgba(240,192,64,0.25); transform: translateY(-1px); box-shadow: 0 3px 8px rgba(0,0,0,0.4); }
.hero-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }"""
if old7 in content and '.hero-btn' not in content:
    content = content.replace(old7, new7, 1)
    changes += 1
    print('Step 7 applied')
elif '.hero-btn' in content:
    print('Step 7 already applied')

# Step 8: Hero button state in updateUI()
old8 = "  document.querySelectorAll('.unit-btn').forEach(btn => {\n    const cfg = ageData.units[+btn.dataset.idx];\n    btn.disabled = !cfg || game.gold < cfg.cost;\n  });\n\n  const ageBtn = document.getElementById('ageBtn');"
new8 = """  document.querySelectorAll('.unit-btn').forEach(btn => {
    const cfg = ageData.units[+btn.dataset.idx];
    btn.disabled = !cfg || game.gold < cfg.cost;
  });
  const heroBtn = document.getElementById('heroBtn');
  if (heroBtn) {
    const canSummon = !game.heroSpawnedThisWave && game.gold >= 300 && (!game.heroAlive || !game.heroAlive.alive);
    heroBtn.disabled = !canSummon;
  }

  const ageBtn = document.getElementById('ageBtn');"""
if old8 in content:
    content = content.replace(old8, new8, 1)
    changes += 1
    print('Step 8 applied')
else:
    print('Step 8 FAILED')

# Step 9: Hero glow in Unit.draw()
old9 = "    ctx.restore();\n\n    // Sprite\n    const yy = y - bob;"
new9 = """    ctx.restore();

    // Hero glow
    if (this.isHero) {
      ctx.save();
      const g = ctx.createRadialGradient(x, y - s * 0.2, s * 0.1, x, y - s * 0.2, s * 1.2);
      g.addColorStop(0, 'rgba(240,192,64,0.08)');
      g.addColorStop(1, 'rgba(240,192,64,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y - s * 0.2, s * 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Sprite
    const yy = y - bob;"""
if old9 in content:
    content = content.replace(old9, new9, 1)
    changes += 1
    print('Step 9 applied')
else:
    print('Step 9 FAILED')

# Step 10: Keyboard handler for H
old10 = "  if (e.key==='s'||e.key==='S') document.getElementById('autoSpawnBtn').click();"
new10 = old10 + "\n  if (e.key==='h'||e.key==='H') document.getElementById('heroBtn')?.click();"
if old10 in content and 'heroBtn?.click' not in content:
    content = content.replace(old10, new10, 1)
    changes += 1
    print('Step 10 applied')
elif 'heroBtn?.click' in content:
    print('Step 10 already applied')

# Step 11: Controls hint
old11 = '<div id="controlsHint"><kbd>1</kbd><kbd>2</kbd> Spawn &nbsp;<kbd>A</kbd> Age Up &nbsp;<kbd>S</kbd> Auto</div>'
new11 = '<div id="controlsHint"><kbd>1</kbd><kbd>2</kbd> Spawn &nbsp;<kbd>H</kbd> Hero &nbsp;<kbd>A</kbd> Age Up &nbsp;<kbd>S</kbd> Auto</div>'
if old11 in content:
    content = content.replace(old11, new11, 1)
    changes += 1
    print('Step 11 applied')
else:
    print('Step 11 - already applied or not found')

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)

print(f'Total changes applied: {changes}')
