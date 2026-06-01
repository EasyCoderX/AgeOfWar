// ============== GAME CONFIGURATION ==============
// Pure data — no imports, no DOM access, no dependencies.

/** @type {import('./types.js').EraTheme[]} */
export const ERA_THEMES = [
  { // Stone Age — warm earthy night
    skyTop:'#0a0806', skyMid:'#1a1008', skyLow:'#2a1c10', skyBottom:'#3a2a18',
    groundTop:'#2a2418', groundMid:'#201c12', groundBottom:'#181410',
    grassLine:'#3a3420', grassBlade:'#4a4428',
    terrainFill:'#1a1408', hillFill:'#201a10',
    starOpacity:0.7, starTint:'rgba(255,220,180,', moonTint:'#e8d8c0',
    particleTint:'#c8a060',
    accentPrimary:'#d4915a', accentSecondary:'#a06830', uiGlow:'rgba(212,145,90,0.3)'
  },
  { // Medieval — deep royal blue night
    skyTop:'#04061a', skyMid:'#0a1838', skyLow:'#122a4a', skyBottom:'#1a3458',
    groundTop:'#1e2e1e', groundMid:'#182418', groundBottom:'#121c12',
    grassLine:'#2a4a2a', grassBlade:'#346a34',
    terrainFill:'#0e1826', hillFill:'#142020',
    starOpacity:0.8, starTint:'rgba(200,210,255,', moonTint:'#d8dcee',
    particleTint:'#88aacc',
    accentPrimary:'#4a82c8', accentSecondary:'#c8a040', uiGlow:'rgba(74,130,200,0.3)'
  },
  { // Industrial — smoggy amber
    skyTop:'#0c0808', skyMid:'#1a1410', skyLow:'#2a2018', skyBottom:'#3a3020',
    groundTop:'#2a2620', groundMid:'#22201a', groundBottom:'#1a1814',
    grassLine:'#3a3428', grassBlade:'#4a4232',
    terrainFill:'#181410', hillFill:'#201c16',
    starOpacity:0.3, starTint:'rgba(255,200,140,', moonTint:'#c8b898',
    particleTint:'#c89848',
    accentPrimary:'#c87830', accentSecondary:'#886838', uiGlow:'rgba(200,120,48,0.3)'
  },
  { // Modern — urban dusk
    skyTop:'#060810', skyMid:'#101828', skyLow:'#1a2838', skyBottom:'#243040',
    groundTop:'#222a22', groundMid:'#1c241c', groundBottom:'#161e16',
    grassLine:'#2a3a2a', grassBlade:'#345a34',
    terrainFill:'#0e1420', hillFill:'#141c1c',
    starOpacity:0.4, starTint:'rgba(200,220,255,', moonTint:'#c8d0e0',
    particleTint:'#88aa88',
    accentPrimary:'#4a8848', accentSecondary:'#88aa44', uiGlow:'rgba(74,136,72,0.3)'
  },
  { // Future — deep space nebula
    skyTop:'#020208', skyMid:'#08061a', skyLow:'#100e28', skyBottom:'#181430',
    groundTop:'#181828', groundMid:'#141420', groundBottom:'#101018',
    grassLine:'#28283a', grassBlade:'#343450',
    terrainFill:'#0a0a18', hillFill:'#10101e',
    starOpacity:1.0, starTint:'rgba(180,200,255,', moonTint:'#aabbff',
    particleTint:'#8888ff',
    accentPrimary:'#44ddff', accentSecondary:'#cc66ff', uiGlow:'rgba(68,221,255,0.3)'
  }
];

