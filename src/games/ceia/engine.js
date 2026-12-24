// Regras do jogo, sem tela nem controle: recebe o comando do jogador e o tempo que passou.
// Por não depender do navegador, dá pra simular partidas inteiras fora dele.
import { BALANCE, ENEMIES, BOSSES, EVOLVED, WAVES, UPGRADES, SHOP_SIZE } from './config.js'

const TAU = Math.PI * 2
const HUD_TOP = 90 // faixa do placar, onde ninguém anda

const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

export function createRun({ width, height, waveSeconds = BALANCE.waveSeconds, random = Math.random }) {
  const run = {
    width,
    height,
    waveSeconds,
    random,
    wave: 0,
    kills: 0,
    stars: 0,
    levels: {},
    reviveUsed: false,
    status: 'idle', // fighting | cleared | dead | victory
    events: [], // sons e efeitos pra tela consumir
    hero: {
      x: width / 2,
      y: height / 2,
      hp: BALANCE.hero.hp,
      maxHp: BALANCE.hero.hp,
      aimX: 1,
      aimY: 0,
      facing: 1,
      moving: false,
      firing: false,
      cooldown: 0,
      dashTime: 0,
      dashWait: 0,
      dashX: 1,
      dashY: 0,
      invulnerable: 0,
      hurt: 0,
    },
    enemies: [],
    bullets: [],
    hazards: [], // projéteis inimigos
    drops: [],
    effects: [],
    sleigh: null,
    // só pra tela: tremida, sequência de abates e tempo total
    shake: 0,
    combo: 0,
    comboTime: 0,
    bestCombo: 0,
    elapsed: 0,
  }
  return run
}

export function level(run, id) {
  return run.levels[id] || 0
}

export function resize(run, width, height) {
  run.width = width
  run.height = height
  for (const item of [run.hero, ...run.enemies, ...run.drops]) keepInside(run, item, 20)
}

function keepInside(run, item, radius) {
  item.x = clamp(item.x, radius, run.width - radius)
  item.y = clamp(item.y, HUD_TOP + radius, run.height - radius)
}

export function startWave(run) {
  run.wave += 1
  const plan = WAVES[run.wave - 1]
  run.status = 'fighting'
  run.time = 0
  run.spawned = 0
  run.total = BALANCE.minions.first + BALANCE.minions.step * (run.wave - 1)
  run.spawnTimer = 0.6
  run.bossesPending = plan.bosses.slice()
  run.enemies = []
  run.bullets = []
  run.hazards = []
  run.drops = []
  run.effects = []
  run.sleigh = null
  run.sleighTimer = 6
  run.snowUsed = false
  run.freeze = 0
  run.shake = 0
  run.combo = 0
  run.waveKills = 0
  run.bossTime = null
  run.hero.x = run.width / 2
  run.hero.y = run.height / 2
  run.hero.dashTime = 0
  run.hero.dashWait = 0
  run.hero.invulnerable = 1
}

// ponto de entrada logo fora da tela, numa borda sorteada
function edgePoint(run, margin) {
  const side = Math.floor(run.random() * 4)
  const rx = run.random() * run.width
  const ry = HUD_TOP + run.random() * (run.height - HUD_TOP)
  if (side === 0) return { x: rx, y: HUD_TOP - margin }
  if (side === 1) return { x: rx, y: run.height + margin }
  if (side === 2) return { x: -margin, y: ry }
  return { x: run.width + margin, y: ry }
}

function scaled(run, base, factor) {
  return base * factor ** (run.wave - 1)
}

function makeEnemy(run, spec, point) {
  const hp = scaled(run, spec.hp, BALANCE.hpScale)
  return {
    spec,
    x: point.x,
    y: point.y,
    hp,
    maxHp: hp,
    speed: scaled(run, spec.speed, BALANCE.speedScale),
    damage: scaled(run, spec.damage, BALANCE.damageScale),
    radius: spec.radius,
    size: spec.size,
    stars: spec.stars,
    boss: false,
    facing: 1,
    state: 'walk', // walk | prepare | attack
    stateTime: 0,
    attackTimer: 2,
    slow: 0,
    slowPower: 0,
    hurt: 0,
    age: run.random() * 10,
    vx: 0,
    vy: 0,
    dead: false,
  }
}

