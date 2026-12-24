// Efeitos sintetizados na hora pelo Web Audio. Só o rugido e a trilha são arquivos (ver assets/audio/CREDITOS.md).
import roarUrl from './assets/audio/rugido.mp3'
import musicUrl from './assets/audio/trilha.ogg'

const MASTER = 0.8
const ROAR_SECONDS = 2.2

// a gravação é longa: acha o trecho mais forte dela, que é o rugido
function loudest(buffer, seconds) {
  const data = buffer.getChannelData(0)
  const block = Math.floor(buffer.sampleRate / 10)
  const power = []
  for (let i = 0; i + block <= data.length; i += block) {
    let sum = 0
    for (let j = i; j < i + block; j++) sum += data[j] * data[j]
    power.push(sum)
  }
  const size = Math.min(power.length, Math.round(seconds * 10))
  let best = 0
  let bestSum = -1
  let sum = 0
  power.forEach((value, i) => {
    sum += value - (power[i - size] || 0)
    if (i >= size - 1 && sum > bestSum) [bestSum, best] = [sum, i - size + 1]
  })
  return best / 10
}

// a gravação vem muito baixa: quanto amplificar pra o pico do trecho chegar ao máximo
function boost(buffer, start, seconds) {
  const data = buffer.getChannelData(0)
  const from = Math.floor(start * buffer.sampleRate)
  const to = Math.min(data.length, from + Math.floor(seconds * buffer.sampleRate))
  let peak = 0
  for (let i = from; i < to; i++) peak = Math.max(peak, Math.abs(data[i]))
  return peak ? Math.min(10, 1 / peak) : 1
}

// intervalo mínimo (s) entre dois iguais: tiro e abate vêm em rajada e virariam um ruído só
const GAPS = {
  shot: 0.11,
  hit: 0.07,
  kill: 0.06,
  star: 0.06,
  boom: 0.12,
  shatter: 0.1,
  spawn_duende: 0.5,
  spawn_quebranozes: 0.5,
  spawn_bola: 0.5,
  spawn_pisca: 0.5,
  spawn_rasguinho: 0.5,
  move: 0.04,
}