export const AGES = [
  {
    name:'Stone', baseHp:100, goldPerSec:8,
    units:[
      { name:'Clubber',  cost:20,  hp:40,  dmg:12, speed:0.55, range:18,  atkSpeed:50, armor:1,  role:'melee'   },
      { name:'Slinger',  cost:35,  hp:22,  dmg:16, speed:0.5,  range:130, atkSpeed:65, armor:0,  role:'ranged'  },
      { name:'Shaman',   cost:30,  hp:28,  dmg:6,  speed:0.45, range:75,  atkSpeed:60, armor:0,  role:'support' }
    ]
  },
  {
    name:'Medieval', baseHp:160, goldPerSec:14,
    units:[
      { name:'Swordsman',cost:50,  hp:70,  dmg:20, speed:0.6,  range:20,  atkSpeed:45, armor:3,  role:'melee'   },
      { name:'Archer',   cost:70,  hp:38,  dmg:26, speed:0.55, range:150, atkSpeed:55, armor:1,  role:'ranged'  },
      { name:'Priest',   cost:65,  hp:50,  dmg:12, speed:0.5,  range:80,  atkSpeed:55, armor:2,  role:'support' }
    ]
  },
  {
    name:'Industrial', baseHp:240, goldPerSec:22,
    units:[
      { name:'Rifleman', cost:95,  hp:60,  dmg:34, speed:0.55, range:145, atkSpeed:42, armor:2,  role:'melee'   },
      { name:'Cannon',   cost:150, hp:90,  dmg:55, speed:0.3,  range:175, atkSpeed:75, armor:5,  role:'ranged'  },
      { name:'Medic',    cost:120, hp:55,  dmg:18, speed:0.5,  range:85,  atkSpeed:50, armor:2,  role:'support' }
    ]
  },
  {
    name:'Modern', baseHp:350, goldPerSec:34,
    units:[
      { name:'Soldier',  cost:150, hp:100, dmg:44, speed:0.6,  range:140, atkSpeed:38, armor:4,  role:'melee'   },
      { name:'Tank',     cost:260, hp:240, dmg:75, speed:0.28, range:165, atkSpeed:68, armor:10, role:'ranged'  },
      { name:'Engineer', cost:200, hp:85,  dmg:28, speed:0.5,  range:90,  atkSpeed:48, armor:3,  role:'support' }
    ]
  },
  {
    name:'Future', baseHp:550, goldPerSec:50,
    units:[
      { name:'Cyborg',   cost:230, hp:155, dmg:60, speed:0.65, range:145, atkSpeed:28, armor:6,  role:'melee'   },
      { name:'Mech',     cost:420, hp:380, dmg:110,speed:0.38, range:185, atkSpeed:58, armor:14, role:'ranged'  },
      { name:'Nanite',   cost:340, hp:140, dmg:40, speed:0.5,  range:95,  atkSpeed:40, armor:5,  role:'support' }
    ]
  }
];

// Rock-Paper-Scissors counter multipliers
// melee beats support, support beats ranged, ranged beats melee
export const COUNTER_TABLE = {
  melee:   { melee: 1.0, ranged: 0.75, support: 1.35 },
  ranged:  { melee: 1.35, ranged: 1.0, support: 0.75 },
  support: { melee: 0.75, ranged: 1.35, support: 1.0 },
};

export const UPGRADES = [
  { id:'atk', label:'Attack +15%', cost:60,  costMult:1.5, max:8, effect: u => u.dmg  = Math.ceil(u.dmg  * 1.15) },
  { id:'def', label:'Armor  +1',   cost:60,  costMult:1.5, max:8, effect: u => u.armor += 1 },
  { id:'spd', label:'Speed  +10%', cost:80,  costMult:1.6, max:6, effect: u => u.speed *= 1.1 },
  { id:'hp',  label:'HP     +20%', cost:80,  costMult:1.6, max:6, effect: u => u.hp = u.maxHp = Math.floor(u.hp * 1.2) }
];

export const DIFFICULTIES = {
  easy:   { enemyGoldMult:0.7,  enemyHpMult:0.85, waveSizeMult:0.8,  spawnIntervalOffset:20,  enemyHero:false, startGold:250, label:'Easy',   desc:'Relaxed pace, smaller waves' },
  normal: { enemyGoldMult:1.0,  enemyHpMult:1.0,  waveSizeMult:1.0,  spawnIntervalOffset:0,   enemyHero:false, startGold:200, label:'Normal', desc:'Standard challenge' },
  hard:   { enemyGoldMult:1.4,  enemyHpMult:1.15, waveSizeMult:1.2,  spawnIntervalOffset:-10, enemyHero:true,  startGold:150, label:'Hard',   desc:'Tougher enemies, enemy heroes' },
  insane: { enemyGoldMult:2.0,  enemyHpMult:1.3,  waveSizeMult:1.5,  spawnIntervalOffset:-20, enemyHero:true,  startGold:100, label:'Insane', desc:'Extreme enemy advantage' }
};

