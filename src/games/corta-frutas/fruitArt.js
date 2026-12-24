// Arte do "Corta Frutas", desenhada direto no canvas (sem imagens nem emoji, então fica igual
// em qualquer totem). A luz vem sempre de cima à esquerda: o formato e as texturas giram com a
// fruta, mas brilho e sombra não.

export const FRUIT_TYPES = [
  {
    key: 'melancia',
    shape: 'oval',
    sx: 1.14,
    sy: 0.96,
    scale: 1.22,
    hitScale: 1.05,
    light: '#a6e57f',
    rind: '#4caf3f',
    dark: '#1d5a21',
    stripe: '#1f6526',
    pith: '#eaf7cf',
    flesh: '#ff3d63',
    fleshLight: '#ff8fa3',
    juice: '#ff2d55',
    seed: '#2a1a1a',
    detail: 'watermelon',
  },
  {
    key: 'laranja',
    shape: 'round',
    sx: 1,
    sy: 1,
    scale: 1,
    light: '#ffd480',
    rind: '#ff9419',
    dark: '#c2410c',
    pith: '#fff1db',
    flesh: '#ff9f2e',
    fleshLight: '#ffd29a',
    juice: '#ff8c1a',
    detail: 'citrus',
    texture: 'dimples',
    nub: true,
  },
  {
    key: 'maca',
    shape: 'apple',
    sx: 1,
    sy: 1,
    scale: 0.98,
    light: '#ff8a8a',
    rind: '#e11d2e',
    dark: '#7f0b14',
    pith: '#fff7d6',
    flesh: '#fff3c4',
    fleshLight: '#fffdf2',
    juice: '#ffe28a',
    seed: '#5b3416',
    detail: 'apple',
    stem: true,
  },
  {
    key: 'limao',
    shape: 'lemon',
    sx: 1.2,
    sy: 0.9,
    scale: 0.9,
    light: '#fff6a8',
    rind: '#ffd43b',
    dark: '#d99400',
    pith: '#fffbe8',
    flesh: '#fff0a0',
    fleshLight: '#fffbe0',
    juice: '#ffe14d',
    detail: 'citrus',
    texture: 'dimples',
  },
  {
    key: 'kiwi',
    shape: 'oval',
    sx: 1.12,
    sy: 0.94,
    scale: 0.86,
    light: '#c19a73',
    rind: '#8a5a3b',
    dark: '#4a2e1c',
    pith: '#8a5a3b',
    flesh: '#6cbf2f',
    fleshLight: '#c9ef8e',
    juice: '#8fd63a',
    seed: '#141414',
    detail: 'kiwi',
    texture: 'fuzz',
  },
  {
    key: 'ameixa',
    shape: 'round',
    sx: 0.97,
    sy: 1.03,
    scale: 0.86,
    light: '#b9a3ff',
    rind: '#6d3fe0',
    dark: '#2e1478',
    pith: '#6d3fe0',
    flesh: '#ffc83d',
    fleshLight: '#fff0b3',
    juice: '#9b6bff',
    detail: 'pit',
    bloom: true,
  },
]

// gerador previsível: a mesma fruta tem sempre as mesmas pintinhas, frame após frame
// ---- temática de Natal: presentes no lugar das frutas ----
export const GIFT_TYPES = [
  { key: 'presente-vermelho', gift: true, scale: 1.05, box: '#e63946', boxDark: '#8f1220', ribbon: '#ffd23f', juice: '#ffd23f' },
  { key: 'presente-verde', gift: true, scale: 1, box: '#2fa866', boxDark: '#14653a', ribbon: '#e63946', juice: '#ff6b6b' },
  { key: 'presente-azul', gift: true, scale: 1, box: '#3a7bd5', boxDark: '#1b4283', ribbon: '#f5f5f5', juice: '#bfe0ff' },
  { key: 'presente-roxo', gift: true, scale: 0.95, box: '#9b51e0', boxDark: '#5a2590', ribbon: '#ffd23f', juice: '#e2c4ff' },
  { key: 'presente-dourado', gift: true, scale: 1.1, box: '#f4b400', boxDark: '#a87400', ribbon: '#e63946', juice: '#fff0a6' },
]

