<template>
  <div class="game-typo relative min-h-screen overflow-hidden" :style="containerStyle">
    <img
      v-if="config.logo_url && !isPlaying"
      :src="config.logo_url"
      alt="Logo"
      class="absolute left-6 top-6 z-10 h-14 object-contain sm:left-10 sm:top-10 sm:h-20"
    />

    <!-- tela inicial -->
    <div
      v-if="phase === 'start'"
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center"
      :style="phasePadding"
    >
      <div
        v-if="!config.logo_url"
        class="mb-6 flex h-28 w-28 items-center justify-center rounded-full shadow-lg sm:mb-10 sm:h-48 sm:w-48"
        :class="isDarkTheme ? 'border border-white/10 bg-primary-900/70' : 'bg-white/90'"
      >
        <component :is="startIconComponent || Cherry" :size="100" :style="{ color: iconColor }" />
      </div>

      <h1
        class="font-elegant text-5xl font-bold leading-[1.05] tracking-tight sm:text-9xl"
        :style="hudTextStyle"
      >
        <HighlightedText :text="title" :color="accentColor" />
      </h1>
      <h2
        v-if="config.headline"
        class="font-elegant mt-2 text-4xl font-bold leading-[1.05] tracking-tight sm:text-8xl"
        :style="hudTextStyle"
      >
        <HighlightedText :text="config.headline" :color="accentColor" />
      </h2>
      <p
        v-if="config.subtitle"
        class="font-elegant mt-5 w-[70%] text-3xl italic tracking-wide sm:text-5xl"
        :style="hudSubTextStyle"
      >
        <HighlightedText :text="config.subtitle" :color="accentColor" />
      </p>

      <button
        class="mt-7 sm:mt-9 rounded-2xl border px-10 sm:px-16 py-5 sm:py-8 text-2xl font-bold tracking-wide text-white transition-transform active:scale-95 sm:text-4xl"
        :style="buttonStyle"
        @click="begin"
      >
        <HighlightedText :text="startButtonText" variant="underline" />
      </button>
      <p
        class="mt-5 flex items-center gap-2 text-base opacity-70 sm:text-lg"
        :style="hudSubTextStyle"
      >
        <Hand :size="18" class="shrink-0" />
        <HighlightedText :text="hintText" :color="accentColor" />
      </p>
      <p class="mt-3 text-base font-semibold opacity-70 sm:text-lg" :style="hudSubTextStyle">
        {{ settings.duration }} segundos · combo a partir de {{ COMBO_MIN }} frutas num só corte
      </p>
    </div>

    <!-- jogando: o canvas ocupa a tela toda; o placar fica por cima sem bloquear o toque -->
    <div v-else-if="isPlaying" class="absolute inset-0 z-10">
      <!-- vinheta: escurece as bordas e dá profundidade às frutas em qualquer fundo -->
      <div
        class="pointer-events-none absolute inset-0"
        style="
          background: radial-gradient(ellipse at center, transparent 50%, rgba(0, 0, 0, 0.38) 100%);
        "
      />
      <div ref="stageRef" class="absolute inset-0">
        <canvas
          ref="canvasRef"
          class="block h-full w-full"
          style="touch-action: none"
          @pointerdown.prevent="onPointerDown"
          @pointermove.prevent="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @pointerleave="onPointerUp"
        />
      </div>

      <div class="pointer-events-none absolute inset-x-0 top-0 px-6 sm:px-12" :style="phasePadding">
        <GameHud :icon="Cherry" :label="title" :accent-color="accentColor" :dark="isDarkTheme" hide-label-on-mobile>
          <div class="flex items-center gap-3">
            <div
              class="flex items-center gap-2 rounded-full border-[1.5px] px-3.5 py-2.5 backdrop-blur sm:px-5 sm:py-3"
              :class="timeLeft <= 10 && phase === 'playing' ? 'cf-urgent' : ''"
              :style="timeLeft <= 10 && phase === 'playing' ? urgentChipStyle : chipStyle"
            >
              <Timer :size="24" class="shrink-0" />
              <span class="text-2xl font-extrabold tabular-nums sm:text-3xl">{{ clockText }}</span>
            </div>
            <div
              class="flex items-center gap-2 rounded-full border-[1.5px] px-3.5 py-2.5 backdrop-blur sm:px-5 sm:py-3"
              :style="chipStyle"
            >
              <Star :size="24" class="shrink-0 fill-current" :style="{ color: iconColor }" />
              <span
                :key="scorePulse"
                class="cf-score text-2xl font-extrabold tabular-nums sm:text-3xl"
                >{{ score }}</span
              >
            </div>
          </div>
        </GameHud>
      </div>

      <div
        v-if="phase === 'countdown'"
        class="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
      >
        <span
          :key="countdown"
          class="cf-count font-elegant text-[11rem] font-extrabold leading-none sm:text-[16rem]"
          :style="countStyle"
        >
          {{ countdown }}
        </span>
        <p class="mt-6 text-2xl font-bold sm:text-3xl" :style="hudTextStyle">Prepare o dedo!</p>
      </div>
    </div>

    <!-- resultado -->
    <div
      v-else
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-12 text-center"
      :style="phasePadding"
    >
      <div
        class="relative w-full max-w-2xl rounded-[2.5rem] p-6 pt-12 shadow-2xl backdrop-blur sm:p-12 sm:pt-16"
        :class="cardSurfaceClass"
      >
        <div
          class="absolute -top-9 left-1/2 flex h-20 w-20 -translate-x-1/2 items-center justify-center rounded-full shadow-md"
          :class="cardSurfaceClass"
        >
          <Trophy :size="36" :style="{ color: iconColor }" />
        </div>

        <p class="text-xs font-bold uppercase tracking-[0.3em] sm:text-sm" :class="cardMutedClass">
          {{ endedByBomb ? 'Explodiu!' : 'Seu resultado' }}
        </p>
        <p class="font-elegant mt-3 text-7xl font-bold sm:text-8xl" :style="{ color: accentColor }">
          {{ score }}<span class="ml-3 text-3xl sm:text-4xl" :class="cardMutedClass">pontos</span>
        </p>

        <div class="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          <div class="rounded-2xl p-4" :class="isDarkTheme ? 'bg-white/10' : 'bg-black/5'">
            <p class="text-xs font-semibold uppercase sm:text-sm" :class="cardMutedClass">Frutas</p>
            <p
              class="font-elegant mt-1 text-4xl font-bold tabular-nums sm:text-5xl"
              :class="cardTextClass"
            >
              {{ fruitsCut }}
            </p>
          </div>
          <div class="rounded-2xl p-4" :class="isDarkTheme ? 'bg-white/10' : 'bg-black/5'">
            <p class="text-xs font-semibold uppercase sm:text-sm" :class="cardMutedClass">
              Maior combo
            </p>
            <p
              class="font-elegant mt-1 text-4xl font-bold tabular-nums sm:text-5xl"
              :class="cardTextClass"
            >
              {{ bestCombo ? `${bestCombo}x` : '–' }}
            </p>
          </div>
          <div class="rounded-2xl p-4" :class="isDarkTheme ? 'bg-white/10' : 'bg-black/5'">
            <p class="text-xs font-semibold uppercase sm:text-sm" :class="cardMutedClass">Bombas</p>
            <p
              class="font-elegant mt-1 text-4xl font-bold tabular-nums sm:text-5xl"
              :class="cardTextClass"
            >
              {{ bombsHit }}
            </p>
          </div>
        </div>
      </div>

      <p class="font-elegant mt-6 sm:mt-10 w-[80%] text-2xl font-bold sm:text-5xl" :style="hudTextStyle">
        <HighlightedText :text="resultMessage" :color="accentColor" />
      </p>

      <div class="mt-6 sm:mt-10 flex w-full max-w-xl flex-col items-stretch gap-3 sm:gap-5">
        <button
          class="inline-flex items-center justify-center gap-3 sm:gap-4 rounded-2xl px-8 sm:px-14 py-5 sm:py-8 text-xl font-extrabold text-white shadow-xl transition-transform active:scale-[0.98] sm:text-4xl"
          :style="{ backgroundColor: accentColor }"
          @click="restart"
        >
          <RotateCcw :size="36" /> Jogar novamente
        </button>
        <button
          class="inline-flex items-center justify-center gap-3 sm:gap-4 rounded-2xl border-2 px-8 sm:px-14 py-4 sm:py-6 text-lg font-extrabold shadow-lg transition-transform active:scale-[0.98] sm:text-3xl"
          :style="outlineButtonStyle"
          @click="backToStart"
        >
          <Home :size="30" /> Voltar ao início
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onUnmounted } from 'vue'
import { Cherry, Hand, Timer, Star, Trophy, RotateCcw, Home } from '@lucide/vue'
import HighlightedText from '@/components/HighlightedText.vue'
import GameHud from '@/components/GameHud.vue'
import { useGameTheme } from '@/composables/useGameTheme'
import { useBeeps } from '../useBeeps'
import { FRUIT_TYPES, GIFT_TYPES, drawFruit, drawFruitHalf, drawBomb, fuseTip } from './fruitArt'

