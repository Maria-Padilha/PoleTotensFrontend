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
        v-else
        class="mb-10 flex h-36 w-36 items-center justify-center rounded-full shadow-lg sm:h-48 sm:w-48"
        :class="isDarkTheme ? 'border border-white/10 bg-primary-900/70' : 'bg-white/90'"
      >
        <component :is="startIconComponent" v-if="startIconComponent" :size="100" :style="{ color: iconColor }" />
        <MdiIcon v-else :path="mdiIncognito" :size="100" :color="iconColor" />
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
      <button
        class="mt-8 inline-flex items-center gap-3 rounded-2xl border-2 px-10 py-4 text-xl font-bold transition-transform active:scale-95 sm:text-3xl"
        :style="outlineButtonStyle"
        @click="backToStart"
      >
        <MdiIcon :path="mdiHome" :size="26" /> Voltar ao início
      </button>
    </div>

    <!-- quem vai jogar -->
    <div
      v-else-if="phase === 'setup'"
      class="relative z-10 flex min-h-screen flex-col items-center px-5 py-10 text-center sm:px-10"
      :style="phasePadding"
    >
      <div class="h-6 shrink-0 sm:h-10" />
      <h2 class="font-elegant text-4xl font-bold sm:text-7xl" :style="hudTextStyle">Quem vai jogar?</h2>
      <p class="mt-2 text-base sm:text-2xl" :style="hudSubTextStyle">De {{ MIN_PLAYERS }} a {{ MAX_PLAYERS }} pessoas. Escreva os nomes.</p>

      <div class="mt-6 flex w-full max-w-xl flex-col gap-3">
        <div v-for="(p, i) in drafts" :key="i" class="flex items-center gap-3 rounded-2xl p-2 shadow-lg" :class="cardSurfaceClass">
          <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl font-extrabold text-white sm:h-14 sm:w-14 sm:text-2xl" :style="{ backgroundColor: COLORS[i % COLORS.length] }">
            {{ (p.name.trim()[0] || String(i + 1)).toUpperCase() }}
          </span>
          <input
            v-model="p.name"
            type="text"
            maxlength="20"
            class="min-w-0 flex-1 bg-transparent text-xl font-bold outline-none sm:text-3xl"
            :class="cardTextClass"
            :placeholder="`Jogador ${i + 1}`"
          />
          <button
            v-if="drafts.length > MIN_PLAYERS"
            type="button"
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full opacity-60 active:scale-90"
            :class="cardTextClass"
            title="Remover"
            @click="drafts.splice(i, 1)"
          >
            <MdiIcon :path="mdiClose" :size="22" />
          </button>
        </div>
        <button
          v-if="drafts.length < MAX_PLAYERS"
          type="button"
          class="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-3 text-lg font-bold active:scale-95 sm:text-2xl"
          :style="outlineButtonStyle"
          @click="drafts.push({ name: '' })"
        >
          <MdiIcon :path="mdiPlus" :size="24" /> Adicionar jogador
        </button>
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

    <!-- demais telas: barra de rodada/placar + conteúdo -->
    <div
      v-else-if="phase !== 'final'"
      class="relative z-10 flex min-h-screen flex-col items-center px-5 pb-8 pt-14 text-center sm:px-10 sm:pt-20"
      :style="phasePadding"
    >
      <div class="flex w-full max-w-xl items-center justify-between gap-2 text-sm font-extrabold sm:text-xl">
        <span class="rounded-full px-4 py-1.5 shadow" :class="[cardSurfaceClass, cardTextClass]">Rodada {{ round }}/{{ totalRounds }}</span>
        <span class="rounded-full px-4 py-1.5 shadow" :class="[cardSurfaceClass, cardTextClass]">
          Tripulantes <b class="text-green-600">{{ crewScore }}</b> × <b class="text-red-500">{{ impostorScore }}</b> Impostores
        </span>
      </div>

      <div class="flex w-full max-w-xl flex-1 flex-col items-center justify-center">
        <!-- passar o aparelho -->
        <template v-if="phase === 'pass'">
          <span class="flex h-28 w-28 items-center justify-center rounded-full text-5xl font-extrabold text-white shadow-xl sm:h-40 sm:w-40 sm:text-7xl" :style="{ backgroundColor: colorOf(viewer) }">
            {{ initialOf(viewer) }}
          </span>
          <p class="font-elegant mt-4 text-4xl font-bold sm:text-6xl" :style="hudTextStyle">{{ players[viewer].name }}</p>
          <p class="mt-2 text-lg font-semibold sm:text-2xl" :style="hudSubTextStyle">Só você olha a tela! Os outros, virem o rosto.</p>
          <button
            type="button"
            class="mt-8 w-full rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:py-7 sm:text-4xl"
            :style="buttonStyle"
            @click="phase = 'reveal'"
          >
            Sou eu, ver meu papel
          </button>
        </template>

        <!-- ver o papel em segredo -->
        <template v-else-if="phase === 'reveal'">
          <p class="font-elegant text-3xl font-bold sm:text-5xl" :style="hudTextStyle">{{ players[viewer].name }}</p>
          <div v-if="!qrUrl" class="mt-5 flex w-full flex-col items-center gap-3">
            <div class="flex min-h-[10rem] w-full flex-col items-center justify-center rounded-3xl px-4 py-5 shadow-xl sm:min-h-[14rem]" :class="[cardSurfaceClass, cardTextClass]">
              <template v-if="holding">
                <template v-if="viewer === impostorIdx">
                  <p class="text-3xl font-extrabold uppercase tracking-wide text-red-500 sm:text-5xl">Você é o impostor!</p>
                  <p class="mt-3 text-lg font-bold sm:text-2xl"><span class="opacity-60">Dica:</span> {{ roundWord.hint || 'sem dica, improvise!' }}</p>
                  <p v-if="roundWord.category" class="mt-1 text-base opacity-70 sm:text-xl">Categoria: {{ roundWord.category }}</p>
                </template>
                <template v-else>
                  <p v-if="roundWord.category" class="text-base font-bold uppercase tracking-widest opacity-60 sm:text-xl">{{ roundWord.category }}</p>
                  <p class="mt-1 text-4xl font-extrabold sm:text-6xl">{{ roundWord.word }}</p>
                </template>
              </template>
              <span v-else class="tracking-[0.4em] text-4xl opacity-25">••••••</span>
            </div>
            <button
              type="button"
              class="inline-flex w-full select-none items-center justify-center gap-3 rounded-2xl border px-8 py-5 text-xl font-bold text-white shadow-lg sm:py-7 sm:text-3xl"
              :style="{ ...buttonStyle, touchAction: 'none', WebkitUserSelect: 'none' }"
              @pointerdown.prevent="holding = true; seen = true"
              @pointerup="holding = false"
              @pointerleave="holding = false"
              @pointercancel="holding = false"
              @contextmenu.prevent
            >
              <MdiIcon :path="mdiEye" :size="30" /> Segure para ver
            </button>
            <button
              v-if="publicToken"
              type="button"
              class="inline-flex w-full items-center justify-center gap-3 rounded-2xl border-2 px-8 py-4 text-lg font-bold sm:text-2xl"
              :style="outlineButtonStyle"
              :disabled="qrLoading"
              @click="openQr"
            >
              <MdiIcon :path="mdiCellphone" :size="26" /> {{ qrLoading ? 'Gerando…' : 'Ver no celular (QR)' }}
            </button>
          </div>
          <div v-else class="mt-5 flex flex-col items-center gap-3">
            <img :src="qrUrl" alt="QR" class="h-56 w-56 rounded-3xl bg-white p-3 shadow-xl sm:h-80 sm:w-80" />
            <p class="max-w-sm text-base font-semibold sm:text-xl" :style="hudSubTextStyle">Escaneie com o seu celular. Só você vê!</p>
          </div>
          <button
            v-if="seen || qrUrl"
            type="button"
            class="mt-5 w-full rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:py-7 sm:text-4xl"
            :style="buttonStyle"
            @click="nextViewer"
          >
            {{ viewer + 1 < players.length ? 'Pronto, passar adiante' : 'Pronto, começar!' }}
          </button>
        </template>

        <!-- dicas, uma pessoa por vez -->
        <template v-else-if="phase === 'hints'">
          <p class="text-lg font-bold uppercase tracking-widest opacity-70 sm:text-2xl" :style="hudSubTextStyle">Dica {{ hintIdx + 1 }} de {{ players.length }}</p>
          <span class="mt-2 flex h-24 w-24 items-center justify-center rounded-full text-4xl font-extrabold text-white shadow-xl sm:h-36 sm:w-36 sm:text-6xl" :style="{ backgroundColor: colorOf(hintOrder[hintIdx]) }">
            {{ initialOf(hintOrder[hintIdx]) }}
          </span>
          <p class="font-elegant mt-3 text-4xl font-bold sm:text-6xl" :style="hudTextStyle">{{ players[hintOrder[hintIdx]].name }}</p>
          <p class="mt-1 text-lg font-semibold sm:text-2xl" :style="hudSubTextStyle">Diga em voz alta uma dica de UMA palavra!</p>
          <div class="relative mt-5 flex h-52 w-52 items-center justify-center sm:h-72 sm:w-72">
            <svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" :stroke="isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'" stroke-width="7" />
              <circle cx="50" cy="50" r="44" fill="none" :stroke="ringColor" stroke-width="7" stroke-linecap="round" :stroke-dasharray="CIRC" :stroke-dashoffset="CIRC * (1 - timeLeft / hintSeconds)" />
            </svg>
            <span class="font-elegant text-7xl font-bold tabular-nums sm:text-9xl" :style="{ color: ringColor }">{{ Math.ceil(timeLeft) }}</span>
          </div>
          <button
            type="button"
            class="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:py-7 sm:text-4xl"
            :style="buttonStyle"
            @click="nextHint"
          >
            {{ hintIdx + 1 < players.length ? 'Próximo' : 'Ir para a discussão' }} <MdiIcon :path="mdiSkipNext" :size="30" />
          </button>
        </template>

        <!-- discussão -->
        <template v-else-if="phase === 'discuss'">
          <p class="font-elegant text-4xl font-bold sm:text-6xl" :style="hudTextStyle">Hora de discutir!</p>
          <p class="mt-2 text-lg font-semibold sm:text-2xl" :style="hudSubTextStyle">Quem está disfarçando? Conversem pessoalmente.</p>
          <div class="relative mt-5 flex h-60 w-60 items-center justify-center sm:h-80 sm:w-80">
            <svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" :stroke="isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'" stroke-width="7" />
              <circle cx="50" cy="50" r="44" fill="none" :stroke="ringColor" stroke-width="7" stroke-linecap="round" :stroke-dasharray="CIRC" :stroke-dashoffset="CIRC * (1 - timeLeft / discussSeconds)" />
            </svg>
            <span class="font-elegant text-6xl font-bold tabular-nums sm:text-8xl" :style="{ color: ringColor }">{{ clock(timeLeft) }}</span>
          </div>
          <button
            type="button"
            class="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:py-7 sm:text-4xl"
            :style="buttonStyle"
            @click="goVote"
          >
            <MdiIcon :path="mdiVote" :size="30" /> Ir para a votação
          </button>
        </template>

        <!-- votação: clicar em quem é o impostor -->
        <template v-else-if="phase === 'vote'">
          <p class="font-elegant text-4xl font-bold sm:text-6xl" :style="hudTextStyle">Quem é o impostor?</p>
          <p class="mt-1 text-lg font-semibold sm:text-2xl" :style="hudSubTextStyle">Combinem e toquem na pessoa escolhida.</p>
          <div class="mt-5 grid w-full grid-cols-2 gap-3">
            <button
              v-for="(p, i) in players"
              :key="i"
              type="button"
              class="flex items-center gap-3 rounded-2xl border-2 p-3 text-left shadow-lg transition-transform active:scale-95"
              :class="[cardSurfaceClass, cardTextClass]"
              :style="{ borderColor: accused === i ? colorOf(i) : 'transparent', boxShadow: accused === i ? `0 0 0 4px ${colorOf(i)}66` : '' }"
              @click="accused = i"
            >
              <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl font-extrabold text-white sm:h-14 sm:w-14 sm:text-2xl" :style="{ backgroundColor: colorOf(i) }">{{ initialOf(i) }}</span>
              <span class="min-w-0 truncate text-lg font-extrabold sm:text-2xl">{{ p.name }}</span>
            </button>
          </div>
          <button
            type="button"
            class="mt-6 inline-flex w-full items-center justify-center gap-3 rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl transition-opacity active:scale-95 sm:py-7 sm:text-4xl"
            :class="accused === null ? 'opacity-40' : ''"
            :style="buttonStyle"
            :disabled="accused === null"
            @click="confirmVote"
          >
            <MdiIcon :path="mdiGavel" :size="30" /> Acusar {{ accused === null ? '' : players[accused].name }}
          </button>
        </template>

        <!-- resultado da rodada -->
        <template v-else-if="phase === 'result'">
          <p class="text-lg font-bold uppercase tracking-widest opacity-70 sm:text-2xl" :style="hudSubTextStyle">O impostor era…</p>
          <span class="mt-2 flex h-28 w-28 items-center justify-center rounded-full text-5xl font-extrabold text-white shadow-xl sm:h-40 sm:w-40 sm:text-7xl" :style="{ backgroundColor: colorOf(impostorIdx) }">{{ initialOf(impostorIdx) }}</span>
          <p class="font-elegant mt-3 text-4xl font-bold sm:text-6xl" :style="hudTextStyle">{{ players[impostorIdx].name }}</p>
          <p class="mt-3 text-lg sm:text-2xl" :style="hudSubTextStyle">A palavra era: <b :style="hudTextStyle">{{ roundWord.word }}</b></p>
          <p class="font-elegant mt-5 text-3xl font-bold sm:text-5xl" :style="{ color: crewWon ? '#16a34a' : '#ef4444' }">
            {{ crewWon ? 'Os tripulantes venceram!' : 'O impostor escapou!' }}
          </p>
          <button
            type="button"
            class="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:py-7 sm:text-4xl"
            :style="buttonStyle"
            @click="nextRound"
          >
            {{ round < totalRounds ? 'Próxima rodada' : 'Ver resultado final' }} <MdiIcon :path="mdiArrowRight" :size="30" />
          </button>
        </template>
      </div>
    </div>

    <!-- final -->
    <div v-else class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center" :style="phasePadding">
      <MdiIcon :path="mdiTrophy" :size="110" color="#f4b400" />
      <p class="font-elegant mt-3 text-4xl font-bold sm:text-7xl" :style="hudTextStyle">
        {{ crewScore === impostorScore ? 'Empate!' : crewScore > impostorScore ? 'Tripulantes venceram!' : 'Impostores venceram!' }}
      </p>
      <div class="mt-6 flex items-center gap-4 text-center">
        <div class="rounded-3xl px-6 py-4 shadow-xl sm:px-10 sm:py-6" :class="[cardSurfaceClass, cardTextClass]">
          <p class="text-sm font-bold uppercase tracking-widest opacity-60 sm:text-xl">Tripulantes</p>
          <p class="font-elegant text-6xl font-bold text-green-600 sm:text-8xl">{{ crewScore }}</p>
        </div>
        <span class="text-3xl font-extrabold opacity-50 sm:text-5xl" :style="hudSubTextStyle">×</span>
        <div class="rounded-3xl px-6 py-4 shadow-xl sm:px-10 sm:py-6" :class="[cardSurfaceClass, cardTextClass]">
          <p class="text-sm font-bold uppercase tracking-widest opacity-60 sm:text-xl">Impostores</p>
          <p class="font-elegant text-6xl font-bold text-red-500 sm:text-8xl">{{ impostorScore }}</p>
        </div>
      </div>
      <div class="mt-10 flex w-full max-w-md flex-col gap-3">
        <button class="inline-flex items-center justify-center gap-3 rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:text-4xl" :style="buttonStyle" @click="startMatch">
          <MdiIcon :path="mdiReload" :size="30" /> Jogar de novo
        </button>
        <button class="inline-flex items-center justify-center gap-3 rounded-2xl border-2 px-8 py-5 text-xl font-extrabold active:scale-95 sm:text-3xl" :style="outlineButtonStyle" @click="backToStart">
          <MdiIcon :path="mdiHome" :size="28" /> Voltar ao início
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { MousePointerClick } from '@lucide/vue'
import { mdiIncognito, mdiHome, mdiClose, mdiPlus, mdiEye, mdiCellphone, mdiSkipNext, mdiVote, mdiGavel, mdiArrowRight, mdiTrophy, mdiReload } from '@mdi/js'
import QRCode from 'qrcode'
import MdiIcon from '@/components/MdiIcon.vue'
import HighlightedText from '@/components/HighlightedText.vue'
import api from '@/services/api'
import { useGameTheme } from '@/composables/useGameTheme'
import { useBeeps } from '../useBeeps'
import { DEFAULT_WORDS, normalizeWord } from './words'