function spawnMinions(run, dt) {
  if (run.spawned >= run.total) return
  run.spawnTimer -= dt
  if (run.spawnTimer > 0) return

  const kinds = WAVES[run.wave - 1].kinds
  const kind = kinds[Math.floor(run.random() * kinds.length)]
  const group = Math.min(run.total - run.spawned, kind === 'duende' ? 3 : 2)
  const origin = edgePoint(run, 30)
  for (let i = 0; i < group; i++) {
    const point = { x: origin.x + (run.random() - 0.5) * 70, y: origin.y + (run.random() - 0.5) * 70 }
    run.enemies.push(makeEnemy(run, ENEMIES[kind], point))
  }
  run.spawned += group
  run.events.push(`spawn_${kind}`)
  // distribui o que falta pelo tempo que resta, sempre terminando dentro da onda
  const remaining = run.total - run.spawned
  const timeLeft = Math.max(1, run.waveSeconds - 1 - run.time)
  run.spawnTimer = remaining ? Math.min(3, (timeLeft * group) / (remaining + group)) : 0
}

function spawnBosses(run) {
  if (!run.bossesPending.length || run.time < run.waveSeconds / 2) return
  run.bossesPending.forEach(({ id, evolved }, i) => {
    const spec = BOSSES[id]
    const x = run.bossesPending.length > 1 ? (i === 0 ? -60 : run.width + 60) : run.random() < 0.5 ? -80 : run.width + 80
    const boss = makeEnemy(run, spec, { x, y: run.height / 2 })
    boss.boss = true
    boss.id = id
    boss.evolved = false
    boss.stateTime = 0
    boss.attackTimer = 2.5 + i
    if (evolved) evolve(boss)
    run.enemies.push(boss)
  })
  run.bossesPending = []
  run.bossTime = run.time
  run.events.push('boss')
}

function evolve(boss) {
  boss.evolved = true
  boss.size *= EVOLVED.size
  boss.radius *= EVOLVED.size
  boss.hp *= EVOLVED.hp
  boss.maxHp *= EVOLVED.hp
  boss.speed *= EVOLVED.speed
  boss.stars = EVOLVED.stars
}

// ---- herói -------------------------------------------------------------------

function updateHero(run, input, dt) {
  const hero = run.hero
  hero.cooldown = Math.max(0, hero.cooldown - dt)
  hero.dashWait = Math.max(0, hero.dashWait - dt)
  hero.invulnerable = Math.max(0, hero.invulnerable - dt)
  hero.hurt = Math.max(0, hero.hurt - dt)

  const moveLength = Math.hypot(input.moveX, input.moveY)
  hero.moving = moveLength > 0

  if (Math.hypot(input.aimX, input.aimY) > 0) {
    const length = Math.hypot(input.aimX, input.aimY)
    hero.aimX = input.aimX / length
    hero.aimY = input.aimY / length
  }
  if (Math.abs(hero.aimX) > 0.2) hero.facing = Math.sign(hero.aimX)

  if (input.dash && hero.dashWait <= 0 && hero.dashTime <= 0) {
    const dx = hero.moving ? input.moveX / moveLength : hero.aimX
    const dy = hero.moving ? input.moveY / moveLength : hero.aimY
    hero.dashX = dx
    hero.dashY = dy
    hero.dashTime = BALANCE.dash.time
    hero.dashWait = dashCooldown(run)
    hero.invulnerable = Math.max(hero.invulnerable, BALANCE.dash.time + 0.1)
    run.events.push('dash')
  }

  if (hero.dashTime > 0) {
    hero.dashTime -= dt
    hero.x += hero.dashX * BALANCE.dash.speed * dt
    hero.y += hero.dashY * BALANCE.dash.speed * dt
    addEffect(run, 'rastro', hero.x - hero.dashX * 40, hero.y - hero.dashY * 40, 90, 0.2, {
      angle: Math.atan2(hero.dashY, hero.dashX),
    })
  } else {
    // analógico: metade do curso = metade da velocidade
    const limit = Math.max(1, moveLength)
    hero.x += (input.moveX / limit) * BALANCE.hero.speed * dt
    hero.y += (input.moveY / limit) * BALANCE.hero.speed * dt
  }
  keepInside(run, hero, BALANCE.hero.radius)

  hero.firing = Boolean(input.fire)
  if (input.fire && hero.cooldown <= 0) shoot(run)
}

