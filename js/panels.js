import { AGES, UPGRADES, ABILITY_DESCS, HEROES } from './config.js';

export function initUnitPanel(game, spawnCallback, heroCallback) {
  const panel = document.getElementById('unitPanel');
  panel.innerHTML = '';
  AGES[game.age].units.forEach((u, i) => {
    const btn = document.createElement('button');
    btn.className = 'unit-btn ' + u.role;
    btn.dataset.idx = i;
    const abilDesc = ABILITY_DESCS[u.name] || 'None';
    btn.title = u.name + ' (' + AGES[game.age].name + ' ' + u.role.toUpperCase() + ')\nHP:' + u.hp + ' ATK:' + u.dmg + ' ARM:' + (u.armor||0) + ' SPD:' + u.speed.toFixed(2) + ' RNG:' + u.range + '\nAbility: ' + abilDesc;
    btn.innerHTML = '<span class="btn-name">' + u.name + '</span><span class="cost">⭐' + u.cost + '</span><span class="key">[' + (i+1) + ']</span>';
    btn.onclick = () => spawnCallback(i);
    panel.appendChild(btn);
  });
  // Hero button
  const heroBtn = document.createElement('button');
  heroBtn.id = 'heroBtn';
  heroBtn.className = 'hero-btn';
  heroBtn.innerHTML = '★ HERO<span class="cost">⭐300</span><span class="key">[H]</span>';
  heroBtn.onclick = heroCallback;
  panel.appendChild(heroBtn);
}

export function initUpgradePanel(game, upgradeCallback) {
  const panel = document.getElementById('upgradePanel');
  if (!panel) return;
  // Build upgrade grid inside existing panel
  let grid = document.getElementById('upgradeGrid');
  if (!grid) { grid = document.createElement('div'); grid.id = 'upgradeGrid'; panel.appendChild(grid); }
  grid.innerHTML = '';
  UPGRADES.forEach((up, i) => {
    const btn = document.createElement('button');
    btn.className = 'upgrade-btn';
    btn.dataset.upg = up.id;
    btn.onclick = () => upgradeCallback(i);
    grid.appendChild(btn);
  });
}

export function updatePanels(game) {
  const ageData = AGES[game.age];
  // Unit buttons
  document.querySelectorAll('.unit-btn').forEach(btn => {
    const cfg = ageData.units[+btn.dataset.idx];
    btn.disabled = !cfg || game.gold < cfg.cost;
  });
  // Hero button
  const heroBtn = document.getElementById('heroBtn');
  if (heroBtn) {
    const canSummon = !game.heroSpawnedThisWave && game.gold >= 300 && (!game.heroAlive || !game.heroAlive.alive);
    heroBtn.disabled = !canSummon;
  }
  // Age button
  const ageBtn = document.getElementById('ageBtn');
  if (ageBtn) {
    const ageCost = 300 + game.age * 100;
    if (game.age >= AGES.length - 1) {
      ageBtn.disabled = true;
      document.getElementById('ageCost').textContent = 'MAX AGE';
    } else {
      document.getElementById('ageCost').textContent = '⭐ ' + ageCost;
      ageBtn.disabled = game.gold < ageCost;
    }
  }
  // Upgrade buttons
  document.querySelectorAll('.upgrade-btn').forEach((btn, i) => {
    const up = UPGRADES[i];
    const level = game.upgrades[up.id];
    const cost = Math.floor(up.cost * Math.pow(up.costMult, level));
    btn.textContent = up.label + ' [' + level + '/' + up.max + '] ⭐' + cost;
    btn.disabled = level >= up.max || game.gold < cost;
  });
  // Auto-spawn
  const autoBtn = document.getElementById('autoSpawnBtn');
  if (autoBtn) {
    autoBtn.textContent = game.autoSpawn ? 'AUTO: ON' : 'AUTO: OFF';
    autoBtn.classList.toggle('active', game.autoSpawn);
  }
}
