// Cenário: a mesa da ceia. A parte parada é desenhada uma vez e guardada; luzes, velas e neve
// são animadas por cima a cada quadro.

const P = 3 // lado do "pixel" do cenário, em unidades de mundo

// a toalha muda a cada duas ondas, pra dar sensação de avanço
const THEMES = [
  { a: '#8c1c2b', b: '#7d1726', light: '#a32c3b', trim: '#f2c14e' }, // vermelho
  { a: '#1d5a3c', b: '#184e34', light: '#2a7350', trim: '#f2c14e' }, // pinheiro
  { a: '#223f78', b: '#1c3568', light: '#325698', trim: '#dfe9f7' }, // noite de neve
  { a: '#55306f', b: '#492860', light: '#6d418c', trim: '#f2c14e' }, // ameixa
  { a: '#3d1420', b: '#33101a', light: '#5a2030', trim: '#ff9d3c' }, // brasa
]
const BULBS = ['#ff5a52', '#ffd84d', '#5fe07a', '#5bbcff', '#ff8ad8']

export const themeFor = (wave) => Math.min(THEMES.length - 1, Math.floor((Math.max(1, wave) - 1) / 2))

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function drawCloth(ctx, W, H, theme, random) {
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }
  const disc = (cx, cy, r, color) => {
    for (let y = -r; y <= r; y++) {
      const half = Math.floor(Math.sqrt(r * r - y * y))
      px(cx - half, cy + y, half * 2 + 1, 1, color)
    }
  }

  // tampo de madeira
  px(0, 0, W, H, '#6e3d1f')
  for (let y = 0; y < H; y += 13) {
    px(0, y, W, 12, ['#7a4524', '#6e3d1f', '#744122'][(y / 13) % 3])
    px(0, y, W, 1, '#8d5530')
    px(0, y + 12, W, 1, '#4a2612')
    for (let i = 0; i < W / 14; i++) px(random() * W, y + 2 + random() * 8, 4 + random() * 14, 1, '#633517')
  }

  const left = 9
  const top = 25
  const right = W - 9
  const bottom = H - 9
  // sombra e renda da borda
  px(left - 2, top + 1, right - left + 5, bottom - top + 5, 'rgba(0,0,0,0.35)')
  for (let x = left; x < right; x += 6) {
    disc(x + 3, top, 3, '#f7ead6')
    disc(x + 3, bottom - 1, 3, '#f7ead6')
  }
  for (let y = top; y < bottom; y += 6) {
    disc(left, y + 3, 3, '#f7ead6')
    disc(right - 1, y + 3, 3, '#f7ead6')
  }

  // toalha xadrez
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, right - left, bottom - top)
  ctx.clip()
  const tile = 18
  for (let y = top, j = 0; y < bottom; y += tile, j++) {
    for (let x = left, i = 0; x < right; x += tile, i++) {
      px(x, y, tile, tile, (i + j) % 2 ? theme.a : theme.b)
      if ((i * 3 + j * 5) % 7 === 0) {
        const cx = x + 9
        const cy = y + 9
        px(cx - 4, cy, 9, 1, theme.light)
        px(cx, cy - 4, 1, 9, theme.light)
        for (const d of [-3, -2, 2, 3]) {
          px(cx + d, cy + d, 1, 1, theme.light)
          px(cx + d, cy - d, 1, 1, theme.light)
        }
      }
    }
  }

  // medalhão bordado no centro
  const cx = Math.round(W / 2)
  const cy = Math.round((top + bottom) / 2)
  const R = Math.round(Math.min(right - left, bottom - top) * 0.33)
  for (const r of [R, R - 3, Math.round(R * 0.36)]) {
    for (let i = 0; i < r * 7; i++) {
      const a = (i / (r * 7)) * Math.PI * 2
      px(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, theme.light)
    }
  }
  for (let arm = 0; arm < 8; arm++) {
    const a = (arm / 8) * Math.PI * 2
    for (let r = R * 0.36; r < R - 5; r++) {
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      px(x, y, 2, 2, theme.light)
      const branch = Math.round(r - R * 0.36)
      if (branch % 11 === 6) {
        for (let k = 1; k < 7; k++) {
          px(x + Math.cos(a + 0.8) * k, y + Math.sin(a + 0.8) * k, 1, 1, theme.light)
          px(x + Math.cos(a - 0.8) * k, y + Math.sin(a - 0.8) * k, 1, 1, theme.light)
        }
      }
    }
  }

  // barrado dourado
  const line = (inset, color) => {
    px(left + inset, top + inset, right - left - inset * 2, 1, color)
    px(left + inset, bottom - inset - 1, right - left - inset * 2, 1, color)
    px(left + inset, top + inset, 1, bottom - top - inset * 2, color)
    px(right - inset - 1, top + inset, 1, bottom - top - inset * 2, color)
  }
  line(3, theme.trim)
  line(11, theme.trim)
  const diamond = (x, y) => {
    px(x, y - 1, 1, 3, theme.trim)
    px(x - 1, y, 3, 1, theme.trim)
  }
  for (let x = left + 12; x < right - 8; x += 9) {
    diamond(x, top + 7)
    diamond(x, bottom - 8)
  }
  for (let y = top + 16; y < bottom - 12; y += 9) {
    diamond(left + 7, y)
    diamond(right - 8, y)
  }

  // confeitos e farelos espalhados
  for (let i = 0; i < (W * H) / 3200; i++) {
    const x = left + 14 + random() * (right - left - 28)
    const y = top + 14 + random() * (bottom - top - 28)
    if (random() < 0.45) {
      const color = ['#ffd84d', '#ff8ad8', '#8fe3ff', '#a6ef8f', '#ffffff'][Math.floor(random() * 5)]
      px(x, y + 1, 3, 1, 'rgba(0,0,0,0.3)')
      if (random() < 0.5) px(x, y, 3, 1, color)
      else px(x, y, 1, 3, color)
    } else {
      px(x, y + 1, 2, 1, 'rgba(0,0,0,0.3)')
      px(x, y, 2, 1, '#c98a4b')
    }
  }
  ctx.restore()

  // festão de pinheiro na beirada de cima
  const lights = []
  const sag = (x) => 9 + Math.sin((x / W) * Math.PI * Math.max(3, Math.round(W / 90))) ** 2 * 9
  for (let x = -4; x < W + 4; x++) {
    const y = sag(x)
    for (let k = 0; k < 5; k++) {
      const dx = (random() - 0.5) * 8
      const dy = (random() - 0.5) * 13
      const color = ['#0f3d24', '#17542f', '#1f6b3b', '#2d8a4c'][Math.min(3, Math.floor(random() * 3 + (dy < -2 ? 1 : 0)))]
      px(x + dx, y + dy, random() < 0.5 ? 1 : 3, random() < 0.5 ? 2 : 1, color)
    }
  }
  for (let x = 7, i = 0; x < W; x += 13, i++) {
    const y = sag(x) + (i % 2 ? 4 : -3)
    if (i % 5 === 2) {
      disc(Math.round(x), Math.round(y + 3), 4, '#a81727')
      disc(Math.round(x), Math.round(y + 3), 3, '#dd2f3f')
      px(x - 2, y + 1, 1, 1, '#ffffff')
      px(x - 1, y - 2, 2, 1, '#f2c14e')
    } else {
      lights.push({ x: x * P, y: y * P, color: BULBS[i % BULBS.length], phase: i })
    }
  }

  // ramos de azevinho nos cantos de baixo
  for (const [bx, by, side] of [[13, H - 12, 1], [W - 14, H - 12, -1]]) {
    for (let k = 0; k < 90; k++) {
      px(bx + side * random() * 34, by + (random() - 0.6) * 14, 2, 1, ['#17542f', '#1f6b3b', '#2d8a4c'][Math.floor(random() * 3)])
    }
    disc(bx + side * 8, by - 3, 2, '#e8313f')
    disc(bx + side * 12, by - 1, 2, '#e8313f')
    disc(bx + side * 9, by + 1, 2, '#c01f2f')
  }
  return lights
}