export function dashCooldown(run) {
  return [BALANCE.dash.cooldown, 0.9, 0.7, 0.5][level(run, 'dash')]
}

// segundos entre um tiro e outro
export function shotInterval(run) {
  return 1 / (BALANCE.hero.shotsPerSecond * UPGRADES.rapido.rate[level(run, 'rapido')])
}

function shoot(run) {
  const hero = run.hero
  hero.cooldown = shotInterval(run)
  const count = 1 + level(run, 'duplo')
  const angle = Math.atan2(hero.aimY, hero.aimX)
  for (let i = 0; i < count; i++) {
    const a = angle + (i - (count - 1) / 2) * 0.13
    run.bullets.push({
      x: hero.x + Math.cos(a) * 34,
      y: hero.y + Math.sin(a) * 34,
      vx: Math.cos(a) * BALANCE.bullet.speed,
      vy: Math.sin(a) * BALANCE.bullet.speed,
      angle: a,
      life: BALANCE.bullet.life,
      pierce: level(run, 'perfurante'),
      hit: new Set(),
    })
  }
  run.events.push('shot')
}

function hurtHero(run, damage) {
  const hero = run.hero
  if (hero.invulnerable > 0 || run.status !== 'fighting') return false
  hero.hp -= damage
  hero.invulnerable = BALANCE.invulnerableAfterHit
  hero.hurt = 0.35
  run.shake = Math.max(run.shake, 0.3)
  addEffect(run, 'numero', hero.x, hero.y - 50, 5, 0.8, { text: `-${Math.round(damage)}`, ink: 'red' })
  run.events.push('hurt')
  if (hero.hp > 0) return true

  if (level(run, 'meia') && !run.reviveUsed) {
    run.reviveUsed = true
    hero.hp = hero.maxHp / 2
    hero.invulnerable = 2.5
    addEffect(run, 'reviver', hero.x, hero.y - 60, 120, 1.6)
    run.events.push('revive')
  } else {
    hero.hp = 0
    run.status = 'dead'
    run.events.push('dead')
  }
  return true
}

// ---- inimigos ----------------------------------------------------------------