const props = defineProps({
  title: { type: String, default: 'Corta Frutas' },
  config: { type: Object, default: () => ({}) },
  topInset: { type: Number, default: 0 },
  publicToken: { type: String, default: '' },
})

const emit = defineEmits(['finished', 'restarted', 'back-to-start', 'busy'])

const phasePadding = computed(() => ({ paddingTop: `${props.topInset}px` }))

const {
  accentColor,
  iconColor,
  soundEnabled,
  isDarkTheme,
  hudTextStyle,
  hudSubTextStyle,
  cardSurfaceClass,
  cardTextClass,
  cardMutedClass,
  containerStyle,
  startButtonText,
  startIconComponent,
  buttonStyle,
  outlineButtonStyle,
} = useGameTheme(props)

const { beep } = useBeeps(soundEnabled)

// ---- regras ----------------------------------------------------------------
const FRUIT_POINTS = 10
const COMBO_MIN = 3 // frutas num mesmo corte pra valer combo
const COMBO_WINDOW = 0.28 // s entre um corte e outro pra contar no mesmo combo
const BOMB_PENALTY = 50
const BOMB_TIME_PENALTY = 5 // s de tempo que cada bomba cortada tira
const COUNTDOWN_SECONDS = 3
const NO_BOMB_START = 3 // s iniciais sem bomba
const WIN_SCORE = 300
const TRAIL_LIFE = 0.14 // s que o rastro da lâmina fica na tela
const MIN_SLICE_PX = 3 // movimento mínimo do dedo pra cortar (tocar parado não corta)

