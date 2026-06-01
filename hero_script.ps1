$path = "C:\Users\Anthony\Users\Desktop\aow\index.html"
$content = Get-Content $path -Raw

# Step 1
$content = $content.Replace("	    slowMoTimer: 0,", "	    slowMoTimer: 0,`n	    heroAlive: null,`n	    heroSpawnedThisWave: false,")

# Step 2
$content = $content.Replace("  { id:'conqueror',     name:'Conqueror',           desc:'Win on all 4 difficulties',               cat:'Meta' }
];

function loadAchievements() {", "  { id:'conqueror',     name:'Conqueror',           desc:'Win on all 4 difficulties',               cat:'Meta' }
];

const HEROES = [
  { name:'War Chief',   age:0, passive:'atkSpeedAura', passiveRadius:50, active:'warCry', activeCooldown:600, activeDuration:180 },
  { name:'Paladin',     age:1, passive:'healAura', passiveRadius:40, passiveValue:0.02, active:'holyShield', activeCooldown:900, activeValue:80 },
  { name:'Artillerist', age:2, passive:'splash', passiveRadius:30, passiveValue:0.3, active:'barrage', activeCooldown:600, activeValue:5 },
  { name:'Commander',   age:3, passive:'atkBuff', passiveRadius:50, active:'airstrike', activeCooldown:900, activeValue:150 },
  { name:'Overlord',    age:4, passive:'shieldAllies', passiveValue:20, active:'orbitalStrike', activeCooldown:1200, activeValue:80 }
];

function loadAchievements() {")

# Step 3 - add spawnHero after spawnUnit
$content = $content.Replace("  SoundFX.play('unitSpawn');
}

// ============== UI ==============", "  SoundFX.play('unitSpawn');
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

// ============== UI ==============")

# Step 4 - Hero passive/active logic
$content = $content.Replace("  // Update units — player attacks enemy, enemy attacks player
  for (const u of game.units)      u.update(game.enemyUnits, game.enemyBase);
  for (const u of game.enemyUnits) u.update(game.units, game.base);", "  // Update units — player attacks enemy, enemy attacks player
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
  }")

# Step 5a - reset hero on wave start
$content = $content.Replace("	      game.waveActive       = true;
	      game.waveTimer        = 0;", "	      game.waveActive       = true;
	      game.heroSpawnedThisWave = false;
	      game.waveTimer        = 0;")

# Step 5b - hero died during wave
$content = $content.Replace("	      game.enemyRushTriggered = false;
	      game.waveTimer  = 0;", "	      game.enemyRushTriggered = false;
	      // If hero died during wave, allow next wave
	      if (game.heroAlive && !game.heroAlive.alive) {
	        game.heroAlive = null;
	      }
	      game.waveTimer  = 0;")

# Step 6 - hero summon button
$content = $content.Replace("    panel.appendChild(btn);
  });
  setupUpgradePanel(); updateUI();", "    panel.appendChild(btn);
  });
  // Hero summon button
  const heroBtn = document.createElement('button');
  heroBtn.id = 'heroBtn';
  heroBtn.className = 'hero-btn';
  heroBtn.innerHTML = '★ SUMMON HERO<span class=""cost"">★300</span><span class=""key"">[H]</span>';
  heroBtn.onclick = spawnHero;
  panel.appendChild(heroBtn);
  setupUpgradePanel(); updateUI();")

# Step 7 - CSS
$content = $content.Replace("  #autoSpawnBtn.active { border-color: #4caf50; color: #4caf50; background: rgba(76,175,80,0.15); }", "  #autoSpawnBtn.active { border-color: #4caf50; color: #4caf50; background: rgba(76,175,80,0.15); }
.hero-btn { padding: 6px 12px; border: 2px solid #f0c040; border-radius: 4px; background: rgba(240,192,64,0.12); color: #f0c040; font-size: 11px; cursor: pointer; text-align: center; min-width: 72px; transition: all 0.2s; }
.hero-btn:hover:not(:disabled) { background: rgba(240,192,64,0.25); transform: translateY(-1px); box-shadow: 0 3px 8px rgba(0,0,0,0.4); }
.hero-btn:disabled { opacity: 0.35; cursor: not-allowed; transform: none; }")

# Step 8 - hero button state
$content = $content.Replace("  document.querySelectorAll('.unit-btn').forEach(btn => {
    const cfg = ageData.units[+btn.dataset.idx];
    btn.disabled = !cfg || game.gold < cfg.cost;
  });

  const ageBtn = document.getElementById('ageBtn');", "  document.querySelectorAll('.unit-btn').forEach(btn => {
    const cfg = ageData.units[+btn.dataset.idx];
    btn.disabled = !cfg || game.gold < cfg.cost;
  });
  const heroBtn = document.getElementById('heroBtn');
  if (heroBtn) {
    const canSummon = !game.heroSpawnedThisWave && game.gold >= 300 && (!game.heroAlive || !game.heroAlive.alive);
    heroBtn.disabled = !canSummon;
  }

  const ageBtn = document.getElementById('ageBtn');")

# Step 9 - hero glow
$content = $content.Replace("    ctx.restore();

    // Sprite
    const yy = y - bob;", "    ctx.restore();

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
    const yy = y - bob;")

# Step 10 - keyboard handler
$content = $content.Replace("  if (e.key==='s'||e.key==='S') document.getElementById('autoSpawnBtn').click();", "  if (e.key==='s'||e.key==='S') document.getElementById('autoSpawnBtn').click();
  if (e.key==='h'||e.key==='H') document.getElementById('heroBtn')?.click();")

# Step 11 - controls hint
$content = $content.Replace("<div id=""controlsHint""><kbd>1</kbd><kbd>2</kbd> Spawn &nbsp;<kbd>A</kbd> Age Up &nbsp;<kbd>S</kbd> Auto</div>", "<div id=""controlsHint""><kbd>1</kbd><kbd>2</kbd> Spawn &nbsp;<kbd>H</kbd> Hero &nbsp;<kbd>A</kbd> Age Up &nbsp;<kbd>S</kbd> Auto</div>")

Set-Content $path $content -Encoding utf8
Write-Host "All 11 steps applied successfully!"
