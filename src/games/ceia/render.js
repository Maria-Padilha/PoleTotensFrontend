// Desenho do jogo no canvas. Só lê o estado da partida, nunca o altera.
import { BOSSES, BALANCE, ENEMIES, WAVES, UPGRADES } from './config.js'
import { auraRadius, level, dashCooldown, shotInterval } from './engine.js'
import { drawScenery, drawSnow, drawGlow, themeFor } from './scenery.js'
import { write } from './pixelFont.js'

const frame = (count, time, fps = 10) => Math.floor(time * fps) % count

function image(ctx, img, x, y, w, h = w, { flip = false, angle = 0, alpha = 1 } = {}) {
  if (!img) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  if (angle) ctx.rotate(angle)
  if (flip) ctx.scale(-1, 1)
  ctx.drawImage(img, -w / 2, -h / 2, w, h)
  ctx.restore()
}

function shadow(ctx, x, y, width) {
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  ctx.beginPath()
  ctx.ellipse(x, y, width, width * 0.34, 0, 0, Math.PI * 2)
  ctx.fill()
}

function enemyFrame(enemy) {
  const name = enemy.spec.sprite
  if (enemy.boss) {
    if (enemy.state === 'prepare') return `${name}_preparar`
    if (enemy.state === 'attack') return `${name}_atacar`
  }
  return `${name}_andar_${frame(2, enemy.age, 6) + 1}`
}

function drawEnemy(ctx, assets, run, enemy, time) {
  const { images, white } = assets
  const size = enemy.size
  const flip = enemy.facing < 0
  const key = enemyFrame(enemy)
  // o Anjo não toca o chão: balança no ar
  const float = enemy.spec.sprite === 'anjo' ? Math.sin(enemy.age * 3) * 8 - 10 : 0
  shadow(ctx, enemy.x, enemy.y + size * 0.4, size * 0.26)

  const aura = enemy.evolved ? images[`${BOSSES[enemy.id].aura}_${frame(4, time, 8) + 1}`] : null
  const auraSize = size * 1.5
  const feet = enemy.y + size * 0.42
  if (aura) ctx.drawImage(aura, enemy.x - auraSize / 2, feet - auraSize * 0.66, auraSize, auraSize)

  const hurt = enemy.hurt > 0
  const sprite = hurt && !enemy.boss ? images[`${enemy.spec.sprite}_dano`] : images[key]
  image(ctx, sprite || images[key], enemy.x, enemy.y + float, size, size, { flip })
  if (hurt && enemy.boss) image(ctx, white[key], enemy.x, enemy.y + float, size, size, { flip, alpha: 0.6 })

  // metade da frente da aura, por cima dos pés
  if (aura) {
    const cut = aura.height * 0.66
    ctx.drawImage(aura, 0, cut, aura.width, aura.height - cut, enemy.x - auraSize / 2, feet, auraSize, auraSize * 0.34)
  }

  if (enemy.slow > 0 || run.freeze > 0) {
    image(ctx, images.gelo_inimigo, enemy.x, enemy.y, size * 0.8, size * 0.8, { alpha: run.freeze > 0 ? 0.75 : 0.35 })
  }
}