const settings = computed(() => {
  const f = props.config?.fruit || {}
  const duration = [30, 45, 60, 90].includes(Number(f.duration)) ? Number(f.duration) : 60
  const bombs = ['off', 'penalty', 'end'].includes(f.bombs) ? f.bombs : 'penalty'
  const speed = Math.min(1.6, Math.max(0.7, Number(f.speed) || 1))
  return { duration, bombs, speed }
})

const hintText = computed(() => {
  if (props.config?.start_hint) return props.config.start_hint
  if (settings.value.bombs === 'off') return 'Deslize o dedo para cortar o máximo de frutas'
  if (settings.value.bombs === 'end')
    return 'Deslize o dedo para cortar as frutas — se cortar uma bomba, acabou!'
  return `Deslize o dedo para cortar as frutas — cada bomba tira ${BOMB_PENALTY} pontos e ${BOMB_TIME_PENALTY} segundos`
})

// ---- estado reativo (só o que aparece no HUD/resultado) ---------------------
const phase = ref('start') // start | countdown | playing | ending | result
const score = ref(0)
const scorePulse = ref(0)
const timeLeft = ref(0)
const countdown = ref(COUNTDOWN_SECONDS)
const fruitsCut = ref(0)
const bestCombo = ref(0)
const bombsHit = ref(0)
const endedByBomb = ref(false)

const isPlaying = computed(() => ['countdown', 'playing', 'ending'].includes(phase.value))
const clockText = computed(() => {
  const s = Math.max(0, timeLeft.value)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
})

const chipStyle = computed(() =>
  isDarkTheme.value
    ? {
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderColor: 'rgba(255,255,255,0.26)',
        color: '#ffffff',
      }
    : {
        backgroundColor: 'rgba(255,255,255,0.82)',
        borderColor: 'rgba(255,255,255,0.95)',
        color: '#2b2b2b',
      },
)
const urgentChipStyle = { backgroundColor: '#ef4444', borderColor: '#fecaca', color: '#ffffff' }
const countStyle = computed(() => ({
  color: accentColor.value,
  textShadow: '0 8px 40px rgba(0,0,0,0.35)',
}))