// Cada som é uma receita: `tone` é um oscilador que pode deslizar de uma nota a outra e
// `noise` é um chiado filtrado (estouros, sopros, vidro).
function recipes(tone, noise) {
  const run = (notes, step, options) => notes.forEach((f, i) => tone(f, f, step * 1.8, { ...options, delay: i * step }))
  const jingle = (delay, volume) => {
    for (let i = 0; i < 4; i++) {
      noise(0.07, { type: 'highpass', from: 6500, volume, delay: delay + i * 0.09 })
      tone(2637, 2637, 0.09, { type: 'sine', volume: volume * 0.6, delay: delay + i * 0.09 })
    }
  }

  return {
    // herói
    shot: () => {
      tone(760, 210, 0.09, { type: 'square', volume: 0.09 })
      noise(0.05, { type: 'highpass', from: 2400, volume: 0.12 })
    },
    dash: () => noise(0.24, { type: 'bandpass', from: 500, to: 3600, volume: 0.45 }),
    hurt: () => {
      tone(220, 70, 0.3, { type: 'sawtooth', volume: 0.34 })
      noise(0.16, { type: 'lowpass', from: 900, volume: 0.4 })
    },
    heartbeat: () => {
      tone(80, 45, 0.14, { volume: 0.5 })
      tone(70, 40, 0.14, { volume: 0.35, delay: 0.18 })
    },
    revive: () => run([392, 523, 659, 784, 1047], 0.07, { type: 'triangle', volume: 0.3 }),
    dead: () => run([392, 330, 262, 196], 0.17, { type: 'triangle', volume: 0.34 }),

    // inimigos aparecendo, um jeito pra cada tipo
    spawn_duende: () => {
      tone(620, 990, 0.09, { type: 'square', volume: 0.1 })
      tone(830, 1320, 0.1, { type: 'square', volume: 0.1, delay: 0.1 })
    },
    spawn_quebranozes: () => {
      for (let i = 0; i < 3; i++) noise(0.04, { type: 'bandpass', from: 1500, volume: 0.45, delay: i * 0.07 })
      tone(150, 110, 0.2, { type: 'square', volume: 0.12 })
    },
    spawn_bola: () => {
      tone(1568, 1568, 0.25, { volume: 0.16 })
      tone(2093, 2093, 0.3, { volume: 0.12, delay: 0.06 })
    },
    spawn_pisca: () => {
      for (let i = 0; i < 4; i++) tone(i % 2 ? 480 : 960, i % 2 ? 480 : 960, 0.05, { type: 'sawtooth', volume: 0.1, delay: i * 0.05 })
    },
    spawn_rasguinho: () => noise(0.22, { type: 'bandpass', from: 4200, to: 900, volume: 0.35 }),

    // combate
    hit: () => tone(330, 160, 0.06, { type: 'triangle', volume: 0.16 }),
    kill: () => {
      tone(420, 90, 0.13, { type: 'square', volume: 0.13 })
      noise(0.11, { type: 'lowpass', from: 2200, to: 400, volume: 0.3 })
    },
    boom: () => {
      noise(0.3, { type: 'lowpass', from: 1400, to: 120, volume: 0.45 })
      tone(120, 40, 0.28, { volume: 0.35 })
    },
    shatter: () => {
      noise(0.2, { type: 'highpass', from: 5000, volume: 0.3 })
      tone(2300, 1500, 0.14, { type: 'triangle', volume: 0.12 })
    },

    // chefes
    boss: () => {
      run([196, 185, 175], 0.22, { type: 'sawtooth', volume: 0.3 })
      noise(0.9, { type: 'lowpass', from: 90, to: 500, volume: 0.6 })
    },
    warn: () => {
      tone(880, 880, 0.09, { type: 'square', volume: 0.16 })
      tone(880, 880, 0.09, { type: 'square', volume: 0.16, delay: 0.14 })
    },
    bossAttack: () => {
      tone(300, 80, 0.22, { type: 'sawtooth', volume: 0.22 })
      noise(0.22, { type: 'bandpass', from: 1800, to: 300, volume: 0.35 })
    },
    evolve: () => {
      tone(70, 420, 0.8, { type: 'sawtooth', volume: 0.3 })
      run([175, 233, 311, 415], 0.14, { type: 'sawtooth', volume: 0.22 })
    },
    bossDown: () => {
      noise(0.6, { type: 'lowpass', from: 2000, to: 100, volume: 0.5 })
      run([523, 659, 784, 1047], 0.09, { type: 'triangle', volume: 0.32 })
    },

    // itens e poderes
    star: () => {
      tone(1319, 1319, 0.06, { type: 'triangle', volume: 0.17 })
      tone(1976, 1976, 0.11, { type: 'triangle', volume: 0.14, delay: 0.05 })
    },
    freeze: () => {
      noise(0.8, { type: 'highpass', from: 3000, to: 8000, volume: 0.25 })
      run([1568, 1319, 1047, 784], 0.09, { volume: 0.22 })
    },
    sleigh: () => {
      noise(0.7, { type: 'bandpass', from: 300, to: 2200, volume: 0.3 })
      jingle(0, 0.2)
    },

    // ondas, loja e menus
    wave: () => {
      jingle(0, 0.16)
      tone(659, 659, 0.14, { type: 'triangle', volume: 0.3 })
      tone(988, 988, 0.24, { type: 'triangle', volume: 0.3, delay: 0.12 })
    },
    cleared: () => {
      run([659, 784, 988, 1319], 0.09, { type: 'triangle', volume: 0.3 })
      jingle(0.3, 0.14)
    },
    victory: () => {
      run([523, 659, 784, 1047, 784, 1047, 1319], 0.12, { type: 'triangle', volume: 0.32 })
      jingle(0.5, 0.18)
      jingle(0.95, 0.14)
    },
    shop: () => {
      jingle(0, 0.14)
      run([784, 1047], 0.08, { type: 'triangle', volume: 0.24 })
    },
    tick: () => tone(1000, 1000, 0.04, { type: 'square', volume: 0.12 }),
    buy: () => {
      tone(880, 880, 0.08, { type: 'square', volume: 0.14 })
      tone(1760, 1760, 0.16, { type: 'square', volume: 0.12, delay: 0.07 })
    },
    deny: () => tone(170, 110, 0.2, { type: 'square', volume: 0.2 }),
    move: () => tone(700, 760, 0.04, { volume: 0.14 }),
    select: () => tone(520, 1040, 0.09, { type: 'triangle', volume: 0.24 }),
    pause: () => run([659, 440], 0.08, { type: 'triangle', volume: 0.24 }),
    resume: () => run([440, 659], 0.08, { type: 'triangle', volume: 0.24 }),
  }
}