// `quiet`: dano contínuo (aura), sem número na tela
function damageEnemy(run, enemy, damage, quiet = false) {
  if (enemy.dead) return
  enemy.hp -= damage
  if (!quiet) {
    const x = enemy.x + (run.random() - 0.5) * enemy.radius
    addEffect(run, 'numero', x, enemy.y - enemy.size * 0.4, 3, 0.55, { text: String(Math.max(1, Math.round(damage))), ink: 'white' })
  }
  enemy.hurt = 0.12
  if (enemy.hp > 0) {
    if (!quiet) run.events.push('hit')
    // o chefão final evolui na metade da vida
    if (enemy.boss && enemy.spec.final && !enemy.evolved && enemy.hp <= enemy.maxHp / 2) {
      enemy.evolved = true
      enemy.size *= 1.15
      enemy.radius *= 1.15
      enemy.speed *= EVOLVED.speed
      enemy.state = 'walk'
      enemy.attackTimer = 1.2
      run.shake = 0.6
      run.events.push('evolve')
    }
    return
  }

  enemy.dead = true
  run.kills += 1
  run.waveKills += 1
  run.combo += 1
  run.comboTime = 2
  run.bestCombo = Math.max(run.bestCombo, run.combo)
  if (enemy.boss) run.shake = 0.6
  addEffect(run, 'pedacos', enemy.x, enemy.y, enemy.boss ? 170 : 70, enemy.boss ? 0.9 : 0.5, { seed: run.random() * 100, count: enemy.boss ? 26 : 9 })
  run.events.push(enemy.boss ? 'bossDown' : 'kill')
  addEffect(run, 'sumico', enemy.x, enemy.y, enemy.size * 0.9, 0.4)
  addEffect(run, 'corpo', enemy.x, enemy.y, enemy.size, 0.6, { sprite: enemy.spec.sprite, facing: enemy.facing })
  // cada estrelinha do chefe é um item no chão; a soma é sempre a da tabela
  for (let i = 0; i < enemy.stars; i++) {
    const spread = enemy.boss ? 90 : 0
    const drop = { x: enemy.x + (run.random() - 0.5) * spread, y: enemy.y + (run.random() - 0.5) * spread }
    keepInside(run, drop, 14)
    run.drops.push(drop)
  }
  if (enemy.spec.shards) {
    run.events.push('shatter')
    for (let i = 0; i < enemy.spec.shards; i++) {
      const a = (i / enemy.spec.shards) * TAU + run.random()
      addHazard(run, 'caco_enfeite', enemy, a, 210, enemy.damage * 0.6, 1.1, 34)
    }
  }
}

function addHazard(run, sprite, from, angle, speed, damage, life, size) {
  run.hazards.push({
    sprite,
    x: from.x,
    y: from.y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    angle,
    damage,
    life,
    size,
    radius: size * 0.3,
    // dá tempo de ler o ataque antes de ele poder acertar
    delay: 0.08,
  })
}

function updateEnemies(run, dt) {
  const hero = run.hero
  // se a onda se arrasta, os sobreviventes aceleram pra ela não travar
  const rush = run.time > run.waveSeconds + 25 ? 1.6 : 1

  for (const enemy of run.enemies) {
    if (enemy.dead) continue
    enemy.age += dt
    enemy.hurt = Math.max(0, enemy.hurt - dt)
    enemy.slow = Math.max(0, enemy.slow - dt)
    if (run.freeze > 0) continue

    const slowFactor = enemy.slow > 0 ? 1 - enemy.slowPower * (enemy.boss ? 0.5 : 1) : 1
    const dx = hero.x - enemy.x
    const dy = hero.y - enemy.y
    const d = Math.hypot(dx, dy) || 1
    if (enemy.state === 'walk' && Math.abs(dx) > 8) enemy.facing = Math.sign(dx)

    if (enemy.boss) updateBoss(run, enemy, dt, dx / d, dy / d, d, slowFactor * rush)
    else {
      let speed = enemy.speed * slowFactor * rush
      if (enemy.spec.hop) speed *= 0.4 + 1.2 * Math.abs(Math.sin(enemy.age * 5))
      const wobble = Math.sin(enemy.age * 3) * 0.35
      enemy.x += (dx / d - (dy / d) * wobble) * speed * dt
      enemy.y += (dy / d + (dx / d) * wobble) * speed * dt
    }

    if (dist(enemy, hero) < enemy.radius + BALANCE.hero.radius) {
      if (hurtHero(run, enemy.damage) && enemy.spec.shards) damageEnemy(run, enemy, enemy.hp, true) // a bola explode ao encostar
    }
  }
  separate(run)
}

// capangas não ficam empilhados num ponto só
function separate(run) {
  const list = run.enemies
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]
      const b = list[j]
      if (a.boss || b.boss || a.dead || b.dead) continue
      const dx = b.x - a.x
      const dy = b.y - a.y
      const min = (a.radius + b.radius) * 0.8
      const d2 = dx * dx + dy * dy
      if (d2 >= min * min) continue
      const d = Math.sqrt(d2) || 1
      const push = (min - d) / 2
      a.x -= (dx / d) * push
      a.y -= (dy / d) * push
      b.x += (dx / d) * push
      b.y += (dy / d) * push
    }
  }
}