const resultMessage = computed(() => {
  if (endedByBomb.value) return 'Cortou a bomba! Tenta de novo sem encostar nela.'
  if (score.value >= 900) return 'Mestre ninja! Ninguém segura essa lâmina.'
  if (score.value >= 600) return 'Que corte afiado! Mandou muito bem.'
  if (score.value >= WIN_SCORE) return 'Muito bom! Dá pra ir ainda mais longe.'
  if (score.value > 0) return 'Boa! Bora cortar mais frutas?'
  return 'Não foi dessa vez… tenta de novo!'
})

// ---- motor do jogo (fora da reatividade, roda a cada frame) -----------------
const canvasRef = ref(null)
const stageRef = ref(null)
let ctx = null
let W = 0
let H = 0
let dpr = 1
let resizeObserver = null
let rafId = null
let lastFrame = 0
let clock = 0 // s desde o início da rodada (contagem inclusa)
let playTime = 0 // s jogados (sem a contagem)
let countdownLeft = 0
let spawnTimer = 0
let endTimer = 0
let nextId = 1

let objects = [] // frutas e bombas inteiras
let halves = [] // metades de frutas cortadas
let particles = [] // suco, faíscas, fumaça
let splats = [] // manchas de suco no fundo
let texts = [] // "COMBO 4x", "-50" ...
let spawnQueue = [] // lançamentos agendados de uma leva
const pointers = new Map() // dedo -> { x, y, points: [{x, y, t}] }
let fadingTrails = [] // rastro de dedos que já saíram da tela
let flash = 0
let shake = 0
const combo = { count: 0, last: -1, x: 0, y: 0 }

const rand = (a, b) => a + Math.random() * (b - a)
const gravity = () => H * 1.15

function baseRadius() {
  return Math.max(34, Math.min(92, Math.min(W, H) * 0.068))
}

function resizeCanvas() {
  const canvas = canvasRef.value
  const stage = stageRef.value
  if (!canvas || !stage) return
  const rect = stage.getBoundingClientRect()
  dpr = Math.min(2, window.devicePixelRatio || 1)
  W = Math.max(1, rect.width)
  H = Math.max(1, rect.height)
  canvas.width = Math.round(W * dpr)
  canvas.height = Math.round(H * dpr)
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function resetWorld() {
  objects = []
  halves = []
  particles = []
  splats = []
  texts = []
  spawnQueue = []
  fadingTrails = []
  pointers.clear()
  flash = 0
  shake = 0
  combo.count = 0
  combo.last = -1
  clock = 0
  playTime = 0
  endTimer = 0
}

async function begin() {
  stopLoop()
  resetWorld()
  score.value = 0
  fruitsCut.value = 0
  bestCombo.value = 0
  bombsHit.value = 0
  endedByBomb.value = false
  timeLeft.value = settings.value.duration
  countdownLeft = COUNTDOWN_SECONDS
  countdown.value = COUNTDOWN_SECONDS
  phase.value = 'countdown'
  beep(660, 0.12, { type: 'triangle' })

  await nextTick()
  resizeCanvas()
  resizeObserver?.disconnect()
  if (window.ResizeObserver && stageRef.value) {
    resizeObserver = new ResizeObserver(resizeCanvas)
    resizeObserver.observe(stageRef.value)
  }
  lastFrame = performance.now()
  rafId = requestAnimationFrame(frame)
}

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000))
  lastFrame = now
  if (ctx) {
    update(dt)
    draw()
  }
  if (phase.value === 'countdown' || phase.value === 'playing' || phase.value === 'ending') {
    rafId = requestAnimationFrame(frame)
  }
}

function stopLoop() {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
}

