<template>
  <div class="game-typo relative min-h-screen overflow-hidden" :style="containerStyle">
    <!-- tela inicial -->
    <div
      v-if="phase === 'start'"
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center"
      :style="phasePadding"
    >
      <img
        v-if="config.logo_url"
        :src="config.logo_url"
        alt="Logo"
        class="mb-6 max-h-28 max-w-[55%] object-contain sm:mb-10 sm:max-h-48"
      />
      <div
        v-if="!config.logo_url && startIconComponent"
        class="mb-10 flex h-36 w-36 items-center justify-center rounded-full shadow-lg sm:h-48 sm:w-48"
        :class="isDarkTheme ? 'border border-white/10 bg-primary-900/70' : 'bg-white/90'"
      >
        <component :is="startIconComponent" :size="100" :style="{ color: iconColor }" />
      </div>
      <div
        v-else-if="!config.logo_url"
        class="mb-10 flex h-36 w-36 items-center justify-center rounded-full shadow-lg sm:h-48 sm:w-48"
        :class="isDarkTheme ? 'border border-white/10 bg-primary-900/70' : 'bg-white/90'"
      >
        <Drama :size="100" :style="{ color: iconColor }" />
      </div>

      <h1 class="font-elegant text-5xl font-light leading-[1.05] tracking-tight sm:text-9xl" :style="hudTextStyle">
        <HighlightedText :text="title" :color="accentColor" />
      </h1>
      <h2
        v-if="config.headline"
        class="font-elegant mt-2 text-4xl font-bold leading-[1.05] tracking-tight sm:text-8xl"
        :style="hudTextStyle"
      >
        <HighlightedText :text="config.headline" :color="accentColor" />
      </h2>
      <p v-if="config.subtitle" class="font-elegant mt-5 w-[70%] text-3xl italic tracking-wide sm:text-5xl" :style="hudSubTextStyle">
        <HighlightedText :text="config.subtitle" :color="accentColor" />
      </p>

      <button
        class="mt-7 rounded-2xl border px-10 py-5 text-2xl font-bold tracking-wide text-white transition-transform active:scale-95 sm:mt-9 sm:px-16 sm:py-8 sm:text-4xl"
        :style="buttonStyle"
        @click="phase = 'setup'"
      >
        <HighlightedText :text="startButtonText" variant="underline" />
      </button>
      <p class="mt-5 flex items-center gap-2 text-base opacity-60 sm:text-lg" :style="hudSubTextStyle">
        <MousePointerClick :size="18" class="shrink-0" />
        <HighlightedText :text="hintText" :color="accentColor" />
      </p>
    </div>

    <!-- montar as equipes -->
    <div
      v-else-if="phase === 'setup'"
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-10 text-center"
      :style="phasePadding"
    >
      <h2 class="font-elegant text-4xl font-bold sm:text-7xl" :style="hudTextStyle">Quem vai jogar?</h2>
      <p class="mt-3 text-lg sm:text-2xl" :style="hudSubTextStyle">Duplas ou equipes: escolham quantos times e os nomes.</p>

      <div class="mt-8 flex gap-3">
        <button
          v-for="n in [2, 3, 4]"
          :key="n"
          type="button"
          class="h-16 w-16 rounded-2xl border-2 text-3xl font-extrabold transition-transform active:scale-95 sm:h-20 sm:w-20 sm:text-4xl"
          :style="teamCount === n ? { ...buttonStyle, color: '#fff' } : outlineButtonStyle"
          @click="teamCount = n"
        >
          {{ n }}
        </button>
      </div>

      <div class="mt-8 flex w-full max-w-xl flex-col gap-3">
        <div
          v-for="(team, i) in teamDrafts.slice(0, teamCount)"
          :key="i"
          class="flex items-center gap-3 rounded-2xl p-3 shadow-lg"
          :class="cardSurfaceClass"
        >
          <span class="h-10 w-10 shrink-0 rounded-full shadow-inner sm:h-12 sm:w-12" :style="{ backgroundColor: TEAM_COLORS[i] }" />
          <input
            v-model="team.name"
            type="text"
            maxlength="24"
            class="min-w-0 flex-1 rounded-xl border-0 bg-transparent text-xl font-bold outline-none sm:text-3xl"
            :class="cardTextClass"
            :placeholder="DEFAULT_TEAM_NAMES[i]"
          />
        </div>
      </div>

      <button
        class="mt-8 rounded-2xl border px-12 py-5 text-2xl font-bold text-white transition-transform active:scale-95 sm:px-16 sm:py-7 sm:text-4xl"
        :style="buttonStyle"
        @click="startMatch"
      >
        Começar partida
      </button>
      <button class="mt-4 text-lg font-bold opacity-70 sm:text-xl" :style="hudSubTextStyle" @click="phase = 'start'">← Voltar</button>
    </div>

    <!-- partida: placar + tabuleiro + etapa da vez -->
    <div
      v-else
      class="relative z-10 flex min-h-screen flex-col items-center px-4 py-5 sm:px-12 sm:py-8"
      :style="phasePadding"
    >
      <!-- equipes -->
      <div class="flex w-full max-w-3xl flex-wrap justify-center gap-2 sm:gap-3">
        <div
          v-for="(team, i) in teams"
          :key="i"
          class="flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-sm font-bold backdrop-blur sm:px-5 sm:py-2.5 sm:text-xl"
          :class="[cardSurfaceClass, cardTextClass]"
          :style="{ borderColor: i === current ? team.color : 'transparent', boxShadow: i === current ? `0 0 0 3px ${team.color}55` : '' }"
        >
          <span class="h-4 w-4 rounded-full sm:h-6 sm:w-6" :style="{ backgroundColor: team.color }" />
          <span class="max-w-[8rem] truncate">{{ team.name }}</span>
          <span class="tabular-nums opacity-60">{{ team.pos }}/{{ GOAL }}</span>
        </div>
      </div>

      <!-- tabuleiro -->
      <div class="mt-4 grid w-full max-w-xl grid-cols-5 gap-1.5 sm:mt-6 sm:gap-2.5">
        <div
          v-for="cell in boardCells"
          :key="cell"
          class="relative flex aspect-square flex-col items-center justify-center rounded-xl border-2 text-center shadow-sm sm:rounded-2xl"
          :class="cardSurfaceClass"
          :style="cellStyle(cell)"
        >
          <span class="text-[0.65rem] font-bold opacity-50 sm:text-sm" :class="cardTextClass">{{ cell }}</span>
          <span class="text-lg leading-none sm:text-3xl">{{ cell === GOAL ? '🏆' : SPECIALS[cell]?.icon || '' }}</span>
          <span class="absolute inset-x-0 bottom-0.5 flex flex-wrap items-center justify-center gap-0.5">
            <i
              v-for="(team, ti) in teams.filter((t) => t.pos === cell)"
              :key="ti"
              class="block h-4 w-4 rounded-full border-2 border-white shadow sm:h-5 sm:w-5"
              :style="{ backgroundColor: team.color }"
            />
          </span>
        </div>
      </div>

      <!-- etapa da vez -->
      <div class="mt-5 flex w-full max-w-xl flex-1 flex-col items-center justify-center text-center sm:mt-8">
        <!-- passar o aparelho / ver palavra -->
        <template v-if="phase === 'reveal'">
          <p class="font-elegant text-3xl font-bold sm:text-5xl" :style="{ color: currentTeam.color }">{{ currentTeam.name }}</p>
          <p class="mt-2 text-lg font-semibold sm:text-2xl" :style="hudTextStyle">Escolham quem faz a mímica. Só essa pessoa pode ver a palavra!</p>

          <div v-if="!qrUrl" class="mt-6 flex w-full flex-col items-center gap-3">
            <div
              class="flex min-h-[5.5rem] w-full items-center justify-center rounded-2xl px-4 py-4 text-3xl font-extrabold shadow-lg sm:min-h-[8rem] sm:text-5xl"
              :class="[cardSurfaceClass, cardTextClass]"
            >
              <span v-if="holding">{{ word }}</span>
              <span v-else class="tracking-[0.4em] opacity-30">••••••</span>
            </div>
            <button
              type="button"
              class="w-full select-none rounded-2xl border px-8 py-5 text-xl font-bold text-white shadow-lg sm:py-7 sm:text-3xl"
              :style="{ ...buttonStyle, touchAction: 'none', WebkitUserSelect: 'none' }"
              @pointerdown.prevent="holding = true; seen = true"
              @pointerup="holding = false"
              @pointerleave="holding = false"
              @pointercancel="holding = false"
              @contextmenu.prevent
            >
              <Eye :size="26" class="mr-2 inline" /> Segure para ver a palavra
            </button>
            <button
              v-if="publicToken"
              type="button"
              class="inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 px-8 py-4 text-lg font-bold sm:text-2xl"
              :style="outlineButtonStyle"
              :disabled="qrLoading"
              @click="openQr"
            >
              <Smartphone :size="24" /> {{ qrLoading ? 'Gerando…' : 'Ver no celular (QR)' }}
            </button>
          </div>

          <div v-else class="mt-5 flex flex-col items-center gap-3">
            <img :src="qrUrl" alt="QR" class="h-52 w-52 rounded-2xl bg-white p-2 shadow-lg sm:h-72 sm:w-72" />
            <p class="text-base font-semibold sm:text-xl" :style="hudSubTextStyle">O mímico escaneia com o celular e vê a palavra. Ninguém mais!</p>
          </div>

          <button
            v-if="seen || qrUrl"
            type="button"
            class="mt-5 w-full rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl transition-transform active:scale-95 sm:py-7 sm:text-4xl"
            :style="buttonStyle"
            @click="startActing"
          >
            Começar a mímica!
          </button>
        </template>

        <!-- mímica rolando -->
        <template v-else-if="phase === 'acting'">
          <p class="text-lg font-bold uppercase tracking-widest sm:text-2xl" :style="{ color: currentTeam.color }">{{ currentTeam.name }}</p>
          <p
            class="font-elegant mb-3 mt-1 text-8xl font-bold leading-none tabular-nums sm:text-[10rem]"
            :style="{ color: timeLeft <= 10 ? '#ef4444' : accentColor }"
          >
            {{ Math.ceil(timeLeft) }}
          </p>
          <p class="text-lg font-semibold sm:text-2xl" :style="hudSubTextStyle">Mímico: nada de falar! Equipe: chutem a palavra!</p>
          <div class="mt-6 grid w-full grid-cols-2 gap-3">
            <button type="button" class="rounded-2xl bg-green-600 px-4 py-5 text-xl font-extrabold text-white shadow-lg active:scale-95 sm:py-7 sm:text-3xl" @click="endRound(true)">
              <Check :size="28" class="mr-1 inline" /> Acertaram!
            </button>
            <button type="button" class="rounded-2xl border-2 px-4 py-5 text-xl font-bold active:scale-95 sm:py-7 sm:text-3xl" :style="outlineButtonStyle" @click="endRound(false)">
              Não deu
            </button>
          </div>
        </template>

        <!-- resultado da rodada + dado -->
        <template v-else-if="phase === 'roundEnd' || phase === 'rolling' || phase === 'moved'">
          <p class="font-elegant text-3xl font-bold sm:text-5xl" :style="{ color: roundOk ? '#16a34a' : '#ef4444' }">
            {{ roundOk ? 'Acertaram! 🎉' : timedOut ? 'Tempo esgotado ⏰' : 'Não foi dessa vez' }}
          </p>
          <p class="mt-1 text-lg sm:text-2xl" :style="hudSubTextStyle">A palavra era: <b :style="hudTextStyle">{{ word }}</b></p>

          <div v-if="roundOk" class="mt-5 flex flex-col items-center gap-3">
            <div
              class="grid h-24 w-24 grid-cols-3 grid-rows-3 gap-1.5 rounded-2xl bg-white p-3 shadow-xl sm:h-36 sm:w-36"
              :class="phase === 'rolling' ? 'mm-roll' : ''"
            >
              <span
                v-for="n in 9"
                :key="n"
                class="m-auto h-4 w-4 rounded-full sm:h-6 sm:w-6"
                :style="{ backgroundColor: PIPS[die || 1].includes(n) ? '#1f2937' : 'transparent' }"
              />
            </div>
            <button
              v-if="phase === 'roundEnd'"
              type="button"
              class="rounded-2xl border px-10 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:text-4xl"
              :style="buttonStyle"
              @click="rollDice"
            >
              🎲 Rolar o dado
            </button>
            <p v-if="moveMessage" class="text-xl font-bold sm:text-3xl" :style="hudTextStyle">{{ moveMessage }}</p>
          </div>

          <button
            v-if="(!roundOk && phase === 'roundEnd') || phase === 'moved'"
            type="button"
            class="mt-6 rounded-2xl border px-10 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:text-4xl"
            :style="buttonStyle"
            @click="nextTurn"
          >
            {{ playAgain ? 'Jogar de novo!' : 'Próxima equipe →' }}
          </button>
        </template>

        <!-- vitória -->
        <template v-else-if="phase === 'win'">
          <p class="text-7xl sm:text-9xl">🏆</p>
          <p class="font-elegant mt-2 text-4xl font-bold sm:text-7xl" :style="{ color: currentTeam.color }">{{ currentTeam.name }}</p>
          <p class="font-elegant mt-1 text-3xl font-bold sm:text-5xl" :style="hudTextStyle">venceu a partida!</p>
          <div class="mt-8 flex w-full flex-col gap-3">
            <button class="rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:text-4xl" :style="buttonStyle" @click="startMatch">
              <RotateCcw :size="26" class="mr-2 inline" /> Jogar de novo
            </button>
            <button class="rounded-2xl border-2 px-8 py-5 text-xl font-extrabold active:scale-95 sm:text-3xl" :style="outlineButtonStyle" @click="backToStart">
              <Home :size="26" class="mr-2 inline" /> Voltar ao início
            </button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { Drama, Eye, Smartphone, Check, Home, RotateCcw, MousePointerClick } from '@lucide/vue'