function drawHero(ctx, assets, run, time) {
  const { images } = assets
  const hero = run.hero
  const size = BALANCE.hero.size
  shadow(ctx, hero.x, hero.y + size * 0.42, size * 0.25)
  if (level(run, 'aura') && run.status === 'fighting') {
    const d = auraRadius(run) * 2.2
    image(ctx, images[`aura_canela_${frame(4, time) + 1}`], hero.x, hero.y, d, d, { alpha: 0.85 })
  }

  let key = 'heroi_parado'
  if (run.status === 'dead') key = 'heroi_derrota'
  else if (run.status === 'victory') key = 'heroi_vitoria'
  else if (hero.hurt > 0) key = 'heroi_dano'
  else if (hero.dashTime > 0) key = 'heroi_dash'
  else if (hero.moving) key = `heroi_andar_${frame(2, time, 8) + 1}`
  else if (hero.firing) key = 'heroi_atirar'

  const blink = hero.invulnerable > 0 && run.status === 'fighting' && frame(2, time, 14) === 0
  image(ctx, images[key], hero.x, hero.y, size, size, { flip: hero.facing < 0, alpha: blink ? 0.55 : 1 })

  if (run.status !== 'fighting') return
  const angle = Math.atan2(hero.aimY, hero.aimX)
  // clarão na boca do lançador logo depois do disparo
  if (hero.cooldown > shotInterval(run) - 0.07) {
    const x = hero.x + hero.aimX * 50
    const y = hero.y + hero.aimY * 50
    drawGlow(ctx, '#ffd27a', x, y, 44, 0.7)
    image(ctx, images.impacto_1, x, y, 30)
  }
  // mira: pontinhos na direção do tiro e a seta na ponta
  ctx.save()
  ctx.translate(hero.x, hero.y)
  ctx.rotate(angle)
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  for (let d = 74; d < 130; d += 18) ctx.fillRect(d, -2, 6, 4)
  ctx.fillStyle = '#2a0d12'
  ctx.beginPath()
  ctx.moveTo(154, 0)
  ctx.lineTo(131, -13)
  ctx.lineTo(131, 13)
  ctx.fill()
  ctx.fillStyle = '#ffe17a'
  ctx.beginPath()
  ctx.moveTo(149, 0)
  ctx.lineTo(134, -8)
  ctx.lineTo(134, 8)
  ctx.fill()
  ctx.restore()
}

function drawBullets(ctx, assets, run, time) {
  const { images } = assets
  const glace = level(run, 'glace')
  const bengala = level(run, 'bengala')
  const piercing = level(run, 'perfurante')
  for (const bullet of run.bullets) {
    drawGlow(ctx, glace ? '#5bbcff' : '#ffd27a', bullet.x, bullet.y, 26, 0.6)
    if (bengala) {
      image(ctx, images[`tiro_bengala_${frame(4, time, 14) + 1}`], bullet.x, bullet.y, 30, 30)
    } else if (piercing) {
      image(ctx, images.tiro_perfurante, bullet.x, bullet.y, 40, 17, { angle: bullet.angle })
    } else if (glace) {
      image(ctx, images.tiro_glace, bullet.x, bullet.y, 30, 24, { angle: bullet.angle })
    } else {
      image(ctx, images.tiro_confeito, bullet.x, bullet.y, 40, 40, { angle: bullet.angle })
    }
  }
}

function drawHazards(ctx, assets, run, time) {
  const { images } = assets
  for (const hazard of run.hazards) {
    const ratio = hazard.sprite === 'bola_neve' ? 0.8 : hazard.sprite === 'fita_chicote' ? 0.4 : 1
    const spin = hazard.sprite === 'estrela_anjo' || hazard.sprite === 'carvao' || hazard.sprite === 'caco_enfeite'
    drawGlow(ctx, '#ff6a3c', hazard.x, hazard.y, hazard.size * 0.9, 0.5)
    // halo claro: separa o ataque inimigo do cenário e dos próprios tiros
    ctx.fillStyle = 'rgba(255,240,160,0.28)'
    ctx.beginPath()
    ctx.arc(hazard.x, hazard.y, hazard.radius + 6, 0, Math.PI * 2)
    ctx.fill()
    image(ctx, images[hazard.sprite], hazard.x, hazard.y, hazard.size, hazard.size * ratio, {
      angle: spin ? time * 7 : hazard.angle,
    })
  }
}

const CANDY = ['#ff5a6a', '#ffd84d', '#7be08a', '#8fe3ff', '#ffffff']