// ---- lógica por frame ---------------------------------------------------------
function update(dt) {
  clock += dt

  if (phase.value === 'countdown') {
    countdownLeft -= dt
    const shown = Math.max(1, Math.ceil(countdownLeft))
    if (shown !== countdown.value && countdownLeft > 0) {
      countdown.value = shown
      beep(660, 0.12, { type: 'triangle' })
    }
    if (countdownLeft <= 0) {
      phase.value = 'playing'
      spawnTimer = 0.35
      beep(990, 0.22, { type: 'triangle' })
    }
  } else if (phase.value === 'playing') {
    playTime += dt
    const left = Math.max(0, Math.ceil(settings.value.duration - playTime))
    if (left !== timeLeft.value) {
      timeLeft.value = left
      if (left <= 5 && left > 0) beep(880, 0.08, { type: 'square', volume: 0.18 })
    }
    if (playTime >= settings.value.duration) {
      endRound(false)
    } else {
      spawnTimer -= dt
      if (spawnTimer <= 0) spawnWave()
    }
  } else if (phase.value === 'ending') {
    endTimer += dt
    if (endTimer >= (endedByBomb.value ? 1.9 : 1.6)) {
      finish()
      return
    }
  }

  // lançamentos agendados (só enquanto o tempo corre)
  if (phase.value === 'playing' && spawnQueue.length) {
    const due = spawnQueue.filter((s) => s.at <= clock)
    if (due.length) {
      spawnQueue = spawnQueue.filter((s) => s.at > clock)
      due.forEach((s) => launch(s.bomb))
    }
  }

  // física: a velocidade escolhida no painel acelera a "câmera lenta" do mundo
  const step = dt * settings.value.speed
  const g = gravity()
  for (const o of objects) {
    o.vy += g * step
    o.x += o.vx * step
    o.y += o.vy * step
    o.rot += o.spin * step
    if (o.bomb && Math.random() < 0.6) emitFuseSpark(o)
  }
  objects = objects.filter((o) => !(o.vy > 0 && o.y - o.r > H + 20))

  for (const h of halves) {
    h.vy += g * step
    h.x += h.vx * step
    h.y += h.vy * step
    h.rot += h.spin * step
  }
  halves = halves.filter((h) => h.y - h.r < H + 40)

  for (const p of particles) {
    p.life -= dt
    p.vy += g * p.gravity * step
    p.vx *= 1 - 0.8 * dt
    p.x += p.vx * step
    p.y += p.vy * step
  }
  particles = particles.filter((p) => p.life > 0)

  for (const s of splats) s.life -= dt
  splats = splats.filter((s) => s.life > 0)

  for (const t of texts) {
    t.life -= dt
    t.y -= 50 * dt
  }
  texts = texts.filter((t) => t.life > 0)

  for (const p of pointers.values()) p.points = p.points.filter((pt) => clock - pt.t < TRAIL_LIFE)
  fadingTrails = fadingTrails.filter((tr) => {
    tr.points = tr.points.filter((pt) => clock - pt.t < TRAIL_LIFE)
    return tr.points.length > 1
  })

  if (combo.count && clock - combo.last > COMBO_WINDOW) closeCombo()

  flash = Math.max(0, flash - dt * 1.8)
  shake = Math.max(0, shake - dt)
}

// uma leva de frutas: começa calma e vai apertando até o fim do tempo
function spawnWave() {
  const p = Math.min(1, playTime / settings.value.duration)
  const count = 1 + Math.floor(Math.random() * (1.6 + p * 3))
  const bombsAllowed = settings.value.bombs !== 'off' && playTime > NO_BOMB_START
  let bombUsed = false
  for (let i = 0; i < count; i++) {
    const bomb = bombsAllowed && !bombUsed && Math.random() < 0.1 + p * 0.12
    if (bomb) bombUsed = true
    spawnQueue.push({ at: clock + i * rand(0.1, 0.22), bomb })
  }
  spawnTimer = (1.3 - p * 0.55) * rand(0.85, 1.15)
}

