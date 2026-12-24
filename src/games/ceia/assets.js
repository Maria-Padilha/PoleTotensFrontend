// Carrega toda a arte antes de o jogo começar, pra nada aparecer pela metade no meio da onda.
const files = require.context('./assets', true, /\.(png|svg)$/)

const URLS = {}
for (const path of files.keys()) {
  const name = path.split('/').pop().replace(/\.(png|svg)$/, '')
  URLS[name] = files(path)
}

export function assetUrl(name) {
  return URLS[name] || ''
}

let cache = null

function loadImage(name, url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve([name, image])
    image.onerror = () => reject(new Error(`Falha ao carregar ${name}`))
    image.src = url
  })
}

// silhueta branca do sprite, usada pra piscar quando leva dano
function silhouette(image) {
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  return canvas
}

export function loadAssets() {
  if (cache) return cache
  cache = Promise.all(Object.entries(URLS).map(([name, url]) => loadImage(name, url)))
    .then((entries) => {
      const images = Object.fromEntries(entries)
      const white = {}
      for (const [name, image] of Object.entries(images)) {
        if (/_(parado|andar_1|andar_2|preparar|atacar)$/.test(name)) white[name] = silhouette(image)
      }
      return { images, white }
    })
    .catch((error) => {
      cache = null // deixa tentar de novo
      throw error
    })
  return cache
}