function drawEffect(ctx, assets, effect) {
  const { images } = assets
  const progress = Math.min(0.999, effect.time / effect.duration)
  const sequence = (name, count) => images[`${name}_${Math.floor(progress * count) + 1}`]
  if (effect.type === 'impacto') image(ctx, sequence('impacto', 3), effect.x, effect.y, effect.size)
  else if (effect.type === 'sumico') image(ctx, sequence('sumico', 4), effect.x, effect.y, effect.size)
  else if (effect.type === 'explosao') {
    drawGlow(ctx, '#ff9d3c', effect.x, effect.y, effect.size * 0.8, 0.6 * (1 - progress))
    image(ctx, sequence('explosao_bengala', 4), effect.x, effect.y, effect.size)
  } else if (effect.type === 'reviver') image(ctx, sequence('reviver', 3), effect.x, effect.y, effect.size, effect.size * 2)
  else if (effect.type === 'rastro') {
    image(ctx, images.rastro_dash, effect.x, effect.y, effect.size, effect.size * 0.4, { angle: effect.angle, alpha: 1 - progress })
  } else if (effect.type === 'corpo') {
    image(ctx, images[`${effect.sprite}_derrota`] || images[`${effect.sprite}_parado`], effect.x, effect.y, effect.size, effect.size, {
      flip: effect.facing < 0,
      alpha: 1 - progress,
    })
  } else if (effect.type === 'pedacos') {
    // confeitos voando do inimigo derrotado
    for (let i = 0; i < effect.count; i++) {
      const a = effect.seed + i * 2.4
      const reach = effect.size * (0.5 + ((i * 37) % 10) / 12) * (1 - (1 - progress) ** 2)
      ctx.fillStyle = CANDY[i % CANDY.length]
      const s = 8 * (1 - progress) + 2
      ctx.fillRect(effect.x + Math.cos(a) * reach - s / 2, effect.y + Math.sin(a) * reach * 0.8 + progress * progress * 34 - s / 2, s, s)
    }
  } else if (effect.type === 'numero') {
    write(ctx, effect.text, effect.x, effect.y - 38 * (1 - (1 - progress) ** 2), effect.size, {
      align: 'center',
      ink: effect.ink,
      alpha: progress > 0.6 ? (1 - progress) / 0.4 : 1,
    })
  }
}