function updateBoss(run, boss, dt, ux, uy, d, factor) {
  const { attack, keepAway } = boss.spec
  boss.stateTime += dt
  const inside = boss.x > 0 && boss.x < run.width && boss.y > HUD_TOP && boss.y < run.height

  if (boss.state === 'walk') {
    let direction = 1
    if (keepAway) direction = d < keepAway - 60 ? -0.7 : d > keepAway + 60 ? 1 : 0
    boss.x += ux * boss.speed * factor * direction * dt
    boss.y += uy * boss.speed * factor * direction * dt
    if (direction <= 0) keepInside(run, boss, boss.radius)
    boss.attackTimer -= dt
    if (boss.attackTimer <= 0 && inside) {
      boss.state = 'prepare'
      boss.stateTime = 0
    }
    return
  }

  if (boss.state === 'prepare') {
    if (boss.stateTime < (boss.evolved ? 0.6 : 0.8)) return
    boss.state = 'attack'
    boss.stateTime = 0
    boss.vx = ux
    boss.vy = uy
    boss.facing = ux >= 0 ? 1 : -1
    fireBossAttack(run, boss, ux, uy)
    return
  }

  // atacando
  let duration = 0.5
  if (attack === 'roll' || attack === 'charge') {
    duration = attack === 'roll' ? 1.3 : 0.8
    const speed = (attack === 'roll' ? 380 : 520) * factor * (boss.evolved ? 1.1 : 1)
    boss.x += boss.vx * speed * dt
    boss.y += boss.vy * speed * dt
    // o rolo bate na parede e volta; a investida para nela
    if (boss.x < boss.radius || boss.x > run.width - boss.radius) boss.vx *= -1
    if (boss.y < HUD_TOP + boss.radius || boss.y > run.height - boss.radius) boss.vy *= -1
    const hitWall = boss.x < boss.radius || boss.x > run.width - boss.radius || boss.y < HUD_TOP + boss.radius || boss.y > run.height - boss.radius
    keepInside(run, boss, boss.radius)
    if (attack === 'charge' && hitWall) duration = 0
  }
  if (boss.stateTime >= duration) {
    boss.state = 'walk'
    boss.stateTime = 0
    boss.attackTimer = boss.spec.every * (boss.evolved ? 0.7 : 1)
  }
}

function fireBossAttack(run, boss, ux, uy) {
  const aim = Math.atan2(uy, ux)
  const damage = boss.damage * 0.7
  const fan = (sprite, count, gap, speed, size) => {
    for (let i = 0; i < count; i++) {
      addHazard(run, sprite, boss, aim + (i - (count - 1) / 2) * gap, speed, damage, 3.5, size)
    }
  }
  if (boss.spec.attack === 'roll') {
    addHazard(run, 'bola_neve', boss, aim, 300, damage, 2.5, 46)
  } else if (boss.spec.attack === 'stars') {
    fan('estrela_anjo', boss.evolved ? 5 : 3, 0.28, 260, 44)
  } else if (boss.spec.attack === 'coal') {
    fan('carvao', 5, 0.24, 240, 40)
  } else if (boss.spec.attack === 'rasga') {
    fan('fita_chicote', boss.evolved ? 5 : 3, 0.3, 300, 64)
    if (boss.evolved) {
      for (let i = 0; i < 10; i++) addHazard(run, 'caco_enfeite', boss, (i / 10) * TAU, 170, damage * 0.7, 3.5, 34)
    }
    const calls = boss.evolved ? 4 : 2
    const living = run.enemies.filter((e) => !e.dead).length
    for (let i = 0; i < calls && living + i < 24; i++) {
      const point = { x: boss.x + (run.random() - 0.5) * 160, y: boss.y + (run.random() - 0.5) * 160 }
      const minion = makeEnemy(run, ENEMIES.rasguinho, point)
      minion.stars = 0 // invocados não rendem estrelinha
      run.enemies.push(minion)
    }
  }
  run.events.push('bossAttack')
}

// ---- projéteis, itens e poderes ----------------------------------------------