function launch(bomb) {
  // temática de Natal: presentes no lugar das frutas
  const pool = props.config?.festive_theme === 'natal' ? GIFT_TYPES : FRUIT_TYPES
  const type = bomb ? null : pool[Math.floor(Math.random() * pool.length)]
  const r = baseRadius() * (bomb ? 0.92 : type.scale)
  const x = W * rand(0.14, 0.86)
  const startY = H + r
  const apex = H * rand(0.14, 0.42) // altura onde a fruta para de subir
  const g = gravity()
  const vy = -Math.sqrt(2 * g * (startY - apex))
  const flight = (-vy / g) * 2
  const targetX = W * rand(0.25, 0.75)
  objects.push({
    id: nextId++,
    bomb,
    type,
    x,
    y: startY,
    vx: (targetX - x) / flight,
    vy,
    r,
    rot: rand(0, Math.PI * 2),
    spin: rand(-3, 3),
    seed: Math.random(),
  })
  if (!bomb) beep(rand(260, 340), 0.05, { type: 'sine', volume: 0.08 })
}

function endRound(byBomb) {
  if (phase.value !== 'playing') return
  closeCombo()
  endedByBomb.value = byBomb
  spawnQueue = []
  phase.value = 'ending'
  endTimer = 0
  timeLeft.value = byBomb ? timeLeft.value : 0
  pointers.clear()
  addText(
    byBomb ? 'BOOM!' : 'TEMPO!',
    W / 2,
    H * 0.45,
    byBomb ? '#ef4444' : '#ffffff',
    Math.min(140, W * 0.16),
    1.6,
  )
  if (!byBomb) {
    beep(784, 0.18, { type: 'triangle' })
    beep(523, 0.35, { type: 'triangle', delay: 0.16 })
  }
}

function finish() {
  stopLoop()
  resizeObserver?.disconnect()
  phase.value = 'result'
  if (score.value >= WIN_SCORE) beep(1047, 0.4, { type: 'triangle' })
  emit('finished', {
    score: score.value,
    maxScore: null,
    won: score.value >= WIN_SCORE,
  })
}

function restart() {
  emit('restarted')
  begin()
}

function backToStart() {
  stopLoop()
  phase.value = 'start'
  emit('back-to-start')
}

// ---- cortes -------------------------------------------------------------------
function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const len2 = dx * dx + dy * dy
  const t = len2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2)) : 0
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

function slice(ax, ay, bx, by) {
  if (Math.hypot(bx - ax, by - ay) < MIN_SLICE_PX) return
  const angle = Math.atan2(by - ay, bx - ax)
  const hit = objects.filter(
    (o) => distToSegment(o.x, o.y, ax, ay, bx, by) <= o.r * (o.type?.hitScale || 1),
  )
  if (!hit.length) return
  const ids = new Set(hit.map((o) => o.id))
  objects = objects.filter((o) => !ids.has(o.id))
  for (const o of hit) {
    if (o.bomb) hitBomb(o)
    else cutFruit(o, angle)
    if (phase.value !== 'playing') break
  }
}

function cutFruit(o, angle) {
  fruitsCut.value += 1
  addScore(FRUIT_POINTS)

  // as duas metades se afastam perpendicularmente ao corte
  const nx = -Math.sin(angle)
  const ny = Math.cos(angle)
  const push = o.r * 2.6
  for (const side of [-1, 1]) {
    halves.push({
      type: o.type,
      r: o.r,
      seed: o.seed,
      side,
      x: o.x + nx * side * o.r * 0.08,
      y: o.y + ny * side * o.r * 0.08,
      vx: o.vx + nx * side * push + Math.cos(angle) * o.r,
      vy: Math.min(o.vy, 0) * 0.35 + ny * side * push - o.r * 1.5,
      rot: angle,
      spin: side * rand(1.5, 3.5),
    })
  }

  // suco
  for (let i = 0; i < 18; i++) {
    const a = angle + rand(-1.2, 1.2) + (Math.random() < 0.5 ? Math.PI : 0)
    const sp = rand(0.6, 3.2) * o.r
    particles.push({
      x: o.x,
      y: o.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - o.r,
      size: rand(0.05, 0.13) * o.r,
      color: o.type.juice,
      life: rand(0.45, 0.85),
      max: 0.85,
      gravity: 0.7,
    })
  }
  splats.push({
    x: o.x,
    y: o.y,
    color: o.type.juice,
    life: 1.6,
    max: 1.6,
    blobs: Array.from({ length: 7 }, (_, i) => ({
      dx: i === 0 ? 0 : rand(-1, 1) * o.r * 1.1,
      dy: i === 0 ? 0 : rand(-1, 1) * o.r * 1.1,
      r: i === 0 ? o.r * 0.9 : rand(0.15, 0.4) * o.r,
    })),
  })

  // combo: cortes seguidos dentro da janela contam no mesmo golpe
  if (combo.count && clock - combo.last <= COMBO_WINDOW) {
    combo.count += 1
  } else {
    closeCombo()
    combo.count = 1
  }
  combo.last = clock
  combo.x = o.x
  combo.y = o.y

  const f = rand(700, 1000) + combo.count * 60
  beep(f, 0.06, { type: 'triangle', volume: 0.22 })
  beep(f * 1.5, 0.05, { type: 'sine', delay: 0.025, volume: 0.15 })
}