// aviso no chão antes do golpe do chefe
function drawTelegraph(ctx, run, boss, time) {
  if (boss.state !== 'prepare') return
  const pulse = 0.25 + 0.2 * Math.abs(Math.sin(time * 14))
  ctx.save()
  ctx.translate(boss.x, boss.y + boss.size * 0.2)
  ctx.fillStyle = `rgba(255,60,50,${pulse})`
  if (boss.spec.attack === 'roll' || boss.spec.attack === 'charge') {
    ctx.rotate(Math.atan2(run.hero.y - boss.y, run.hero.x - boss.x))
    ctx.fillRect(0, -boss.radius * 0.8, 440, boss.radius * 1.6)
    ctx.fillStyle = `rgba(255,220,120,${pulse + 0.2})`
    for (let d = 60 + ((time * 220) % 70); d < 420; d += 70) {
      ctx.beginPath()
      ctx.moveTo(d + 22, 0)
      ctx.lineTo(d, -20)
      ctx.lineTo(d, 20)
      ctx.fill()
    }
  } else {
    ctx.beginPath()
    ctx.ellipse(0, boss.size * 0.2, boss.size * 0.75, boss.size * 0.32, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

// setas na borda pra quem ainda está vindo de fora
function drawArrivals(ctx, run) {
  for (const enemy of run.enemies) {
    if (enemy.x > 0 && enemy.x < run.width && enemy.y > 84 && enemy.y < run.height) continue
    const x = Math.max(24, Math.min(run.width - 24, enemy.x))
    const y = Math.max(108, Math.min(run.height - 24, enemy.y))
    const size = enemy.boss ? 26 : 13
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(Math.atan2(enemy.y - y, enemy.x - x))
    ctx.fillStyle = '#2a0d12'
    ctx.beginPath()
    ctx.moveTo(size + 5, 0)
    ctx.lineTo(-size - 3, -size - 4)
    ctx.lineTo(-size - 3, size + 4)
    ctx.fill()
    ctx.fillStyle = enemy.boss ? '#ff4b4b' : '#ffb02e'
    ctx.beginPath()
    ctx.moveTo(size, 0)
    ctx.lineTo(-size, -size)
    ctx.lineTo(-size, size)
    ctx.fill()
    ctx.restore()
  }
}

// ---- placar ------------------------------------------------------------------

// moldura de madeira com filete dourado e cantos chanfrados em degrau
function panel(ctx, x, y, w, h, fill = '#4a2016') {
  const step = (inset, color) => {
    ctx.fillStyle = color
    ctx.fillRect(x + inset + 5, y + inset, w - inset * 2 - 10, h - inset * 2)
    ctx.fillRect(x + inset, y + inset + 5, w - inset * 2, h - inset * 2 - 10)
  }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.fillRect(x + 5, y + 7, w - 6, h - 3)
  step(0, '#2a0d12')
  step(3, '#f2c14e')
  step(6, '#2a0d12')
  step(8, fill)
  ctx.fillStyle = 'rgba(255,255,255,0.10)'
  ctx.fillRect(x + 14, y + 9, w - 28, 4)
}

function meter(ctx, x, y, w, h, value, colors, ghost = 0) {
  const inner = w - 6
  ctx.fillStyle = '#1d080c'
  ctx.fillRect(x, y, w, h)
  if (ghost > value) {
    ctx.fillStyle = '#ffe9c9'
    ctx.fillRect(x + 3, y + 3, inner * Math.min(1, ghost), h - 6)
  }
  const width = inner * Math.max(0, Math.min(1, value))
  ctx.fillStyle = colors[1]
  ctx.fillRect(x + 3, y + 3, width, h - 6)
  ctx.fillStyle = colors[0]
  ctx.fillRect(x + 3, y + 3, width, (h - 6) * 0.45)
}

const GREEN = ['#8ff09a', '#35b457']
const AMBER = ['#ffe07a', '#f2a52e']
const RED = ['#ff8b80', '#e02b3c']
const BLUE = ['#b5ecff', '#3a9fe0']
const PURPLE = ['#f0a6ff', '#b02ad0']

// memória do que só existe na tela (vida "fantasma", pulo do contador)
const memory = new WeakMap()
function remember(run, time) {
  let m = memory.get(run)
  if (!m) memory.set(run, (m = { ghost: 1, stars: run.stars, starPop: -9, combo: 0, comboPop: -9, bosses: new WeakMap(), last: time }))
  const dt = Math.min(0.1, Math.max(0, time - m.last))
  m.last = time
  const hp = run.hero.hp / run.hero.maxHp
  m.ghost = m.ghost > hp ? Math.max(hp, m.ghost - dt * 0.45) : hp
  if (run.stars !== m.stars) m.starPop = time
  if (run.combo > m.combo) m.comboPop = time
  m.stars = run.stars
  m.combo = run.combo
  m.dt = dt
  return m
}

function hud(ctx, assets, run, time) {
  const { images } = assets
  const hero = run.hero
  const m = remember(run, time)
  const narrow = run.width < 900
  const life = hero.hp / hero.maxHp
  const low = life <= 0.3

  // herói: retrato, vida e dash
  const lw = narrow ? 266 : 330
  panel(ctx, 12, 10, lw, 76)
  ctx.fillStyle = low && frame(2, time, 5) ? '#a81727' : '#8c4a24'
  ctx.fillRect(24, 22, 52, 52)
  ctx.drawImage(images[hero.hurt > 0 || low ? 'heroi_dano' : 'heroi_parado'], 24, 2, 56, 56, 24, 22, 52, 52)
  const bx = 84
  const bw = lw - 90
  meter(ctx, bx, 22, bw, 30, life, life > 0.55 ? GREEN : low ? RED : AMBER, m.ghost)
  write(ctx, `${Math.ceil(hero.hp)}/${Math.round(hero.maxHp)}`, bx + bw / 2, 37, 2.4, { align: 'center' })
  const ready = Math.max(0, Math.min(1, 1 - hero.dashWait / dashCooldown(run)))
  write(ctx, 'ESQUIVA', bx, 65, 2, { ink: ready >= 1 ? 'blue' : 'white' })
  meter(ctx, bx + 86, 57, bw - 86, 16, ready, ready >= 1 ? BLUE : ['#8892a0', '#5d6674'])

  // onda e avanço
  const cw = narrow ? 196 : 300
  const cx = narrow ? 12 + lw + 10 + cw / 2 : run.width / 2
  panel(ctx, cx - cw / 2, 10, cw, 76, '#6b1420')
  write(ctx, `ONDA ${run.wave}/${BALANCE.totalWaves}`, cx, 34, narrow ? 3 : 3.6, { align: 'center', ink: 'gold' })
  const goal = run.total + WAVES[run.wave - 1].bosses.length
  const track = cw - 36
  meter(ctx, cx - track / 2, 54, track, 18, Math.min(1, run.waveKills / goal), AMBER)
  const pin = `estrelinha_${frame(4, time, 6) + 1}`

  // estrelinhas e abates
  const rw = narrow ? 200 : 210
  const rx = run.width - rw - 12
  panel(ctx, rx, 10, rw, 76)
  const pop = 1 + 0.35 * Math.max(0, 1 - (time - m.starPop) / 0.18)
  image(ctx, images[pin], rx + 38, 37, 38 * pop, 38 * pop)
  write(ctx, run.stars, rx + 64, 37, 3.6, { ink: 'gold' })
  write(ctx, `ABATES ${run.kills}`, rx + 20, 67, 2)

  // melhorias compradas, com o nível em pontinhos
  Object.keys(run.levels).forEach((id, i) => {
    const x = 32 + i * 42
    ctx.fillStyle = 'rgba(29,8,12,0.72)'
    ctx.fillRect(x - 18, 94, 36, 36)
    image(ctx, images[UPGRADES[id].icon], x, 112, 30, 30)
    ctx.fillStyle = UPGRADES[id].rare ? '#ffd84d' : '#8ff09a'
    for (let k = 0; k < run.levels[id]; k++) ctx.fillRect(x - 15 + k * 11, 132, 8, 5)
  })

  if (run.combo >= 5) {
    const size = 3.4 + 1.4 * Math.max(0, 1 - (time - m.comboPop) / 0.15)
    write(ctx, `SEQUÊNCIA ${run.combo}`, run.width - 22, 116, size, { align: 'right', ink: run.combo >= 20 ? 'red' : 'gold' })
  }

  const bosses = run.enemies.filter((e) => e.boss)
  const total = Math.min(720, run.width - 60)
  bosses.forEach((boss, i) => {
    const w = total / bosses.length - 8
    const x = run.width / 2 - total / 2 + i * (w + 16) - (bosses.length > 1 ? 4 : -4)
    const y = run.height - 74
    const value = boss.hp / boss.maxHp
    const ghost = Math.max(value, (m.bosses.get(boss) ?? 1) - m.dt * 0.25)
    m.bosses.set(boss, ghost)
    panel(ctx, x, y, w, 62, '#35101f')
    const label = (bosses.length > 1 ? boss.spec.name.split(' ')[0] : boss.spec.name) + (boss.evolved ? (boss.spec.feminine ? ' evoluída' : ' evoluído') : '')
    write(ctx, label, x + w / 2, y + 21, 2.2, { align: 'center', ink: boss.evolved ? 'gold' : 'white' })
    meter(ctx, x + 14, y + 34, w - 28, 18, value, boss.evolved ? PURPLE : RED, ghost)
  })

  // borda vermelha pulsando quando a vida está no fim
  if (low && run.status === 'fighting') {
    const alpha = 0.28 + 0.16 * Math.sin(time * 7)
    const g = ctx.createRadialGradient(run.width / 2, run.height / 2, Math.min(run.width, run.height) * 0.42, run.width / 2, run.height / 2, Math.hypot(run.width, run.height) * 0.55)
    g.addColorStop(0, 'rgba(220,20,40,0)')
    g.addColorStop(1, `rgba(220,20,40,${alpha})`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, run.width, run.height)
  }
}

// ---- faixas de anúncio -------------------------------------------------------

function ribbon(ctx, run, y, height, t, duration, colors) {
  const open = Math.min(1, t / 0.18, (duration - t) / 0.18)
  const h = height * Math.max(0, open)
  ctx.fillStyle = colors[2]
  ctx.fillRect(0, y - h / 2 - 6, run.width, h + 12)
  ctx.fillStyle = colors[1]
  ctx.fillRect(0, y - h / 2 - 2, run.width, h + 4)
  ctx.fillStyle = colors[0]
  ctx.fillRect(0, y - h / 2 + 4, run.width, Math.max(0, h - 8))
  return open >= 1
}

const fit = (run, text, size) => Math.min(size, (run.width - 60) / (String(text).length * 5.6))

function announcements(ctx, assets, run) {
  if (run.status === 'cleared' || run.status === 'victory') {
    const text = run.status === 'victory' ? 'VITÓRIA!' : 'ONDA VENCIDA!'
    write(ctx, text, run.width / 2, run.height * 0.32, fit(run, text, 10), { align: 'center', ink: 'gold' })
    return
  }
  if (run.status !== 'fighting') return

  if (run.time < 2.2) {
    const y = run.height * 0.3
    if (ribbon(ctx, run, y, 150, run.time, 2.2, ['rgba(107,20,32,0.92)', '#f2c14e', '#2a0d12'])) {
      const slide = Math.max(0, 0.34 - run.time) * 900
      write(ctx, `ONDA ${run.wave}`, run.width / 2 - slide, y - 20, 10, { align: 'center', ink: 'gold' })
      const names = WAVES[run.wave - 1].kinds.map((k) => ENEMIES[k].name).join(' + ')
      write(ctx, names, run.width / 2 + slide, y + 46, fit(run, names, 3), { align: 'center' })
    }
  }

  const since = run.bossTime === null ? 99 : run.time - run.bossTime
  if (since < 2.6) {
    const y = run.height * 0.26
    if (ribbon(ctx, run, y, 130, since, 2.6, ['rgba(40,6,14,0.88)', '#ff4b4b', '#2a0d12'])) {
      ctx.fillStyle = '#ffb02e'
      for (let x = -40 + ((since * 80) % 40); x < run.width; x += 40) {
        ctx.fillRect(x, y - 62, 20, 6)
        ctx.fillRect(x, y + 56, 20, 6)
      }
      const plan = WAVES[run.wave - 1].bosses
      const name = plan.map((b) => (plan.length > 1 ? BOSSES[b.id].name.split(' ')[0] : BOSSES[b.id].name)).join(' + ')
      if (frame(2, since, 6) === 0 || since > 1) write(ctx, 'CUIDADO!', run.width / 2, y - 22, 6, { align: 'center', ink: 'red' })
      write(ctx, name, run.width / 2, y + 30, fit(run, name, 4), { align: 'center' })
    }
  }
}

// ---- quadro completo ---------------------------------------------------------

function prepare(ctx, scale) {
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.imageSmoothingEnabled = false
}

// `scale` converte unidades de mundo em pixels do canvas
export function render(ctx, assets, run, scale, time) {
  prepare(ctx, scale)
  ctx.save()
  if (run.shake > 0) {
    const force = Math.min(12, run.shake * 26)
    // aproxima um pouco pra tremida não mostrar a borda vazia
    ctx.translate(run.width / 2 + Math.sin(time * 71) * force, run.height / 2 + Math.cos(time * 93) * force)
    ctx.scale(1.035, 1.035)
    ctx.translate(-run.width / 2, -run.height / 2)
  }
  drawScenery(ctx, assets.images, run, scale, themeFor(run.wave), time)

  for (const drop of run.drops) {
    drawGlow(ctx, '#ffd84d', drop.x, drop.y, 30, 0.35)
    image(ctx, assets.images[`estrelinha_${frame(4, time, 8) + 1}`], drop.x, drop.y + Math.sin(time * 5 + drop.x) * 3, 34, 34)
  }
  const low = (e) => e.type === 'corpo' || e.type === 'rastro'
  for (const enemy of run.enemies) if (enemy.boss) drawTelegraph(ctx, run, enemy, time)
  for (const effect of run.effects) if (low(effect)) drawEffect(ctx, assets, effect)

  // quem está mais embaixo fica na frente
  const actors = [...run.enemies, run.hero].sort((a, b) => a.y - b.y)
  for (const actor of actors) {
    if (actor === run.hero) drawHero(ctx, assets, run, time)
    else drawEnemy(ctx, assets, run, actor, time)
  }

  drawBullets(ctx, assets, run, time)
  drawHazards(ctx, assets, run, time)
  for (const effect of run.effects) if (!low(effect)) drawEffect(ctx, assets, effect)
  if (run.sleigh) {
    drawGlow(ctx, '#5bbcff', run.sleigh.x, run.sleigh.y, 170, 0.5)
    image(ctx, assets.images.treno_fantasma, run.sleigh.x, run.sleigh.y, 288, 120)
  }

  if (run.freeze > 0) {
    ctx.fillStyle = 'rgba(120,190,255,0.22)'
    ctx.fillRect(0, 0, run.width, run.height)
    for (let i = 0; i < 18; i++) {
      image(ctx, assets.images.floco_neve, (i * 197 + 40) % run.width, (i * 131 + time * 120) % run.height, 38, 38, { alpha: 0.85, angle: time + i })
    }
  }
  drawSnow(ctx, run, time)
  ctx.restore()

  if (run.status === 'fighting') drawArrivals(ctx, run)
  hud(ctx, assets, run, time)
  announcements(ctx, assets, run)
}

// Tela inicial: a perseguição passa correndo pela mesa, uma vez pra cada lado.
export function renderMenu(ctx, assets, view, scale, time) {
  prepare(ctx, scale)
  const { images } = assets
  drawScenery(ctx, images, view, scale, 0, time)

  const cycle = 11
  const lap = Math.floor(time / cycle)
  const forward = lap % 2 === 0
  const span = view.width + 1100
  const walked = ((time % cycle) / cycle) * span
  const y = view.height - 116
  const runner = (name, behind, size, frames = 2) => {
    const at = walked - 150 - behind
    const x = forward ? at : view.width - at
    if (x < -size || x > view.width + size) return
    const hop = Math.abs(Math.sin(time * 9 + behind)) * 8
    shadow(ctx, x, y + size * 0.42 + (104 - size) * 0.42, size * 0.25)
    image(ctx, images[`${name}_${frames ? `andar_${frame(2, time + behind, 8) + 1}` : 'parado'}`], x, y - hop + (104 - size) * 0.42, size, size, { flip: !forward })
  }
  runner(['boneco_neve', 'rena', 'noel_mal', 'rasga_presentes'][lap % 4], 880, 200)
  ;['duende', 'rasguinho', 'quebranozes', 'bola_enfeite', 'duende', 'pisca_pisca'].forEach((name, i) => runner(name, 250 + i * 92, 96))
  runner('heroi', 0, 124)
  drawSnow(ctx, view, time, 60)
}