function updateBullets(run, dt) {
  const damage = BALANCE.hero.damage * UPGRADES.dano.damage[level(run, 'dano')]
  const glace = level(run, 'glace')
  const bengala = level(run, 'bengala')

  for (const bullet of run.bullets) {
    bullet.life -= dt
    bullet.x += bullet.vx * dt
    bullet.y += bullet.vy * dt
    for (const enemy of run.enemies) {
      if (enemy.dead || bullet.life <= 0 || bullet.hit.has(enemy)) continue
      // quem ainda está fora da tela não pode ser acertado
      if (enemy.x < 0 || enemy.x > run.width || enemy.y < 0 || enemy.y > run.height) continue
      if (dist(bullet, enemy) > enemy.radius + BALANCE.bullet.radius) continue

      bullet.hit.add(enemy)
      if (glace) {
        enemy.slow = 2
        enemy.slowPower = [0, 0.3, 0.45, 0.6][glace]
      }
      addEffect(run, 'impacto', bullet.x, bullet.y, 34, 0.18)
      damageEnemy(run, enemy, damage)
      if (bengala) explode(run, bullet, enemy, bengala, damage)
      if (bullet.pierce > 0) bullet.pierce -= 1
      else bullet.life = 0
    }
  }
  run.bullets = run.bullets.filter(
    (b) => b.life > 0 && b.x > -40 && b.x < run.width + 40 && b.y > -40 && b.y < run.height + 40
  )
}

function explode(run, point, direct, power, damage) {
  const radius = [0, 60, 80, 100][power]
  const share = [0, 0.4, 0.55, 0.7][power]
  addEffect(run, 'explosao', point.x, point.y, radius * 2, 0.3)
  run.events.push('boom')
  for (const other of run.enemies) {
    if (other === direct || other.dead) continue
    if (dist(point, other) <= radius + other.radius) damageEnemy(run, other, damage * share)
  }
}

function updateHazards(run, dt) {
  if (run.freeze > 0) return
  for (const hazard of run.hazards) {
    hazard.life -= dt
    hazard.delay -= dt
    hazard.x += hazard.vx * dt
    hazard.y += hazard.vy * dt
    if (hazard.life > 0 && hazard.delay <= 0 && dist(hazard, run.hero) < hazard.radius + BALANCE.hero.radius) {
      if (hurtHero(run, hazard.damage)) hazard.life = 0
    }
  }
  run.hazards = run.hazards.filter((h) => h.life > 0)
}

function starValue(run) {
  return level(run, 'estrela') ? 2 : 1
}

function updateDrops(run, dt) {
  const hero = run.hero
  run.drops = run.drops.filter((drop) => {
    const d = dist(drop, hero)
    if (d < 36) {
      run.stars += starValue(run)
      run.events.push('star')
      return false
    }
    if (d < 130) {
      const step = Math.min(d, 520 * dt)
      drop.x += ((hero.x - drop.x) / d) * step
      drop.y += ((hero.y - drop.y) / d) * step
    }
    return true
  })
}

function updatePowers(run, dt) {
  const hero = run.hero
  const aura = level(run, 'aura')
  if (aura) {
    const reach = auraRadius(run)
    const dps = [0, 14, 28, 46][aura]
    for (const enemy of run.enemies) {
      if (!enemy.dead && dist(hero, enemy) < reach + enemy.radius) damageEnemy(run, enemy, dps * dt, true)
    }
  }

  if (level(run, 'neve') && !run.snowUsed && run.time > 8 && run.enemies.length >= 4) {
    run.snowUsed = true
    run.freeze = 3
    run.events.push('freeze')
  }

  if (level(run, 'treno')) {
    if (!run.sleigh) {
      run.sleighTimer -= dt
      if (run.sleighTimer <= 0) {
        run.sleigh = { x: -200, y: clamp(hero.y, HUD_TOP + 70, run.height - 70), hit: new Set() }
        run.events.push('sleigh')
      }
    } else {
      const sleigh = run.sleigh
      sleigh.x += 900 * dt
      for (const enemy of run.enemies) {
        if (enemy.dead || sleigh.hit.has(enemy) || enemy.x < 0 || enemy.x > run.width) continue
        if (Math.abs(enemy.x - sleigh.x) < 110 && Math.abs(enemy.y - sleigh.y) < 70 + enemy.radius) {
          sleigh.hit.add(enemy)
          damageEnemy(run, enemy, scaled(run, 60, BALANCE.hpScale))
        }
      }
      if (sleigh.x > run.width + 200) {
        run.sleigh = null
        run.sleighTimer = 12
      }
    }
  }
}