function props(ctx, images, w, h) {
  const put = (img, x, y, iw, ih) => {
    ctx.fillStyle = 'rgba(0,0,0,0.3)'
    ctx.beginPath()
    ctx.ellipse(x + 5, y + ih * 0.44, iw * 0.42, iw * 0.15, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.drawImage(img, x - iw / 2, y - ih / 2, iw, ih)
  }
  const cookie = (x, y, r) => {
    for (let j = -r; j <= r; j += P) {
      const half = Math.floor(Math.sqrt(r * r - j * j) / P) * P
      ctx.fillStyle = j > r * 0.4 ? '#a5622c' : '#cf8b45'
      ctx.fillRect(x - half, y + j, half * 2 + P, P)
    }
    ctx.fillStyle = '#5b2c12'
    for (const [dx, dy] of [[-0.4, -0.3], [0.3, -0.1], [-0.1, 0.4], [0.45, 0.45]]) ctx.fillRect(x + dx * r, y + dy * r, P * 1.5, P * 1.5)
  }
  // metade pra fora da tela: enfeita sem ocupar a área de jogo
  put(images.prato, 6, h * 0.55, 170, 170)
  cookie(26, h * 0.55 - 18, 18)
  cookie(42, h * 0.55 + 16, 18)
  put(images.prato, w - 6, h * 0.46, 170, 170)
  cookie(w - 40, h * 0.46 - 14, 18)
  cookie(w - 26, h * 0.46 + 20, 18)
  put(images.guardanapo, w * 0.24, h - 24, 120, 80)
  put(images.taca, w * 0.8, h - 56, 66, 99)
}

const candlesAt = (w, h) => [
  { x: 58, y: 178 },
  { x: w - 58, y: 178 },
  { x: 58, y: h - 82 },
  { x: w - 58, y: h - 82 },
]

const store = new Map()

function build(images, w, h, scale, theme) {
  const key = `${Math.round(w)}x${Math.round(h)}@${scale.toFixed(3)}#${theme}`
  if (store.has(key)) return store.get(key)
  if (store.size > 3) store.delete(store.keys().next().value)

  const small = document.createElement('canvas')
  small.width = Math.ceil(w / P)
  small.height = Math.ceil(h / P)
  const lights = drawCloth(small.getContext('2d'), small.width, small.height, THEMES[theme], seeded(77 + theme))

  const canvas = document.createElement('canvas')
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(small, 0, 0, small.width * P, small.height * P)
  props(ctx, images, w, h)
  const shade = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) * 0.56)
  shade.addColorStop(0, 'rgba(255,190,110,0.10)')
  shade.addColorStop(0.55, 'rgba(20,4,12,0.12)')
  shade.addColorStop(1, 'rgba(12,2,10,0.62)')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, w, h)

  const scene = { canvas, lights }
  store.set(key, scene)
  return scene
}

