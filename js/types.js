// ============== TYPE DEFINITIONS ==============
// JSDoc interfaces — no runtime code, pure documentation.
// All modules reference these types for consistency.

/**
 * @typedef {'melee'|'ranged'|'support'} UnitRole
 */

/**
 * @typedef {Object} UnitConfig
 * @property {string} name
 * @property {number} cost
 * @property {number} hp
 * @property {number} dmg
 * @property {number} speed
 * @property {number} range
 * @property {number} atkSpeed
 * @property {number} armor
 * @property {UnitRole} role
 */

/**
 * @typedef {Object} AbilityState
 * @property {number} [stunned]
 * @property {boolean} [riposteReady]
 * @property {boolean} [quickDraw]
 * @property {number} [quickDrawTimer]
 * @property {number} [suppressionStacks]
 * @property {number} [suppressionTimer]
 * @property {number} [warCryBoost]
 * @property {number} [warCryTimer]
 * @property {number} [holyShield]
 */

/**
 * @typedef {Object} UnitState
 * @property {number} id              - Unique per-game unit ID
 * @property {string} name
 * @property {UnitRole} role
 * @property {'player'|'enemy'} team
 * @property {number} ageLevel
 * @property {number} x
 * @property {number} y
 * @property {number} hp
 * @property {number} maxHp
 * @property {number} dmg
 * @property {number} speed
 * @property {number} range
 * @property {number} atkSpeed
 * @property {number} armor
 * @property {number} atkCooldown
 * @property {boolean} alive
 * @property {1|-1} dir
 * @property {number} size
 * @property {boolean} ranged
 * @property {number} retreatTimer
 * @property {boolean} isRetreating
 * @property {number} abilityCounter
 * @property {number} abilityCooldown
 * @property {AbilityState} abilityState
 * @property {number} animFrame
 * @property {boolean} isMoving
 * @property {number} attackAnim
 * @property {number} prevX
 * @property {boolean} [isHero]
 * @property {Object} [heroDef]
 * @property {number} [heroActiveCooldown]
 * @property {number} [heroActiveTimer]
 */

/**
 * @typedef {Object} BaseState
 * @property {number} hp
 * @property {number} maxHp
 * @property {number} x
 */

/**
 * @typedef {Object} EnemyAIState
 * @property {number} gold
 * @property {number} age
 * @property {number} spawnTimer
 * @property {number} spawnInterval
 */

/**
 * @typedef {Object} WaveState
 * @property {number} number
 * @property {boolean} active
 * @property {number} timer
 * @property {number} cooldown
 * @property {number} unitsSpawned
 * @property {number} maxUnits
 * @property {number} unitsKilled
 */

/**
 * @typedef {Object} UpgradeState
 * @property {number} atk
 * @property {number} def
 * @property {number} spd
 * @property {number} hp
 */

/**
 * @typedef {Object} GameState
 * @property {number} age
 * @property {number} gold
 * @property {BaseState} base
 * @property {BaseState} enemyBase
 * @property {UnitState[]} units
 * @property {UnitState[]} enemyUnits
 * @property {UpgradeState} upgrades
 * @property {EnemyAIState} enemyState
 * @property {WaveState} wave
 * @property {number} frame
 * @property {boolean} running
 * @property {boolean} paused
 * @property {boolean} gameOver
 * @property {boolean} won
 * @property {string} difficulty
 * @property {Object} difficultyMod
 * @property {boolean} autoSpawn
 * @property {number} unitsSpawned
 * @property {number} playerMeleeCount
 * @property {number} playerRangedCount
 * @property {number} playerSupportCount
 * @property {boolean} enemyRushMode
 * @property {boolean} enemyRushTriggered
 * @property {string[]} sessionAchievements
 * @property {string[]} unlockedThisGame
 * @property {string[]} heroesSummonedThisGame
 * @property {number} waveHpLossStreak
 * @property {number} unitsKilledThisGame
 * @property {boolean} waveWithoutHpLoss
 * @property {UnitState|null} heroAlive
 * @property {boolean} heroSpawnedThisWave
 */

/**
 * @typedef {Object} Particle
 * @property {number} x
 * @property {number} y
 * @property {number} vx
 * @property {number} vy
 * @property {number} life
 * @property {number} maxLife
 * @property {string} color
 * @property {number} size
 */

/**
 * @typedef {Object} FloatingText
 * @property {number} x
 * @property {number} y
 * @property {string} text
 * @property {string} color
 * @property {number} life
 * @property {number} maxLife
 * @property {number} size
 */

/**
 * @typedef {Object} Hitmarker
 * @property {number} x
 * @property {number} y
 * @property {number} dmg
 * @property {boolean} isCrit
 * @property {boolean} isCounter
 * @property {number} life
 * @property {number} maxLife
 * @property {number} scale
 */

/**
 * @typedef {Object} ScreenFlash
 * @property {string} color
 * @property {number} life
 * @property {number} maxLife
 * @property {number} intensity
 */

/**
 * @typedef {Object} EraTheme
 * @property {string} skyTop
 * @property {string} skyMid
 * @property {string} skyLow
 * @property {string} skyBottom
 * @property {string} groundTop
 * @property {string} groundMid
 * @property {string} groundBottom
 * @property {string} grassLine
 * @property {string} grassBlade
 * @property {string} terrainFill
 * @property {string} hillFill
 * @property {number} starOpacity
 * @property {string} starTint
 * @property {string} moonTint
 * @property {string} particleTint
 * @property {string} accentPrimary
 * @property {string} accentSecondary
 * @property {string} uiGlow
 */

/**
 * @typedef {Object} AbilityResult
 * @property {string} type
 * @property {number} [mult]
 * @property {number} [radius]
 * @property {number} [range]
 * @property {number} [count]
 * @property {number} [maxTargets]
 * @property {number} [dmgMult]
 * @property {number} [slowMult]
 * @property {number} [absorb]
 * @property {string} [sound]
 */