export function auraRadius(run) {
  return 70 + level(run, 'aura') * 10
}

function addEffect(run, type, x, y, size, time, extra = {}) {
  if (run.effects.length > 160) run.effects.shift()
  run.effects.push({ type, x, y, size, time: 0, duration: time, ...extra })
}

export function update(run, input, dt) {
  if (run.status !== 'fighting') return
  run.time += dt
  run.elapsed += dt
  run.shake = Math.max(0, run.shake - dt)
  run.comboTime -= dt
  if (run.comboTime <= 0) run.combo = 0
  run.freeze = Math.max(0, run.freeze - dt)

  updateHero(run, input, dt)
  spawnMinions(run, dt)
  spawnBosses(run)
  updateEnemies(run, dt)
  updateBullets(run, dt)
  updateHazards(run, dt)
  updatePowers(run, dt)
  updateDrops(run, dt)

  run.enemies = run.enemies.filter((e) => !e.dead)
  for (const effect of run.effects) effect.time += dt
  run.effects = run.effects.filter((e) => e.time < e.duration)

  // a onda só fecha depois que tudo nasceu e o último caiu
  if (run.status === 'fighting' && run.spawned >= run.total && !run.bossesPending.length && !run.enemies.length) {
    finishWave(run)
  }
}

function finishWave(run) {
  run.stars += run.drops.length * starValue(run) // o que ficou no chão não se perde
  run.drops = []
  run.hazards = []
  run.bullets = []
  run.sleigh = null
  if (run.wave >= BALANCE.totalWaves) {
    run.status = 'victory'
    run.events.push('victory')
    return
  }
  run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + run.hero.maxHp * BALANCE.healBetweenWaves)
  run.status = 'cleared'
  run.events.push('cleared')
}

// ---- loja --------------------------------------------------------------------

export function priceOf(run, id) {
  const upgrade = UPGRADES[id]
  if (upgrade.rare) return BALANCE.prices.rare
  return BALANCE.prices.common[Math.min(level(run, id), upgrade.max - 1)]
}

// sorteia as cartas da loja; `run.wave` é a onda que acabou, a próxima é a seguinte
export function shopOffers(run) {
  const open = Object.keys(UPGRADES).filter((id) => level(run, id) < UPGRADES[id].max)
  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(run.random() * (i + 1))
      ;[list[i], list[j]] = [list[j], list[i]]
    }
    return list
  }
  const commons = shuffle(open.filter((id) => !UPGRADES[id].rare))
  const rares = run.wave + 1 >= BALANCE.rareFromWave ? shuffle(open.filter((id) => UPGRADES[id].rare)) : []
  const offers = commons.slice(0, rares.length ? SHOP_SIZE - 1 : SHOP_SIZE)
  return offers.concat(rares.slice(0, SHOP_SIZE - offers.length))
}

export function buy(run, id) {
  const upgrade = UPGRADES[id]
  if (!upgrade || level(run, id) >= upgrade.max) return false
  const price = priceOf(run, id)
  if (run.stars < price) return false
  run.stars -= price
  run.levels[id] = level(run, id) + 1
  if (id === 'vida') {
    run.hero.maxHp += 25
    run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 25)
  }
  return true
}

export function result(run) {
  const won = run.status === 'victory'
  return { wave: run.wave, kills: run.kills, won, score: run.kills + run.wave * 50 + (won ? 200 : 0) }
}