function closeCombo() {
  if (combo.count >= COMBO_MIN) {
    const bonus = combo.count * FRUIT_POINTS
    addScore(bonus)
    bestCombo.value = Math.max(bestCombo.value, combo.count)
    const size = Math.min(84, Math.max(44, W * 0.07))
    const x = Math.min(W - size * 3, Math.max(size * 3, combo.x))
    const y = Math.max(size * 2.5, combo.y - size)
    addText(`COMBO ${combo.count}x`, x, y, '#facc15', size, 1.1)
    addText(`+${bonus}`, x, y + size * 0.95, '#ffffff', size * 0.7, 1.1)
    ;[784, 988, 1319, 1568]
      .slice(0, Math.min(4, combo.count - 1))
      .forEach((fr, i) => beep(fr, 0.14, { type: 'triangle', delay: i * 0.06 }))
  }
  combo.count = 0
}

function hitBomb(o) {
  bombsHit.value += 1
  flash = 1
  shake = 0.5
  for (let i = 0; i < 46; i++) {
    const a = rand(0, Math.PI * 2)
    const sp = rand(1, 6) * o.r
    particles.push({
      x: o.x,
      y: o.y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: rand(0.06, 0.2) * o.r,
      color: ['#fff3bf', '#ffd43b', '#ff922b', '#f03e3e', '#495057'][Math.floor(Math.random() * 5)],
      life: rand(0.4, 1.1),
      max: 1.1,
      gravity: 0.25,
    })
  }
  beep(90, 0.55, { type: 'sawtooth', volume: 0.35 })
  beep(55, 0.7, { type: 'square', delay: 0.05, volume: 0.25 })

  if (settings.value.bombs === 'end') {
    endRound(true)
  } else {
    closeCombo()
    const lost = Math.min(score.value, BOMB_PENALTY)
    score.value -= lost
    scorePulse.value += 1
    const textSize = Math.min(96, Math.max(52, W * 0.08))
    addText(`-${BOMB_PENALTY}`, o.x, o.y, '#ef4444', textSize, 1.1)
    // além dos pontos, a bomba come tempo de jogo: se não sobrar tempo, a rodada acaba na hora
    playTime += BOMB_TIME_PENALTY
    addText(`-${BOMB_TIME_PENALTY}s`, o.x, o.y + textSize * 1.05, '#fbbf24', textSize * 0.8, 1.1)
    if (playTime >= settings.value.duration) endRound(false)
  }
}

function emitFuseSpark(o) {
  const tip = fuseTip(o)
  particles.push({
    x: tip.x,
    y: tip.y,
    vx: rand(-1, 1) * o.r,
    vy: rand(-1.5, 0) * o.r,
    size: rand(0.04, 0.09) * o.r,
    color: Math.random() < 0.5 ? '#fff3bf' : '#ff922b',
    life: rand(0.15, 0.35),
    max: 0.35,
    gravity: 0.1,
  })
}

function addScore(points) {
  score.value += points
  scorePulse.value += 1
}

function addText(text, x, y, color, size, life) {
  texts.push({ text, x, y, color, size, life, max: life })
}

// ---- toque / mouse ------------------------------------------------------------
function localPoint(e) {
  const rect = canvasRef.value.getBoundingClientRect()
  return { x: e.clientX - rect.left, y: e.clientY - rect.top }
}

function onPointerDown(e) {
  if (!isPlaying.value || phase.value === 'ending') return
  const { x, y } = localPoint(e)
  pointers.set(e.pointerId, { x, y, points: [{ x, y, t: clock }] })
}