function giftBox(ctx, r) {
  const s = r * 0.86
  ctx.beginPath()
  ctx.roundRect(-s, -s, s * 2, s * 2, r * 0.18)
  return s
}

// presente inteiro: { type, x, y, r, rot }
function drawGift(ctx, o) {
  const t = o.type
  const r = o.r
  ctx.save()
  ctx.translate(o.x, o.y)
  ctx.rotate(o.rot)

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = r * 0.45
  ctx.shadowOffsetY = r * 0.18
  const s = giftBox(ctx, r)
  const g = ctx.createLinearGradient(-s, -s, s, s)
  g.addColorStop(0, t.box)
  g.addColorStop(1, t.boxDark)
  ctx.fillStyle = g
  ctx.fill()
  ctx.restore()

  // fitas em cruz
  ctx.save()
  giftBox(ctx, r)
  ctx.clip()
  const w = r * 0.4
  ctx.fillStyle = t.ribbon
  ctx.fillRect(-w / 2, -s, w, s * 2)
  ctx.fillRect(-s, -w / 2, s * 2, w)
  ctx.fillStyle = 'rgba(0,0,0,0.14)'
  ctx.fillRect(w / 2 - r * 0.07, -s, r * 0.07, s * 2)
  ctx.fillRect(-s, w / 2 - r * 0.07, s * 2, r * 0.07)
  // luz no canto de cima
  const hl = ctx.createLinearGradient(-s, -s, 0, 0)
  hl.addColorStop(0, 'rgba(255,255,255,0.4)')
  hl.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = hl
  ctx.fillRect(-s, -s, s * 2, s * 2)
  ctx.restore()

  // laço
  ctx.fillStyle = t.ribbon
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'
  ctx.lineWidth = Math.max(1.5, r * 0.04)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.translate(side * r * 0.26, -r * 0.1)
    ctx.rotate(side * -0.5)
    ctx.beginPath()
    ctx.ellipse(0, 0, r * 0.3, r * 0.17, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  }
  ctx.beginPath()
  ctx.arc(0, -r * 0.08, r * 0.13, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()

  giftBox(ctx, r)
  ctx.lineWidth = Math.max(1.5, r * 0.035)
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'
  ctx.stroke()
  ctx.restore()
}

// metade cortada do presente: { type, x, y, r, rot, side }
function drawGiftHalf(ctx, h) {
  const t = h.type
  const r = h.r
  ctx.save()
  ctx.translate(h.x, h.y)
  ctx.rotate(h.rot)
  ctx.beginPath()
  ctx.rect(-r * 1.6, h.side > 0 ? 0 : -r * 1.6, r * 3.2, r * 1.6)
  ctx.clip()

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.3)'
  ctx.shadowBlur = r * 0.35
  const s = giftBox(ctx, r)
  ctx.fillStyle = t.boxDark
  ctx.fill()
  ctx.restore()

  // lado do corte: papel por dentro, fita no meio e uns confetes
  const y0 = h.side > 0 ? 0 : -r * 0.2
  ctx.fillStyle = t.box
  ctx.fillRect(-s, y0, s * 2, r * 0.2)
  ctx.fillStyle = t.ribbon
  ctx.fillRect(-r * 0.2, y0, r * 0.4, r * 0.2)
  ctx.fillStyle = t.ribbon
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.arc(-s * 0.7 + i * s * 0.28, y0 + (h.side > 0 ? 1 : -1) * r * 0.3 + (i % 2) * r * 0.1 * (h.side > 0 ? 1 : -1), r * 0.05, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

function seeded(seed) {
  let a = Math.floor(seed * 1e6) | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// contorno da fruta (k encolhe o contorno, pra casca/miolo/polpa na fruta cortada)
function bodyPath(ctx, t, r, k = 1) {
  const R = r * k
  ctx.beginPath()
  if (t.shape === 'apple') {
    ctx.moveTo(0, -0.66 * R)
    ctx.bezierCurveTo(0.42 * R, -1.04 * R, 1.08 * R, -0.72 * R, 1.02 * R, -0.02 * R)
    ctx.bezierCurveTo(0.98 * R, 0.68 * R, 0.5 * R, 1.04 * R, 0.16 * R, 0.94 * R)
    ctx.quadraticCurveTo(0, 0.88 * R, -0.16 * R, 0.94 * R)
    ctx.bezierCurveTo(-0.5 * R, 1.04 * R, -0.98 * R, 0.68 * R, -1.02 * R, -0.02 * R)
    ctx.bezierCurveTo(-1.08 * R, -0.72 * R, -0.42 * R, -1.04 * R, 0, -0.66 * R)
  } else if (t.shape === 'lemon') {
    const a = t.sx * R
    const b = t.sy * R
    ctx.moveTo(-a, 0)
    ctx.bezierCurveTo(-a * 0.92, -b * 0.42, -a * 0.55, -b, 0, -b)
    ctx.bezierCurveTo(a * 0.55, -b, a * 0.92, -b * 0.42, a, 0)
    ctx.bezierCurveTo(a * 0.92, b * 0.42, a * 0.55, b, 0, b)
    ctx.bezierCurveTo(-a * 0.55, b, -a * 0.92, b * 0.42, -a, 0)
  } else {
    ctx.ellipse(0, 0, t.sx * R, t.sy * R, 0, 0, Math.PI * 2)
  }
  ctx.closePath()
}

function rotatedPath(ctx, t, r, rot, k = 1) {
  ctx.save()
  ctx.rotate(rot)
  bodyPath(ctx, t, r, k)
  ctx.restore()
}

function bodyGradient(ctx, t, r) {
  const g = ctx.createRadialGradient(-0.38 * r, -0.42 * r, r * 0.08, -0.1 * r, -0.1 * r, r * 1.25)
  g.addColorStop(0, t.light)
  g.addColorStop(0.45, t.rind)
  g.addColorStop(1, t.dark)
  return g
}

function drawTextures(ctx, t, r, seed) {
  const rnd = seeded(seed)
  if (t.detail === 'watermelon') {
    ctx.strokeStyle = t.stripe
    ctx.lineWidth = r * 0.15
    ctx.lineJoin = 'round'
    ctx.globalAlpha = 0.85
    for (let s = -3; s <= 3; s++) {
      const x0 = s * 0.34 * r
      ctx.beginPath()
      for (let i = 0; i <= 14; i++) {
        const y = -r * 1.1 + (i / 14) * r * 2.2
        const bulge = Math.cos((y / r) * 1.4) * s * 0.05 * r
        const x = x0 + bulge + (i % 2 ? 1 : -1) * r * 0.045
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  } else if (t.texture === 'dimples') {
    ctx.fillStyle = t.dark
    ctx.globalAlpha = 0.16
    for (let i = 0; i < 46; i++) {
      const a = rnd() * Math.PI * 2
      const d = Math.sqrt(rnd()) * r * 1.05
      ctx.beginPath()
      ctx.arc(
        Math.cos(a) * d * t.sx,
        Math.sin(a) * d * t.sy,
        r * (0.018 + rnd() * 0.02),
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
    ctx.globalAlpha = 1
  } else if (t.texture === 'fuzz') {
    ctx.strokeStyle = '#2e1c10'
    ctx.lineWidth = Math.max(1, r * 0.02)
    ctx.globalAlpha = 0.28
    for (let i = 0; i < 90; i++) {
      const a = rnd() * Math.PI * 2
      const d = Math.sqrt(rnd()) * r * 1.1
      const x = Math.cos(a) * d * t.sx
      const y = Math.sin(a) * d * t.sy
      const dir = rnd() * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(dir) * r * 0.06, y + Math.sin(dir) * r * 0.06)
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }
}

function drawStem(ctx, t, r) {
  if (t.stem) {
    ctx.strokeStyle = '#5b3416'
    ctx.lineCap = 'round'
    ctx.lineWidth = r * 0.09
    ctx.beginPath()
    ctx.moveTo(0, -0.62 * r)
    ctx.quadraticCurveTo(0.02 * r, -0.95 * r, 0.14 * r, -1.14 * r)
    ctx.stroke()

    ctx.save()
    ctx.translate(0.2 * r, -0.98 * r)
    ctx.rotate(-0.5)
    const lg = ctx.createLinearGradient(0, -0.16 * r, 0, 0.16 * r)
    lg.addColorStop(0, '#8ce99a')
    lg.addColorStop(1, '#2b8a3e')
    ctx.fillStyle = lg
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.quadraticCurveTo(0.22 * r, -0.2 * r, 0.46 * r, 0)
    ctx.quadraticCurveTo(0.22 * r, 0.2 * r, 0, 0)
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'
    ctx.lineWidth = Math.max(1, r * 0.02)
    ctx.beginPath()
    ctx.moveTo(0.02 * r, 0)
    ctx.lineTo(0.4 * r, 0)
    ctx.stroke()
    ctx.restore()
  }
  if (t.nub) {
    ctx.fillStyle = '#2f6f1f'
    ctx.beginPath()
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * Math.PI * 2
      const rr = i % 2 ? 0.05 : 0.1
      ctx.lineTo(Math.cos(a) * rr * r, -0.9 * r + Math.sin(a) * rr * r)
    }
    ctx.closePath()
    ctx.fill()
  }
}

// fruta inteira: { type, x, y, r, rot, seed }
export function drawFruit(ctx, o) {
  if (o.type.gift) return drawGift(ctx, o)
  const t = o.type
  const r = o.r
  ctx.save()
  ctx.translate(o.x, o.y)

  // corpo com sombra projetada
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.35)'
  ctx.shadowBlur = r * 0.45
  ctx.shadowOffsetY = r * 0.18
  rotatedPath(ctx, t, r, o.rot)
  ctx.fillStyle = bodyGradient(ctx, t, r)
  ctx.fill()
  ctx.restore()

  // detalhes por dentro do contorno
  ctx.save()
  rotatedPath(ctx, t, r, o.rot)
  ctx.clip()
  ctx.save()
  ctx.rotate(o.rot)
  drawTextures(ctx, t, r, o.seed || 0.5)
  ctx.restore()

  if (t.bloom) {
    const bg = ctx.createRadialGradient(0.2 * r, 0.25 * r, 0, 0, 0, r * 1.1)
    bg.addColorStop(0, 'rgba(255,255,255,0)')
    bg.addColorStop(1, 'rgba(225,215,255,0.28)')
    ctx.fillStyle = bg
    ctx.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6)
  }

  // sombra na borda (volume) e luz refletida embaixo
  const rim = ctx.createRadialGradient(-0.25 * r, -0.3 * r, r * 0.55, 0, 0, r * 1.25)
  rim.addColorStop(0, 'rgba(0,0,0,0)')
  rim.addColorStop(1, 'rgba(0,0,0,0.38)')
  ctx.fillStyle = rim
  ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8)
  const bounce = ctx.createLinearGradient(0, r * 0.4, 0, r * 1.05)
  bounce.addColorStop(0, 'rgba(255,255,255,0)')
  bounce.addColorStop(1, 'rgba(255,255,255,0.16)')
  ctx.fillStyle = bounce
  ctx.fillRect(-r * 1.4, r * 0.4, r * 2.8, r)

  // brilho
  ctx.save()
  ctx.translate(-0.36 * r, -0.42 * r)
  ctx.rotate(-0.65)
  const hg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.36)
  hg.addColorStop(0, 'rgba(255,255,255,0.75)')
  hg.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = hg
  ctx.scale(1, 0.55)
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.restore()

  // cabinho / folha giram com a fruta
  ctx.save()
  ctx.rotate(o.rot)
  drawStem(ctx, t, r)
  ctx.restore()

  // contorno sutil pra destacar em qualquer fundo
  rotatedPath(ctx, t, r, o.rot)
  ctx.lineWidth = Math.max(1.5, r * 0.035)
  ctx.strokeStyle = 'rgba(0,0,0,0.22)'
  ctx.stroke()

  ctx.restore()
}

function drawCrossSection(ctx, t, r, side, seed) {
  const rnd = seeded(seed + side)
  const fleshK =
    t.detail === 'watermelon'
      ? 0.8
      : t.detail === 'kiwi'
        ? 0.92
        : t.detail === 'citrus'
          ? 0.86
          : 0.9

  // casca
  bodyPath(ctx, t, r)
  ctx.fillStyle = t.dark
  ctx.fill()
  bodyPath(ctx, t, r, 0.95)
  ctx.fillStyle = t.rind
  ctx.fill()

  // parte branca (melancia e cítricos)
  if (t.detail === 'watermelon' || t.detail === 'citrus') {
    bodyPath(ctx, t, r, t.detail === 'watermelon' ? 0.88 : 0.91)
    ctx.fillStyle = t.pith
    ctx.fill()
  }

  // polpa
  bodyPath(ctx, t, r, fleshK)
  const fg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * fleshK * Math.max(t.sx, t.sy))
  fg.addColorStop(0, t.fleshLight)
  fg.addColorStop(1, t.flesh)
  ctx.fillStyle = fg
  ctx.fill()

  const R = r * fleshK
  if (t.detail === 'watermelon') {
    ctx.fillStyle = t.seed
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI + rnd() * 0.25
      const d = R * (0.45 + rnd() * 0.25)
      const x = Math.cos(a) * d * t.sx
      const y = Math.sin(a) * d * t.sy * side
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(Math.atan2(y, x))
      ctx.beginPath()
      ctx.ellipse(0, 0, r * 0.075, r * 0.04, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  } else if (t.detail === 'citrus') {
    ctx.strokeStyle = t.pith
    ctx.lineWidth = Math.max(1.5, r * 0.04)
    ctx.lineCap = 'round'
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * R * 0.12 * t.sx, Math.sin(a) * R * 0.12 * t.sy)
      ctx.lineTo(Math.cos(a) * R * 0.94 * t.sx, Math.sin(a) * R * 0.94 * t.sy)
      ctx.stroke()
    }
    ctx.fillStyle = t.pith
    ctx.beginPath()
    ctx.ellipse(0, 0, R * 0.13 * t.sx, R * 0.13 * t.sy, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (t.detail === 'apple') {
    ctx.strokeStyle = 'rgba(160,120,40,0.35)'
    ctx.lineWidth = Math.max(1, r * 0.025)
    ctx.beginPath()
    for (let i = 0; i <= 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2
      const rr = i % 2 ? 0.16 : 0.3
      ctx.lineTo(Math.cos(a) * rr * r, Math.sin(a) * rr * r)
    }
    ctx.stroke()
    ctx.fillStyle = t.seed
    for (const sx of [-1, 1]) {
      ctx.beginPath()
      ctx.ellipse(sx * 0.1 * r, side * 0.12 * r, r * 0.045, r * 0.08, sx * 0.4, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (t.detail === 'kiwi') {
    ctx.strokeStyle = 'rgba(255,255,255,0.22)'
    ctx.lineWidth = Math.max(1, r * 0.02)
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2
      ctx.beginPath()
      ctx.moveTo(Math.cos(a) * R * 0.3 * t.sx, Math.sin(a) * R * 0.3 * t.sy)
      ctx.lineTo(Math.cos(a) * R * 0.9 * t.sx, Math.sin(a) * R * 0.9 * t.sy)
      ctx.stroke()
    }
    ctx.fillStyle = t.seed
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + rnd() * 0.1
      const d = R * (0.36 + rnd() * 0.08)
      ctx.beginPath()
      ctx.ellipse(
        Math.cos(a) * d * t.sx,
        Math.sin(a) * d * t.sy,
        r * 0.028,
        r * 0.016,
        a,
        0,
        Math.PI * 2,
      )
      ctx.fill()
    }
    ctx.fillStyle = '#f4f9e0'
    ctx.beginPath()
    ctx.ellipse(0, 0, R * 0.28 * t.sx, R * 0.24 * t.sy, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (t.detail === 'pit') {
    const pg = ctx.createRadialGradient(-r * 0.08, -r * 0.08, 0, 0, 0, r * 0.36)
    pg.addColorStop(0, '#c08a52')
    pg.addColorStop(1, '#6b3d1a')
    ctx.fillStyle = pg
    ctx.beginPath()
    ctx.ellipse(0, 0, r * 0.26, r * 0.34, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // brilho molhado ao longo do corte
  const edge = ctx.createLinearGradient(0, 0, 0, side * r * 0.18)
  edge.addColorStop(0, 'rgba(255,255,255,0.55)')
  edge.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = edge
  ctx.fillRect(-r * 1.4, side > 0 ? 0 : -r * 0.18, r * 2.8, r * 0.18)
}

// metade cortada: { type, x, y, r, rot, side (-1|1), seed }
export function drawFruitHalf(ctx, h) {
  if (h.type.gift) return drawGiftHalf(ctx, h)
  const t = h.type
  const r = h.r
  ctx.save()
  ctx.translate(h.x, h.y)
  ctx.rotate(h.rot)
  ctx.beginPath()
  ctx.rect(-r * 1.6, h.side > 0 ? 0 : -r * 1.6, r * 3.2, r * 1.6)
  ctx.clip()

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.3)'
  ctx.shadowBlur = r * 0.35
  bodyPath(ctx, t, r)
  ctx.fillStyle = t.dark
  ctx.fill()
  ctx.restore()

  drawCrossSection(ctx, t, r, h.side, h.seed || 0.5)
  ctx.restore()
}

// ponta acesa do pavio (no referencial da tela), pra soltar faíscas dali
export function fuseTip(o) {
  const lx = 0.34 * o.r
  const ly = -1.42 * o.r
  const c = Math.cos(o.rot)
  const s = Math.sin(o.rot)
  return { x: o.x + lx * c - ly * s, y: o.y + lx * s + ly * c }
}

// bomba: { x, y, r, rot }
export function drawBomb(ctx, o, clock = 0) {
  const r = o.r
  const pulse = 0.5 + 0.5 * Math.sin(clock * 12)
  ctx.save()
  ctx.translate(o.x, o.y)

  // aura vermelha pulsando: avisa de longe que é perigo
  const aura = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r * (1.75 + pulse * 0.25))
  aura.addColorStop(0, `rgba(255,40,40,${0.45 + pulse * 0.25})`)
  aura.addColorStop(1, 'rgba(255,40,40,0)')
  ctx.fillStyle = aura
  ctx.beginPath()
  ctx.arc(0, 0, r * 2.05, 0, Math.PI * 2)
  ctx.fill()

  ctx.save()
  ctx.rotate(o.rot)
  // tampa metálica e pavio
  const cap = ctx.createLinearGradient(-0.24 * r, 0, 0.24 * r, 0)
  cap.addColorStop(0, '#495057')
  cap.addColorStop(0.5, '#ced4da')
  cap.addColorStop(1, '#343a40')
  ctx.fillStyle = cap
  ctx.beginPath()
  ctx.roundRect(-0.24 * r, -1.13 * r, 0.48 * r, 0.3 * r, 0.06 * r)
  ctx.fill()
  ctx.strokeStyle = '#c9a26b'
  ctx.lineWidth = r * 0.09
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(0, -1.1 * r)
  ctx.bezierCurveTo(0.02 * r, -1.32 * r, 0.22 * r, -1.3 * r, 0.34 * r, -1.42 * r)
  ctx.stroke()
  ctx.restore()

  // corpo
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.45)'
  ctx.shadowBlur = r * 0.45
  ctx.shadowOffsetY = r * 0.18
  const body = ctx.createRadialGradient(
    -0.38 * r,
    -0.42 * r,
    r * 0.05,
    -0.1 * r,
    -0.1 * r,
    r * 1.15,
  )
  body.addColorStop(0, '#6c757d')
  body.addColorStop(0.35, '#2b3035')
  body.addColorStop(1, '#050505')
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // anel vermelho e brilhos
  ctx.strokeStyle = `rgba(255,70,70,${0.55 + pulse * 0.45})`
  ctx.lineWidth = Math.max(2, r * 0.07)
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2)
  ctx.stroke()
  ctx.save()
  ctx.translate(-0.38 * r, -0.42 * r)
  ctx.rotate(-0.65)
  ctx.scale(1, 0.5)
  const hg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.34)
  hg.addColorStop(0, 'rgba(255,255,255,0.7)')
  hg.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = hg
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
  ctx.restore()

  // faísca na ponta do pavio
  const tip = fuseTip(o)
  ctx.save()
  ctx.translate(tip.x, tip.y)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.42)
  glow.addColorStop(0, 'rgba(255,244,190,0.95)')
  glow.addColorStop(0.4, 'rgba(255,170,60,0.6)')
  glow.addColorStop(1, 'rgba(255,120,0,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff3bf'
  ctx.lineWidth = Math.max(1.5, r * 0.03)
  ctx.lineCap = 'round'
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + clock * 7
    const len = r * (0.16 + 0.14 * Math.abs(Math.sin(clock * 23 + i * 1.7)))
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r * 0.06, Math.sin(a) * r * 0.06)
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len)
    ctx.stroke()
  }
  ctx.restore()
}