const props = defineProps({
  title: { type: String, default: 'Impostor' },
  config: { type: Object, default: () => ({}) },
  topInset: { type: Number, default: 0 },
  // sem token (preview do painel) não dá pra gerar o QR do papel secreto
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

const hintText = computed(() => props.config?.start_hint || 'Descubra quem está fingindo saber a palavra')

// ---- regras ----
const MIN_PLAYERS = 3
const MAX_PLAYERS = 10
const COLORS = ['#e63946', '#2fa866', '#3a7bd5', '#f4b400', '#a855f7', '#f97316', '#0ea5e9', '#ec4899', '#14b8a6', '#84cc16']
const CIRC = 2 * Math.PI * 44

const cfg = computed(() => props.config?.impostor || {})
const totalRounds = computed(() => Math.min(20, Math.max(3, Math.round(Number(cfg.value.rounds) || 10))))
const hintSeconds = computed(() => Math.max(5, Math.round(Number(cfg.value.hint_seconds) || 20)))
const discussSeconds = computed(() => Math.max(30, Math.round(Number(cfg.value.discuss_seconds) || 120)))
const wordPool = computed(() => {
  const own = (cfg.value.words || []).map(normalizeWord).filter((w) => w.word)
  return own.length ? own : DEFAULT_WORDS
})

const phase = ref('start') // start | setup | pass | reveal | hints | discuss | vote | result | final
const drafts = ref([{ name: '' }, { name: '' }, { name: '' }])
const players = ref([])
const round = ref(0)
const crewScore = ref(0)
const impostorScore = ref(0)

const roundWord = ref({ word: '', category: '', hint: '' })
const impostorIdx = ref(0)
const viewer = ref(0)
const holding = ref(false)
const seen = ref(false)
const qrUrl = ref('')
const qrLoading = ref(false)
const hintOrder = ref([])
const hintIdx = ref(0)
const timeLeft = ref(0)
const accused = ref(null)
const crewWon = ref(false)

let deck = []
let impostorBag = []
let timerId = null

const colorOf = (i) => COLORS[i % COLORS.length]
const initialOf = (i) => (players.value[i]?.name?.trim()[0] || '?').toUpperCase()
const clock = (s) => `${Math.floor(Math.ceil(s) / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`
const ringColor = computed(() => (timeLeft.value <= 5 ? '#ef4444' : accentColor.value))

function shuffle(list) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function stopTimer() {
  clearInterval(timerId)
  timerId = null
}

function startMatch() {
  stopTimer()
  players.value = drafts.value.map((d, i) => ({ name: d.name.trim() || `Jogador ${i + 1}` }))
  round.value = 0
  crewScore.value = 0
  impostorScore.value = 0
  deck = shuffle(wordPool.value)
  impostorBag = []
  nextRound()
}

function nextRound() {
  stopTimer()
  if (round.value >= totalRounds.value) {
    phase.value = 'final'
    return
  }
  round.value += 1
  if (!deck.length) deck = shuffle(wordPool.value)
  roundWord.value = deck.pop()
  // todo mundo é impostor uma vez antes de repetir
  if (!impostorBag.length) impostorBag = shuffle(players.value.map((_, i) => i))
  impostorIdx.value = impostorBag.pop()
  accused.value = null
  viewer.value = 0
  holding.value = false
  seen.value = false
  qrUrl.value = ''
  phase.value = 'pass'
}

function nextViewer() {
  holding.value = false
  seen.value = false
  qrUrl.value = ''
  if (viewer.value + 1 < players.value.length) {
    viewer.value += 1
    phase.value = 'pass'
    return
  }
  hintOrder.value = shuffle(players.value.map((_, i) => i))
  hintIdx.value = 0
  startHintTimer()
}

async function openQr() {
  qrLoading.value = true
  try {
    const isImpostor = viewer.value === impostorIdx.value
    const w = roundWord.value
    const text = isImpostor
      ? `IMPOSTOR! Dica: ${w.hint || 'sem dica'}${w.category ? ` (${w.category})` : ''}`
      : `${w.word}${w.category ? ` (${w.category})` : ''}`
    const { data } = await api.post(`/play/${props.publicToken}/mimica-rounds`, { word: text })
    qrUrl.value = await QRCode.toDataURL(`${window.location.origin}/mimica/${data.code}`, { margin: 1, width: 360 })
  } catch (err) {
    qrUrl.value = ''
  } finally {
    qrLoading.value = false
  }
}

// cronômetro com tic-tac (alternando o tom a cada meio segundo)
function runTimer(seconds, onEnd, ticking = true) {
  stopTimer()
  timeLeft.value = seconds
  const t0 = performance.now()
  let ticks = 0
  timerId = setInterval(() => {
    const elapsed = (performance.now() - t0) / 1000
    timeLeft.value = Math.max(0, seconds - elapsed)
    while (ticks <= Math.floor(elapsed * 2)) {
      if (ticking || timeLeft.value <= 10) beep(ticks % 2 ? 760 : 1180, 0.035, { type: 'square', volume: 0.22 })
      ticks += 1
    }
    if (timeLeft.value <= 0) {
      stopTimer()
      onEnd()
    }
  }, 80)
}

function startHintTimer() {
  phase.value = 'hints'
  runTimer(hintSeconds.value, nextHint)
}

function nextHint() {
  stopTimer()
  if (hintIdx.value + 1 < players.value.length) {
    hintIdx.value += 1
    beep(660, 0.12)
    startHintTimer()
    return
  }
  phase.value = 'discuss'
  runTimer(discussSeconds.value, goVote, false)
}

function goVote() {
  stopTimer()
  accused.value = null
  phase.value = 'vote'
}

function confirmVote() {
  if (accused.value === null) return
  crewWon.value = accused.value === impostorIdx.value
  if (crewWon.value) crewScore.value += 1
  else impostorScore.value += 1
  phase.value = 'result'
  const notes = crewWon.value ? [660, 880] : [330, 220]
  notes.forEach((f, i) => setTimeout(() => beep(f, 0.25, { volume: 0.3 }), i * 200))
}

function backToStart() {
  stopTimer()
  phase.value = 'start'
  emit('back-to-start')
}

watch(phase, (value) => {
  emit('busy', value !== 'start' && value !== 'final')
})

onUnmounted(stopTimer)
</script>