function onPointerMove(e) {
  const p = pointers.get(e.pointerId)
  if (!p) return
  // eventos "agrupados" deixam o rastro e o corte fiéis ao movimento rápido do dedo
  const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : []
  for (const ev of events.length ? events : [e]) {
    const { x, y } = localPoint(ev)
    if (phase.value === 'playing') slice(p.x, p.y, x, y)
    p.x = x
    p.y = y
    p.points.push({ x, y, t: clock })
  }
}

function onPointerUp(e) {
  const p = pointers.get(e.pointerId)
  if (!p) return
  if (p.points.length > 1) fadingTrails.push({ points: p.points })
  pointers.delete(e.pointerId)
}

// ---- desenho ------------------------------------------------------------------
function draw() {
  ctx.clearRect(0, 0, W, H)
  ctx.save()
  if (shake > 0) ctx.translate(rand(-1, 1) * shake * 22, rand(-1, 1) * shake * 22)

  for (const s of splats) {
    ctx.globalAlpha = 0.32 * (s.life / s.max)
    ctx.fillStyle = s.color
    for (const b of s.blobs) {
      ctx.beginPath()
      ctx.arc(s.x + b.dx, s.y + b.dy, b.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1

  for (const h of halves) drawFruitHalf(ctx, h)
  for (const o of objects) {
    if (o.bomb) drawBomb(ctx, o, clock)
    else drawFruit(ctx, o)
  }

  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.max))
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1

  for (const t of texts) {
    const age = t.max - t.life
    const pop = age < 0.15 ? 0.6 + (age / 0.15) * 0.55 : 1.15 - Math.min(0.15, (age - 0.15) * 0.6)
    ctx.save()
    ctx.globalAlpha = Math.min(1, t.life / 0.35)
    ctx.translate(t.x, t.y)
    ctx.scale(pop, pop)
    ctx.font = `900 ${t.size}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineJoin = 'round'
    ctx.lineWidth = t.size * 0.16
    ctx.strokeStyle = 'rgba(0,0,0,0.55)'
    ctx.strokeText(t.text, 0, 0)
    ctx.fillStyle = t.color
    ctx.fillText(t.text, 0, 0)
    ctx.restore()
  }
  ctx.restore()

  for (const p of pointers.values()) drawTrail(p.points)
  for (const tr of fadingTrails) drawTrail(tr.points)

  if (flash > 0) {
    ctx.fillStyle = `rgba(255,255,255,${flash * 0.75})`
    ctx.fillRect(0, 0, W, H)
  }
}

// lâmina: fina no fim, grossa na ponta, com brilho na cor do jogo
function drawTrail(points) {
  if (points.length < 2) return
  const width = Math.max(8, Math.min(18, W * 0.012))
  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.shadowColor = accentColor.value
  ctx.shadowBlur = 20
  for (let i = 1; i < points.length; i++) {
    const k = i / (points.length - 1)
    const fresh = 1 - Math.min(1, (clock - points[i].t) / TRAIL_LIFE)
    ctx.strokeStyle = `rgba(255,255,255,${0.35 + 0.65 * fresh})`
    ctx.lineWidth = 1.5 + k * width * (0.4 + 0.6 * fresh)
    ctx.beginPath()
    ctx.moveTo(points[i - 1].x, points[i - 1].y)
    ctx.lineTo(points[i].x, points[i].y)
    ctx.stroke()
  }
  ctx.restore()
}

watch(phase, (value) => {
  emit('busy', value === 'countdown' || value === 'playing' || value === 'ending')
})

onUnmounted(() => {
  stopLoop()
  resizeObserver?.disconnect()
})
</script>

<style scoped>
@keyframes cf-count {
  0% {
    opacity: 0;
    transform: scale(1.8);
  }
  30% {
    opacity: 1;
    transform: scale(1);
  }
  100% {
    opacity: 0.85;
    transform: scale(0.92);
  }
}
.cf-count {
  display: inline-block;
  animation: cf-count 0.9s ease-out forwards;
}
@keyframes cf-score {
  0% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}
.cf-score {
  display: inline-block;
  animation: cf-score 0.22s ease-out;
}
@keyframes cf-urgent {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.08);
  }
}
.cf-urgent {
  animation: cf-urgent 1s ease-in-out infinite;
}
</style>