export function createSounds(enabledRef) {
  let ctx = null
  let out = null
  let hiss = null
  let roar = null // { buffer, start }
  let music = null
  const last = {}

  function open() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)()
      // o compressor segura o volume quando vários sons caem juntos
      out = ctx.createGain()
      out.gain.value = MASTER
      const limiter = ctx.createDynamicsCompressor()
      out.connect(limiter)
      limiter.connect(ctx.destination)
      hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = hiss.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      loadRoar(ctx)
    }
    if (ctx.state === 'suspended') ctx.resume()
  }

  async function loadRoar(context) {
    try {
      const file = await (await fetch(roarUrl)).arrayBuffer()
      const buffer = await context.decodeAudioData(file)
      const start = loudest(buffer, ROAR_SECONDS)
      roar = { buffer, start, level: boost(buffer, start, ROAR_SECONDS) }
    } catch (err) {
      // sem o arquivo, o chefe entra só com o estrondo sintetizado
    }
  }

  function playRoar() {
    if (!roar) return
    const t0 = ctx.currentTime
    const source = ctx.createBufferSource()
    source.buffer = roar.buffer
    source.playbackRate.value = 0.85 // um pouco mais grave: bicho maior
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, t0)
    gain.gain.exponentialRampToValueAtTime(roar.level, t0 + 0.08)
    gain.gain.setValueAtTime(roar.level, t0 + ROAR_SECONDS - 0.5)
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + ROAR_SECONDS)
    source.connect(gain)
    gain.connect(out)
    source.start(t0, roar.start)
    source.stop(t0 + ROAR_SECONDS + 0.05)
  }

  function envelope(t0, duration, volume) {
    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.001, t0)
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration)
    gain.connect(out)
    return gain
  }

  function tone(from, to, duration, { type = 'sine', delay = 0, volume = 0.2 } = {}) {
    const t0 = ctx.currentTime + delay
    const osc = ctx.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(from, t0)
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t0 + duration)
    osc.connect(envelope(t0, duration, volume))
    osc.start(t0)
    osc.stop(t0 + duration + 0.02)
  }

  function noise(duration, { type = 'lowpass', from = 1000, to = from, delay = 0, volume = 0.2 } = {}) {
    const t0 = ctx.currentTime + delay
    const source = ctx.createBufferSource()
    source.buffer = hiss
    const filter = ctx.createBiquadFilter()
    filter.type = type
    filter.frequency.setValueAtTime(from, t0)
    if (to !== from) filter.frequency.exponentialRampToValueAtTime(to, t0 + duration)
    source.connect(filter)
    filter.connect(envelope(t0, duration, volume))
    source.start(t0, Math.random() * 0.05)
    source.stop(t0 + duration + 0.02)
  }

  const sounds = recipes(tone, noise)
  // chefe entra rugindo; as notas sintetizadas só tocam se a gravação não carregou
  for (const name of ['boss', 'evolve']) {
    const fallback = sounds[name]
    sounds[name] = () => {
      if (!roar) return fallback()
      playRoar()
      noise(1.2, { type: 'lowpass', from: 90, to: 350, volume: 0.35 })
    }
  }

  return {
    // o navegador só libera áudio depois de um toque, clique ou tecla
    unlock() {
      if (!enabledRef.value) return
      try {
        open()
      } catch (err) {
        // sem áudio: o jogo segue normal
      }
    },
    play(name) {
      if (!enabledRef.value || !sounds[name]) return
      try {
        open()
        // aba sem permissão de áudio: não acumula sons pra tocar todos de uma vez depois
        if (ctx.state !== 'running') return
        if (ctx.currentTime - (last[name] ?? -9) < (GAPS[name] || 0)) return
        last[name] = ctx.currentTime
        sounds[name]()
      } catch (err) {
        // sem áudio: o jogo segue normal
      }
    },
    // trilha de fundo: volume 0 para; ela continua de onde estava
    music(volume) {
      if (!enabledRef.value || !volume) return music?.pause()
      music = music || Object.assign(new Audio(musicUrl), { loop: true })
      music.volume = volume
      // sem permissão de áudio ainda: o próximo toque ou tecla tenta de novo
      if (music.paused) music.play()?.catch(() => {})
    },
    close() {
      music?.pause()
      music = null
      ctx?.close().catch(() => {})
      ctx = null
    },
  }
}