import QRCode from 'qrcode'
import HighlightedText from '@/components/HighlightedText.vue'
import api from '@/services/api'
import { useGameTheme } from '@/composables/useGameTheme'
import { useBeeps } from '../useBeeps'
import { DEFAULT_WORDS } from './words'

const props = defineProps({
  title: { type: String, default: 'Mímica' },
  config: { type: Object, default: () => ({}) },
  topInset: { type: Number, default: 0 },
  // sem token (preview do painel) não dá pra gerar o QR da palavra secreta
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
  containerStyle,
  startButtonText,
  startIconComponent,
  buttonStyle,
  outlineButtonStyle,
} = useGameTheme(props)

const { beep } = useBeeps(soundEnabled)

const hintText = computed(() => props.config?.start_hint || 'Faça a mímica, o time adivinha e o dado faz você avançar')

// ---- regras ----
const GOAL = 20
const TEAM_COLORS = ['#e63946', '#2fa866', '#3a7bd5', '#f4b400']
const DEFAULT_TEAM_NAMES = ['Equipe Vermelha', 'Equipe Verde', 'Equipe Azul', 'Equipe Dourada']
// casas especiais da trilha (aplicadas uma vez ao parar nelas)
const SPECIALS = {
  4: { icon: '🎁', move: 2, text: '🎁 Presente! Avance 2 casas' },
  7: { icon: '❄️', move: -2, text: '❄️ Escorregou no gelo! Volte 2 casas' },
  10: { icon: '🎄', again: true, text: '🎄 Magia de Natal! Jogue de novo' },
  13: { icon: '🌨️', move: -3, text: '🌨️ Tempestade! Volte 3 casas' },
  16: { icon: '🔔', move: 2, text: '🔔 Sino da sorte! Avance 2 casas' },
}
const PIPS = {
  1: [5],
  2: [1, 9],
  3: [1, 5, 9],
  4: [1, 3, 7, 9],
  5: [1, 3, 5, 7, 9],
  6: [1, 3, 4, 6, 7, 9],
}

const turnSeconds = computed(() => Math.min(120, Math.max(15, Math.round(Number(props.config?.mimica?.turn_seconds) || 60))))
const wordPool = computed(() => {
  const own = (props.config?.mimica?.words || []).map((w) => String(w).trim()).filter(Boolean)
  return own.length ? own : DEFAULT_WORDS
})

// trilha em serpentina: 1–5 embaixo (esq→dir), 6–10 (dir→esq)… e o 20 fica no topo
const boardCells = computed(() => {
  const rows = []
  for (let r = 0; r < 4; r++) {
    const nums = [1, 2, 3, 4, 5].map((c) => r * 5 + c)
    rows.push(r % 2 === 0 ? nums : [...nums].reverse())
  }
  return rows.reverse().flat()
})

const phase = ref('start') // start | setup | reveal | acting | roundEnd | rolling | moved | win
const teamCount = ref(2)
const teamDrafts = ref(DEFAULT_TEAM_NAMES.map((name) => ({ name })))
const teams = ref([])
const current = ref(0)
const currentTeam = computed(() => teams.value[current.value] || { name: '', color: accentColor.value })

const word = ref('')
const holding = ref(false)
const seen = ref(false)
const qrUrl = ref('')
const qrLoading = ref(false)
const timeLeft = ref(0)
const roundOk = ref(false)
const timedOut = ref(false)
const die = ref(0)
const moveMessage = ref('')
const playAgain = ref(false)

let deck = []
let timerId = null
const timers = []
const later = (fn, ms) => timers.push(setTimeout(fn, ms))

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function drawWord() {
  if (!deck.length) deck = shuffle(wordPool.value)
  return deck.pop()
}

function cellStyle(cell) {
  const special = SPECIALS[cell]
  if (cell === GOAL) return { borderColor: '#f4b400', boxShadow: '0 0 0 2px #f4b40066' }
  if (special) return { borderColor: special.move < 0 ? '#ef444488' : '#22c55e88' }
  return { borderColor: 'transparent' }
}

function clearAll() {
  clearInterval(timerId)
  timerId = null
  while (timers.length) clearTimeout(timers.pop())
}

function startMatch() {
  clearAll()
  teams.value = teamDrafts.value.slice(0, teamCount.value).map((t, i) => ({
    name: t.name.trim() || DEFAULT_TEAM_NAMES[i],
    color: TEAM_COLORS[i],
    pos: 0,
  }))
  current.value = 0
  deck = shuffle(wordPool.value)
  beginTurn()
}

function beginTurn() {
  clearAll()
  word.value = drawWord()
  holding.value = false
  seen.value = false
  qrUrl.value = ''
  moveMessage.value = ''
  playAgain.value = false
  die.value = 0
  phase.value = 'reveal'
}

async function openQr() {
  qrLoading.value = true
  try {
    const { data } = await api.post(`/play/${props.publicToken}/mimica-rounds`, { word: word.value })
    qrUrl.value = await QRCode.toDataURL(`${window.location.origin}/mimica/${data.code}`, { margin: 1, width: 360 })
  } catch (err) {
    qrUrl.value = ''
  } finally {
    qrLoading.value = false
  }
}

function startActing() {
  holding.value = false
  timeLeft.value = turnSeconds.value
  phase.value = 'acting'
  const t0 = performance.now()
  let lastTick = Math.ceil(timeLeft.value)
  timerId = setInterval(() => {
    timeLeft.value = Math.max(0, turnSeconds.value - (performance.now() - t0) / 1000)
    const sec = Math.ceil(timeLeft.value)
    if (sec !== lastTick && sec <= 5 && sec > 0) beep(660, 0.08)
    lastTick = sec
    if (timeLeft.value <= 0) endRound(false, true)
  }, 100)
}

function endRound(ok, byTime = false) {
  clearInterval(timerId)
  timerId = null
  roundOk.value = ok
  timedOut.value = byTime
  phase.value = 'roundEnd'
  beep(ok ? 880 : 220, 0.25, { type: ok ? 'sine' : 'sawtooth' })
}

function rollDice() {
  phase.value = 'rolling'
  const rolling = setInterval(() => {
    die.value = 1 + Math.floor(Math.random() * 6)
    beep(300 + Math.random() * 200, 0.04, { volume: 0.15 })
  }, 90)
  later(() => {
    clearInterval(rolling)
    die.value = 1 + Math.floor(Math.random() * 6)
    moveMessage.value = `Tirou ${die.value}!`
    stepTo(Math.min(GOAL, currentTeam.value.pos + die.value), true)
  }, 1000)
}

// anda a peça casa por casa; ao chegar, aplica a casa especial (uma vez) ou vence
function stepTo(target, applySpecial) {
  const team = currentTeam.value
  if (team.pos === target) return landed(applySpecial)
  team.pos += team.pos < target ? 1 : -1
  beep(520, 0.05, { volume: 0.2 })
  later(() => stepTo(target, applySpecial), 280)
}

function landed(applySpecial) {
  const team = currentTeam.value
  if (team.pos >= GOAL) return win()
  const special = SPECIALS[team.pos]
  if (applySpecial && special) {
    moveMessage.value = special.text
    if (special.again) playAgain.value = true
    if (special.move) {
      later(() => stepTo(Math.max(0, Math.min(GOAL, team.pos + special.move)), false), 900)
      return
    }
  }
  phase.value = 'moved'
}

function win() {
  phase.value = 'win'
  beep(660, 0.15)
  later(() => beep(880, 0.15), 160)
  later(() => beep(1100, 0.3), 320)
}

function nextTurn() {
  if (!playAgain.value) current.value = (current.value + 1) % teams.value.length
  beginTurn()
}

function backToStart() {
  clearAll()
  phase.value = 'start'
  emit('back-to-start')
}

watch(phase, (value) => {
  emit('busy', value !== 'start' && value !== 'win')
})

onUnmounted(clearAll)
</script>

<style scoped>
.mm-roll {
  animation: mm-shake 0.18s linear infinite;
}
@keyframes mm-shake {
  0% { transform: rotate(-8deg) translateY(0); }
  50% { transform: rotate(8deg) translateY(-6px); }
  100% { transform: rotate(-8deg) translateY(0); }
}
</style>
