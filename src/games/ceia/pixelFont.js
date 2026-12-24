// Letras em pixel art desenhadas pelo próprio jogo (5x7), com acentos do português.
// Serve ao canvas (placar) e às telas em HTML (PixelText.vue).

const RAW = {
  A: '0E11111F111111', B: '1E11111E11111E', C: '0E11101010110E', D: '1E11111111111E', E: '1F10101E10101F',
  F: '1F10101E101010', G: '0E11101711110E', H: '1111111F111111', I: '0E04040404040E', J: '0702020202120C',
  K: '11121418141211', L: '1010101010101F', M: '111B1515111111', N: '11111915131111', O: '0E11111111110E',
  P: '1E11111E101010', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404',
  U: '1111111111110E', V: '11111111110A04', W: '1111111515150A', X: '11110A040A1111', Y: '11110A04040404',
  Z: '1F01020408101F', 0: '0E11131519110E', 1: '040C040404040E', 2: '0E11010204081F', 3: '1F02040201110E',
  4: '02060A121F0202', 5: '1F101E0101110E', 6: '0608101E11110E', 7: '1F010204080808', 8: '0E11110E11110E',
  9: '0E11110F01020C', '!': '04040404040004', '?': '0E110102040004', '.': '00000000000404', ',': '00000000040408',
  ':': '00040400040400', '-': '0000000E000000', '+': '0004041F040400', '/': '01010204081010', '%': '18190204081303',
  "'": '04040800000000', '(': '02040808080402', ')': '08040202020408', '&': '0C12140815120D', '#': '0A0A1F0A1F0A0A',
}

const ACCENTS = { '\u0301': [0x02, 0x04], '\u0300': [0x08, 0x04], '\u0302': [0x04, 0x0a], '\u0303': [0x0d, 0x16], '\u0308': [0x0a, 0x00] }

const glyphs = {}

// lista de [coluna, linha]; acentos ficam nas linhas negativas e a cedilha abaixo da 6
function glyph(char) {
  if (glyphs[char]) return glyphs[char]
  const [base, ...marks] = char.toUpperCase().normalize('NFD')
  const raw = RAW[base]
  if (!raw) return null
  const cells = []
  const addRow = (bits, y) => {
    for (let x = 0; x < 5; x++) if (bits & (16 >> x)) cells.push([x, y])
  }
  for (let y = 0; y < 7; y++) addRow(parseInt(raw.slice(y * 2, y * 2 + 2), 16), y)
  for (const mark of marks) {
    if (mark === '\u0327') cells.push([2, 7], [1, 8])
    else if (ACCENTS[mark]) ACCENTS[mark].forEach((bits, i) => addRow(bits, i - 3))
  }
  const left = Math.min(...cells.map((c) => c[0]))
  const right = Math.max(...cells.map((c) => c[0]))
  glyphs[char] = { cells: cells.map(([x, y]) => [x - left, y]), width: right - left + 1 }
  return glyphs[char]
}

export function canWrite(text) {
  return Array.from(String(text).normalize('NFC')).every((c) => c === ' ' || glyph(c))
}

export function layout(text) {
  const cells = []
  let x = 0
  for (const char of Array.from(String(text).normalize('NFC'))) {
    const shape = char === ' ' ? null : glyph(char)
    if (!shape) {
      x += 3
      continue
    }
    for (const [cx, cy] of shape.cells) cells.push([x + cx, cy])
    x += shape.width + 1
  }
  return { cells, width: Math.max(1, x - 1) }
}

// contorno escuro com um pixel a mais embaixo, pra letra ter "peso"
export function outline(cells) {
  const seen = new Set()
  for (const [x, y] of cells) {
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 2; dy++) seen.add(`${x + dx},${y + dy}`)
  }
  return Array.from(seen, (key) => key.split(',').map(Number))
}

// [parte de cima, parte de baixo]
export const INKS = {
  white: ['#ffffff', '#f3dcc3'],
  gold: ['#ffe885', '#ffb02e'],
  red: ['#ff8a7a', '#e02b3c'],
  green: ['#b6f5a0', '#3fbf5a'],
  blue: ['#c9f1ff', '#5bb8f0'],
  brown: ['#7a3b1c', '#5a2712'],
}
export const INK_OUTLINE = '#2a0d12'

const TOP = 4 // linhas reservadas acima da letra (acento + contorno)
const BOTTOM = 4
let cache = new Map()

function sprite(text, ink) {
  const key = `${ink}|${text}`
  let canvas = cache.get(key)
  if (canvas) return canvas
  if (cache.size > 500) cache = new Map()
  const { cells, width } = layout(text)
  canvas = document.createElement('canvas')
  canvas.width = width + 2
  canvas.height = 7 + TOP + BOTTOM
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = INK_OUTLINE
  for (const [x, y] of outline(cells)) ctx.fillRect(x + 1, y + TOP, 1, 1)
  const [light, dark] = INKS[ink]
  for (const [x, y] of cells) {
    ctx.fillStyle = y < 4 ? light : dark
    ctx.fillRect(x + 1, y + TOP, 1, 1)
  }
  cache.set(key, canvas)
  return canvas
}

// `pixel` = tamanho de cada pontinho em unidades de mundo; (x, y) = meio da altura da letra
export function write(ctx, text, x, y, pixel, { align = 'left', ink = 'white', alpha = 1 } = {}) {
  const img = sprite(String(text), ink)
  const width = img.width * pixel
  const left = align === 'center' ? x - width / 2 : align === 'right' ? x - width : x
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.drawImage(img, left, y - (TOP + 3.5) * pixel, width, img.height * pixel)
  ctx.restore()
  return width
}