export const ACHIEVEMENTS = [
  { id:'first_blood',   name:'First Blood',       desc:'Kill first enemy unit',                          cat:'Combat' },
  { id:'wave_10',       name:'Wave Surfer',        desc:'Reach wave 10',                                 cat:'Progress' },
  { id:'future_age',    name:'Age of Empires',     desc:'Reach Future age',                              cat:'Progress' },
  { id:'speedrun',      name:'Speedrunner',        desc:'Win before wave 20',                            cat:'Challenge' },
  { id:'hero_all',      name:'Hero of the Age',    desc:'Summon all 5 hero types',                       cat:'Collection' },
  { id:'untouchable',   name:'Untouchable',        desc:'Clear 3 consecutive waves without losing base HP', cat:'Challenge' },
  { id:'army_of_one',   name:'Army of One',        desc:'Have 10+ units alive simultaneously',           cat:'Combat' },
  { id:'gold_hoard',    name:'Gold Hoarder',       desc:'Accumulate 2000+ gold at once',                 cat:'Economy' },
  { id:'max_upgrades',  name:'Maxed Out',          desc:'Purchase all upgrades to max',                  cat:'Economy' },
  { id:'glass_cannon',  name:'Glass Cannon',       desc:'Win using only ranged units',                   cat:'Challenge' },
  { id:'melee_master',  name:'Melee Master',       desc:'Win using only melee units',                    cat:'Challenge' },
  { id:'clutch',        name:'Clutch',             desc:'Win with base HP ≤ 10',                         cat:'Challenge' },
  { id:'hard_win',      name:'Domination',         desc:'Win on Hard difficulty',                        cat:'Difficulty' },
  { id:'insane_win',    name:'Impossible',         desc:'Win on Insane difficulty',                      cat:'Difficulty' },
  { id:'wave_50',       name:'Wave 50 Club',       desc:'Reach wave 50',                                cat:'Endurance' },
  { id:'iron_man',      name:'Iron Man',           desc:'Win without using auto-spawn',                 cat:'Challenge' },
  { id:'overkill',      name:'Overkill',           desc:'Kill 100+ units in one game',                  cat:'Combat' },
  { id:'veteran',       name:'Veteran',            desc:'Play 10 games total',                           cat:'Meta' },
  { id:'legend',        name:'Legend',             desc:'Win 5 games total',                             cat:'Meta' },
  { id:'conqueror',     name:'Conqueror',          desc:'Win on all 4 difficulties',                    cat:'Meta' },
  { id:'counter_king',  name:'Counter King',       desc:'Win using all 3 unit roles',                   cat:'Strategy' }
];

export const HEROES = [
  { name:'War Chief',   age:0, passive:'atkSpeedAura', passiveRadius:50, active:'warCry',       activeCooldown:600,  activeDuration:180 },
  { name:'Paladin',     age:1, passive:'healAura',     passiveRadius:40, passiveValue:0.02, active:'holyShield',  activeCooldown:900,  activeValue:80 },
  { name:'Artillerist', age:2, passive:'splash',       passiveRadius:30, passiveValue:0.3,  active:'barrage',     activeCooldown:600,  activeValue:5 },
  { name:'Commander',   age:3, passive:'atkBuff',      passiveRadius:50, active:'airstrike',    activeCooldown:900,  activeValue:150 },
  { name:'Overlord',    age:4, passive:'shieldAllies', passiveValue:20,  active:'orbitalStrike',activeCooldown:1200, activeValue:80 }
];

// Unit ability descriptions — used by UI tooltips
export const ABILITY_DESCS = {
  'Clubber':   'Every 5th attack stuns + 30% crit',
  'Slinger':   'Every 4th attack fires 3 stones',
  'Shaman':    'Heals nearby allies 1% HP/sec',
  'Swordsman': 'Riposte: block + counter (8s cd)',
  'Archer':    'Every 3rd arrow pierces 2 enemies',
  'Priest':    'Shields lowest HP ally (absorbs 40 dmg)',
  'Rifleman':  'First attack +50% after 12s idle',
  'Cannon':    'AoE splash on every shot',
  'Medic':     'AOE heal pulse every 5s (15% HP)',
  'Soldier':   'Hits slow target 40% for 2s',
  'Tank':      'Armor aura for nearby allies',
  'Engineer':  'Deploys repair drone, buffs ally speed',
  'Cyborg':    'Self-repair below 50% HP',
  'Mech':      'Every 6th shot is a piercing railgun',
  'Nanite':    'Nanite swarm: repairs + weakens nearby enemies'
};

export const W = 900, H = 500;