const glows = {}
// brilho pré-pintado por cor: gradiente novo a cada quadro pesaria
function glow(color) {
  if (glows[color]) return glows[color]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, color)
  g.addColorStop(1, `${color}00`)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  glows[color] = canvas
  return canvas
}

export function drawGlow(ctx, color, x, y, radius, alpha) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = alpha
  ctx.drawImage(glow(color), x - radius, y - radius, radius * 2, radius * 2)
  ctx.restore()
}

export function drawScenery(ctx, images, view, scale, theme, time) {
  const { width: w, height: h } = view
  const scene = build(images, w, h, scale, theme)
  ctx.drawImage(scene.canvas, 0, 0, w, h)

  for (const light of scene.lights) {
    const on = Math.sin(time * 2.4 + light.phase * 1.7) > -0.35
    ctx.fillStyle = on ? light.color : '#4a3030'
    ctx.fillRect(light.x - 5, light.y - 5, 10, 13)
    ctx.fillStyle = on ? '#ffffff' : '#6b4a4a'
    ctx.fillRect(light.x - 3, light.y - 3, 3, 4)
    if (on) drawGlow(ctx, light.color, light.x, light.y, 34, 0.5)
  }
  const candle = images[`vela_${(Math.floor(time * 6) % 3) + 1}`]
  candlesAt(w, h).forEach((c, i) => {
    ctx.drawImage(candle, c.x - 36, c.y - 54, 72, 108)
    drawGlow(ctx, '#ffb347', c.x, c.y - 38, 150 + Math.sin(time * 9 + i * 2) * 10, 0.42)
  })
}

// neve fina por cima de tudo: dá profundidade sem atrapalhar a leitura
export function drawSnow(ctx, view, time, amount = 34) {
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  for (let i = 0; i < amount; i++) {
    const speed = 26 + (i % 5) * 13
    const size = i % 4 === 0 ? 5 : 3
    const x = (i * 173 + Math.sin(time * 0.7 + i) * 26 + view.width) % view.width
    const y = (i * 97 + time * speed) % view.height
    ctx.fillRect(x, y, size, size)
  }
}
