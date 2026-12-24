<template>
  <div class="rb relative flex h-full w-full flex-col items-center overflow-hidden px-6 pb-28 pt-14 sm:px-14 sm:pt-20">
    <div v-if="!transparent" class="absolute inset-0" :style="bgStyle" aria-hidden="true" />

    <div class="relative z-10 flex h-full w-full max-w-4xl flex-col">
      <!-- cabeçalho -->
      <div class="text-center">
        <p class="text-xl font-bold uppercase sm:text-2xl" :style="eyebrowStyle">{{ slide.eyebrow }}</p>
        <h2 :key="slide.title" class="rb-fade font-bold" :class="[transparent ? 'font-elegant' : '', usePodium ? 'mt-1 leading-none' : 'mt-3 leading-tight']" :style="titleStyle">{{ slide.title }}</h2>
        <p v-if="slide.subtitle" class="mt-2 text-xl sm:text-2xl" :style="textStyle">{{ slide.subtitle }}</p>
        <div class="flex items-center justify-center gap-4" :class="usePodium ? 'mt-3' : 'mt-6'" aria-hidden="true">
          <span class="h-px w-24" :style="{ background: `linear-gradient(to right, transparent, ${accent})` }" />
          <span class="h-3 w-3 rotate-45" :style="{ backgroundColor: accent, boxShadow: `0 0 16px ${accent}` }" />
          <span class="h-px w-24" :style="{ background: `linear-gradient(to left, transparent, ${accent})` }" />
        </div>

        <!-- escolha do jogo (só no ranking aberto pelo botão; no modo atração troca sozinho) -->
        <div v-if="manual && total > 1" class="mt-6 flex flex-wrap justify-center gap-3">
          <button
            v-for="tab in tabs"
            :key="tab.index"
            type="button"
            class="rounded-full border-2 px-6 py-2.5 text-lg font-bold transition-colors"
            :style="tab.index === index ? activeTabStyle : tabStyle"
            @click="$emit('select', tab.index)"
          >
            {{ tab.title }}
          </button>
        </div>
      </div>

      <!-- pódio: o top 3 sobe em barras e o nome só aparece depois (suspense) -->
      <div v-if="podium.length" :key="`podium-${slide.title}-${cycle}`" class="pd mt-4 flex shrink-0 items-end justify-center gap-3 sm:mt-6 sm:gap-5">
        <div
          v-for="col in podium"
          :key="col.row.name + col.index"
          class="pd-col flex min-w-0 flex-1 flex-col items-center justify-end"
          :class="[`pd-p${col.index + 1}`, isMine(col.row) ? 'pd-mine' : '']"
          :style="col.vars"
        >
          <!-- nome e pontos: ficam escondidos atrás do "?" até a barra terminar de subir -->
          <div class="relative mb-2 flex w-full flex-col items-center text-center">
            <!-- selo de mistério: círculo da cor da medalha, com anéis pulsando e o nome ainda "em branco" -->
            <span class="pd-mystery absolute inset-x-0 bottom-1 flex flex-col items-center gap-2" :style="{ '--medal': medal(col.index) }" aria-hidden="true">
              <span class="pd-seal" :class="col.index === 0 ? 'pd-seal-lg' : ''">
                <i class="pd-ring" />
                <i class="pd-ring pd-ring-2" />
                <span class="pd-q">?</span>
              </span>
              <span class="pd-skel w-3/5" />
              <span class="pd-skel pd-skel-short w-2/5" />
            </span>
            <div class="pd-reveal flex w-full min-w-0 flex-col items-center">
              <span class="pd-crown mb-1" v-if="col.index === 0" aria-hidden="true">👑</span>
              <span
                class="block w-full truncate font-extrabold leading-tight"
                :class="col.index === 0 ? 'text-3xl sm:text-5xl' : 'text-xl sm:text-3xl'"
                :style="{ ...textStyle, color: titleColor, fontWeight: 800 }"
              >
                {{ col.row.name }}
              </span>
              <span
                class="mt-0.5 block w-full truncate font-bold"
                :class="col.index === 0 ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-2xl'"
                :style="{ ...textStyle, color: accent, fontWeight: 800 }"
              >
                {{ col.row.scoreText || formatScore(col.row.score) }}
              </span>
              <span v-if="col.row.song" class="block w-full truncate text-sm sm:text-lg" :style="mutedStyle">{{ col.row.song }}</span>
            </div>
          </div>

          <!-- a barra sobe -->
          <div class="pd-bar flex w-full items-start justify-center rounded-t-3xl pt-3 sm:pt-5" :style="{ background: barGradient(col.index) }">
            <span class="font-elegant text-4xl font-extrabold sm:text-7xl" :style="{ color: 'rgba(16,42,45,0.85)' }">{{ col.row.position }}º</span>
          </div>
          <span v-if="col.index === 0" class="pd-sparks" aria-hidden="true">
            <i v-for="n in 14" :key="n" :style="sparkStyle(n)" />
          </span>
        </div>
      </div>

      <!-- tabela: o restante dos jogadores -->
      <div
        v-if="listRows.length"
        class="@container mt-6 flex min-h-[10rem] flex-col overflow-hidden rounded-[2rem] border-2"
        :style="panelStyle"
      >
        <div class="rb-head grid items-center gap-4 px-6 py-4 text-base font-bold uppercase sm:px-10 sm:text-lg" :class="gridCols" :style="headStyle">
          <span class="text-center">#</span>
          <span>Jogador</span>
          <span v-if="slide.showSong" class="hidden whitespace-nowrap @3xl:block">{{ slide.detailLabel || 'Música' }}</span>
          <span class="whitespace-nowrap text-right">{{ slide.scoreLabel || 'Pontos' }}</span>
          <span v-if="hasAction" />
        </div>

        <div ref="scroller" class="rb-scroll min-h-0 flex-1 overflow-y-auto">
          <TransitionGroup name="rk" tag="div">
          <div
            v-for="(row, idx) in displayRows"
            :key="rowKey(row)"
            class="rb-row grid items-center gap-4 px-6 py-4 sm:px-10"
            :class="[gridCols, row.position <= 3 ? 'rb-top' : '', isMine(row) ? 'rb-mine' : '', climbing.has(rowKey(row)) ? 'rk-climb' : '', entered && listAnimated ? 'rk-settled' : '']"
            :style="[rowStyle(row), rowMotion(row, idx)]"
          >
            <span
              class="mx-auto flex items-center justify-center rounded-full font-bold"
              :class="row.position <= 3 ? 'h-14 w-14 text-2xl' : 'h-11 w-11 text-xl'"
              :style="{ backgroundColor: positionColor(row.position), color: row.position <= 3 ? '#ffffff' : onAccent }"
            >
              {{ row.position }}
            </span>
            <span class="min-w-0">
              <span class="block truncate" :class="row.position <= 3 ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'" :style="nameStyle(row)">
                {{ row.name }}
              </span>
              <span v-if="row.song" class="block truncate text-base @3xl:hidden" :style="mutedStyle">{{ row.song }}</span>
            </span>
            <span v-if="slide.showSong" class="hidden truncate text-xl @3xl:block sm:text-2xl" :style="mutedStyle">{{ row.song }}</span>
            <span class="whitespace-nowrap text-right font-bold" :class="row.position <= 3 ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'" :style="scoreStyle(row)">
              {{ row.scoreText || formatScore(row.score) }}
            </span>
            <span v-if="hasAction" class="flex justify-end"><slot name="action" :row="row" /></span>
          </div>
          </TransitionGroup>
        </div>
      </div>

      <!-- bolinhas: qual ranking está aparecendo -->
      <div v-if="total > 1" class="mt-6 flex justify-center gap-2.5" aria-hidden="true">
        <span
          v-for="n in total"
          :key="n"
          class="h-2.5 rounded-full transition-all duration-300"
          :class="n - 1 === index ? 'w-9' : 'w-2.5'"
          :style="{ backgroundColor: n - 1 === index ? accent : dotMuted }"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, reactive, watch, nextTick, onBeforeUnmount, useSlots } from 'vue'
import { resolveAppearance, backgroundStyle, fontStack, loadFont, DEFAULT_APPEARANCE } from '@/utils/appearance'

const props = defineProps({
  // { eyebrow, title, subtitle, showSong, rows: [{ position, name, score, song }] }
  slide: { type: Object, required: true },
  // aparência crua do evento (mesma da tela inicial do totem)
  appearance: { type: Object, default: () => ({}) },
  index: { type: Number, default: 0 },
  total: { type: Number, default: 1 },
  // aberto pelo botão (mostra abas e não troca sozinho) x modo atração
  manual: { type: Boolean, default: false },
  // quanto tempo o ranking fica na tela (pra rolar a tabela até o fim se for longa)
  duration: { type: Number, default: 10000 },
  tabs: { type: Array, default: () => [] },
  // sobe a cada volta do modo atração (reinicia a rolagem mesmo com um ranking só)
  cycle: { type: Number, default: 0 },
  // dentro de um jogo: sem fundo próprio (usa o do jogo), tom claro/escuro e cor de destaque do jogo
  transparent: { type: Boolean, default: false },
  tone: { type: String, default: '' }, // '' | 'light' | 'dark'
  accentColor: { type: String, default: '' },
  // linha da jogada recém-feita: sobe até a posição dela, com destaque
  highlightId: { type: [Number, String], default: null },
})

defineEmits(['select'])

const ap = computed(() => resolveAppearance(props.appearance))

watch(
  () => [ap.value.title_font, ap.value.text_font],
  (fonts) => fonts.forEach(loadFont),
  { immediate: true }
)

// Sem imagem de fundo mantém o verde-escuro de sempre do ranking (não o creme da tela inicial).
const bgStyle = computed(() =>
  ap.value.hasBg
    ? backgroundStyle(ap.value)
    : { background: 'radial-gradient(circle at 30% 20%, #17a6ae 0%, #0b3a3e 55%, #05181a 100%)' }
)

// Cor de destaque: a que o organizador escolheu; sem escolha (ou com a padrão) e sem imagem de
// fundo, usa um dourado — o verde-azulado padrão some no fundo verde-escuro do ranking.
const accent = computed(() => {
  if (props.accentColor) return props.accentColor
  const custom = String(props.appearance?.accent_color || '').toLowerCase()
  const isDefault = !custom || custom === DEFAULT_APPEARANCE.accent_color
  return isDefault && !ap.value.hasBg ? '#ffc94d' : ap.value.accent_color
})

// texto legível em cima da cor de destaque (aba ativa)
const onAccent = computed(() => {
  const hex = accent.value.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#102a2d' : '#ffffff'
})

const onLight = computed(() => (props.tone ? props.tone === 'light' : ap.value.hasBg && !ap.value.onDarkBg))
const titleColor = computed(() => props.appearance?.title_color || (onLight.value ? (props.tone ? '#2b2b2b' : ap.value.titleColor) : '#ffffff'))
const textColor = computed(() => props.appearance?.text_color || (onLight.value ? (props.tone ? '#3d3d3d' : ap.value.textColor) : 'rgba(255, 255, 255, 0.9)'))
const mutedColor = computed(() => (onLight.value ? 'rgba(22, 40, 43, 0.65)' : 'rgba(255, 255, 255, 0.62)'))
const dotMuted = computed(() => (onLight.value ? 'rgba(22, 40, 43, 0.25)' : 'rgba(255, 255, 255, 0.28)'))

// dentro de um jogo o tamanho do título vem do zoom do .game-typo, não daqui
const titleScale = computed(() => (props.transparent ? 1 : Math.min(2.5, Math.max(0.5, Number(ap.value.title_size) / 100))))

// Dentro de um jogo (transparent) a fonte/peso/espaçamento são herdados da tipografia do jogo
// (.game-typo), então não setamos nada aqui.
const titleStyle = computed(() => ({
  ...(props.transparent ? {} : { fontFamily: fontStack(ap.value.title_font), fontWeight: ap.value.title_weight, letterSpacing: `${ap.value.title_spacing}em` }),
  color: titleColor.value,
  fontSize: usePodium.value
    ? `clamp(calc(2.5rem * ${titleScale.value}), calc(6vw * ${titleScale.value}), calc(4.25rem * ${titleScale.value}))`
    : `clamp(calc(3rem * ${titleScale.value}), calc(8vw * ${titleScale.value}), calc(5.5rem * ${titleScale.value}))`,
  textShadow: onLight.value ? '0 0 24px rgba(255, 255, 255, 0.7)' : '0 2px 24px rgba(0, 0, 0, 0.4)',
}))

const textStyle = computed(() => ({
  ...(props.transparent ? {} : { fontFamily: fontStack(ap.value.text_font), fontWeight: ap.value.text_weight, letterSpacing: `${ap.value.text_spacing}em` }),
  color: textColor.value,
}))

const mutedStyle = computed(() => ({ ...textStyle.value, color: mutedColor.value, fontWeight: 500 }))

const eyebrowStyle = computed(() => ({
  ...(props.transparent ? {} : { fontFamily: fontStack(ap.value.text_font) }),
  color: mutedColor.value,
  letterSpacing: '0.4em',
}))

const panelStyle = computed(() => ({
  backgroundColor: onLight.value ? 'rgba(255, 255, 255, 0.62)' : 'rgba(255, 255, 255, 0.09)',
  borderColor: onLight.value ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.2)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
}))

const headStyle = computed(() => ({ ...textStyle.value, color: mutedColor.value, fontWeight: 700, borderBottom: `1px solid ${dotMuted.value}` }))

const tabStyle = computed(() => ({
  ...textStyle.value,
  borderColor: dotMuted.value,
  backgroundColor: 'transparent',
}))
const activeTabStyle = computed(() => ({
  ...textStyle.value,
  borderColor: accent.value,
  backgroundColor: accent.value,
  color: '#ffffff',
}))

// Painel largo (>= 48rem): # | jogador | detalhe | pontuação, com larguras fixas iguais em todas as linhas.
// Painel estreito: # | jogador (com o detalhe embaixo) | pontuação — o nome nunca some.
const slots = useSlots()
const hasAction = computed(() => !!slots.action)
const gridCols = computed(() => {
  if (hasAction.value) {
    return props.slide.showSong
      ? 'grid-cols-[4rem_minmax(0,1fr)_auto_4.5rem] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto_4.5rem] @3xl:grid-cols-[4.5rem_minmax(0,1fr)_14rem_12rem_4.5rem]'
      : 'grid-cols-[4rem_minmax(0,1fr)_auto_4.5rem] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto_4.5rem]'
  }
  return props.slide.showSong
    ? 'grid-cols-[4rem_minmax(0,1fr)_auto] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] @3xl:grid-cols-[4.5rem_minmax(0,1fr)_14rem_12rem]'
    : 'grid-cols-[4rem_minmax(0,1fr)_auto] sm:grid-cols-[4.5rem_minmax(0,1fr)_auto]'
})

function positionColor(position) {
  if (position === 1) return '#f4b400'
  if (position === 2) return '#9ca3af'
  if (position === 3) return '#b45309'
  return accent.value
}

function rowStyle(row) {
  return {
    borderBottom: `1px solid ${dotMuted.value}`,
    backgroundColor: row.position <= 3 ? (onLight.value ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.07)') : 'transparent',
  }
}

const nameStyle = (row) => ({ ...textStyle.value, color: row.position <= 3 ? titleColor.value : textColor.value, fontWeight: row.position <= 3 ? 800 : 600 })
const scoreStyle = (row) => ({ ...textStyle.value, color: row.position <= 3 ? accent.value : textColor.value, fontWeight: 800 })

// ---- pódio (top 3) ----------------------------------------------------------
// As barras sobem uma de cada vez, do 3º pro 1º, e o nome de cada uma só aparece quando ela termina
// de subir. Tudo é CSS com atraso (sem JS rodando por quadro); os tempos abaixo ficam em ms.
const PODIUM_TIMES = [
  { start: 3300, rise: 1900 }, // 1º: sobe devagar, com mais suspense
  { start: 1700, rise: 1000 }, // 2º
  { start: 300, rise: 900 }, // 3º
]
const REVEAL_GAP = 250
const PODIUM_TOTAL = 6400 // até o fim da revelação do 1º; a lista entra depois

// O pódio só existe no ranking geral; os rankings dos jogos ficam em lista (com as linhas subindo).
const usePodium = computed(() => props.slide.kind === 'overall')

const podium = computed(() => {
  if (!usePodium.value) return []
  const rows = props.slide.rows.slice(0, 3)
  // ordem na tela: 2º, 1º, 3º (o 1º no meio)
  const order = [1, 0, 2].filter((i) => rows[i])
  return order.map((index) => {
    const t = PODIUM_TIMES[index]
    return {
      index,
      row: rows[index],
      vars: { '--rise-delay': `${t.start}ms`, '--rise-dur': `${t.rise}ms`, '--reveal-delay': `${t.start + t.rise + REVEAL_GAP}ms` },
    }
  })
})
const listRows = computed(() => (podium.value.length ? props.slide.rows.slice(3) : props.slide.rows))
const listDelay = computed(() => (podium.value.length ? PODIUM_TOTAL : 0))

const medal = (index) => ['#f4b400', '#cbd5e1', '#d98a3d'][index] || accent.value
const barGradient = (index) =>
  [
    'linear-gradient(180deg, #ffe58a 0%, #f4b400 55%, #c98700 100%)',
    'linear-gradient(180deg, #f1f5f9 0%, #cbd5e1 55%, #94a3b8 100%)',
    'linear-gradient(180deg, #f6c08a 0%, #d98a3d 55%, #a8601c 100%)',
  ][index]

// confete do 1º lugar: espalha em leque quando o nome aparece
function sparkStyle(n) {
  const angle = (n / 14) * Math.PI * 2
  const dist = 90 + (n % 4) * 26
  const colors = ['#ffe58a', '#f4b400', '#ffffff', '#fb7185', '#34d399', '#60a5fa']
  return {
    '--dx': `${Math.cos(angle) * dist}px`,
    '--dy': `${Math.sin(angle) * dist * 0.8 - 40}px`,
    backgroundColor: colors[n % colors.length],
    animationDelay: `${PODIUM_TIMES[0].start + PODIUM_TIMES[0].rise + REVEAL_GAP + (n % 5) * 40}ms`,
  }
}

// ---- lista com linhas subindo de posição (estilo Kahoot) ----------------------
// A lista começa numa ordem "anterior" (cada bloco de 3 linhas invertido: quem é 1º começa em 3º) e vai
// se ajeitando bloco a bloco, de baixo pra cima: cada linha que sobe passa por cima das outras, brilhando.
// O último bloco, o do topo, é o clímax. Só as primeiras 12 linhas se mexem; o resto fica quieto.
const rowKey = (row) => `${props.slide.title}-${row.position}-${row.name}-${row.id ?? ''}`
const displayRows = ref([])
const climbing = reactive(new Set())
const BLOCK = 3
const ANIMATED_ROWS = 12
const SETTLE_START = 1400
const SETTLE_STEP = 800
let settleTimers = []
// Mover uma linha no DOM reinicia a animação de entrada dela (a linha "piscaria" de novo): depois que
// todas entraram, a animação de entrada é desligada pra reordenar só deslizando.
const entered = ref(false)
const listAnimated = computed(() => !usePodium.value && props.highlightId == null)

function clearSettle() {
  settleTimers.forEach(clearTimeout)
  settleTimers = []
  climbing.clear()
}

function setupList() {
  clearSettle()
  entered.value = false
  settleTimers.push(setTimeout(() => (entered.value = true), 1250))
  const final = listRows.value
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const animated = final.slice(0, ANIMATED_ROWS)
  // com a jogada recém-feita em destaque (dentro do jogo), a linha dela já sobe sozinha
  if (usePodium.value || reduced || props.highlightId != null || animated.length < 2) {
    displayRows.value = [...final]
    return
  }

  const blocks = []
  for (let i = 0; i < animated.length; i += BLOCK) blocks.push(i)
  const current = [...final]
  blocks.forEach((start) => {
    const part = final.slice(start, start + BLOCK).reverse()
    current.splice(start, part.length, ...part)
  })
  displayRows.value = [...current]

  // do bloco de baixo até o do topo (o 1º lugar sobe por último)
  ;[...blocks].reverse().forEach((start, step) => {
    settleTimers.push(
      setTimeout(() => {
        const before = [...current]
        current.splice(start, Math.min(BLOCK, final.length - start), ...final.slice(start, start + BLOCK))
        climbing.clear()
        current.forEach((row, i) => {
          if (before.indexOf(row) > i) climbing.add(rowKey(row))
        })
        displayRows.value = [...current]
        settleTimers.push(setTimeout(() => climbing.clear(), SETTLE_STEP - 100))
      }, SETTLE_START + step * SETTLE_STEP)
    )
  })
}

watch(() => [props.slide, props.cycle, props.highlightId], setupList, { immediate: true })
onBeforeUnmount(clearSettle)

const isMine = (row) => props.highlightId != null && row.id === props.highlightId
const mineIndex = computed(() => (props.highlightId == null ? -1 : listRows.value.findIndex((r) => r.id === props.highlightId)))

// Entrada das linhas: sobem em sequência. A jogada recém-feita vem de baixo, passando por cima das
// outras até o lugar dela; as que ficam abaixo dela entram depois, "descendo" pra dar lugar.
function rowMotion(row, idx) {
  if (isMine(row)) {
    const k = Math.min(6, Math.max(1, listRows.value.length - idx))
    return { '--k': k, '--d': `${listDelay.value}ms` }
  }
  const after = mineIndex.value >= 0 && idx > mineIndex.value
  const base = Math.min(idx, 12) * 55 + listDelay.value
  return { '--d': `${after ? base + 1300 : base}ms` }
}

function formatScore(score) {
  return Number(score).toLocaleString('pt-BR')
}

// ---- rolagem automática quando a tabela não cabe (só no modo atração) ----
const scroller = ref(null)
let rafId = null

function stopAutoScroll() {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
}

async function startAutoScroll() {
  stopAutoScroll()
  await nextTick()
  const el = scroller.value
  if (!el) return
  el.scrollTop = 0
  const distance = el.scrollHeight - el.clientHeight
  if (props.manual || distance <= 4) return

  // espera um instante lendo o topo, rola até o fim e para um instante lá
  const pause = 1800
  // o pódio (ou as linhas se ajeitando) ocupa os primeiros segundos
  const settle = usePodium.value || props.highlightId != null ? 0 : SETTLE_START + Math.ceil(Math.min(listRows.value.length, ANIMATED_ROWS) / BLOCK) * SETTLE_STEP
  const lead = listDelay.value + settle + pause
  const travel = Math.max(2000, props.duration - lead - pause)
  const startedAt = performance.now() + lead
  const step = (now) => {
    const progress = Math.min(1, Math.max(0, (now - startedAt) / travel))
    el.scrollTop = distance * progress
    if (progress < 1) rafId = requestAnimationFrame(step)
  }
  rafId = requestAnimationFrame(step)
}

watch(() => [props.slide, props.manual, props.cycle], startAutoScroll, { immediate: true })
onBeforeUnmount(stopAutoScroll)
</script>

<style scoped>
.rb-scroll {
  scrollbar-width: none;
}
.rb-scroll::-webkit-scrollbar {
  display: none;
}

@keyframes rb-fade {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
.rb-row {
  animation: rb-in 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) var(--d, 0ms) backwards;
}
@keyframes rb-in {
  from {
    opacity: 0;
    transform: translateY(26px);
  }
}
.rb-mine {
  position: relative;
  z-index: 2;
  background: linear-gradient(90deg, rgba(244, 180, 0, 0.28), rgba(244, 180, 0, 0.08)) !important;
  box-shadow: inset 0 0 0 2px rgba(244, 180, 0, 0.85), 0 0 30px rgba(244, 180, 0, 0.35);
  animation: rb-climb 1.3s cubic-bezier(0.2, 0.8, 0.2, 1) calc(0.5s + var(--d, 0ms)) backwards, rb-glow 1.4s ease-in-out calc(1.9s + var(--d, 0ms)) 3;
}
@keyframes rb-climb {
  0% {
    opacity: 0;
    transform: translateY(calc(100% * var(--k, 3))) scale(0.96);
  }
  20% {
    opacity: 1;
  }
  80% {
    transform: translateY(-6%) scale(1.03);
  }
  100% {
    transform: none;
  }
}
@keyframes rb-glow {
  50% {
    box-shadow: inset 0 0 0 2px #f4b400, 0 0 46px rgba(244, 180, 0, 0.7);
  }
}
.rb-fade {
  animation: rb-fade 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
}

/* ---- linhas subindo de posição ---- */
.rb-row.rk-settled {
  animation: none;
}
.rk-move {
  transition: transform 0.75s cubic-bezier(0.25, 1.15, 0.35, 1);
}
.rb-row {
  transition: box-shadow 0.3s ease, background-color 0.3s ease;
}
.rk-climb {
  position: relative;
  z-index: 3;
  background: linear-gradient(90deg, rgba(244, 180, 0, 0.32), rgba(244, 180, 0, 0.1)) !important;
  box-shadow: inset 0 0 0 2px rgba(244, 180, 0, 0.9), 0 0 34px rgba(244, 180, 0, 0.45);
}

/* ---- pódio ---- */
.pd {
  /* altura fixa: a lista abaixo não pula enquanto as barras sobem */
  /* --u encolhe o pódio inteiro em telas baixas pra sobrar espaço pra tabela embaixo */
  --u: clamp(0.5rem, 1.25vh, 1rem);
  height: calc(21 * var(--u));
}
.pd-col {
  position: relative;
  max-width: 17rem;
}
.pd-p1 { --h: calc(13 * var(--u)); }
.pd-p2 { --h: calc(9.5 * var(--u)); }
.pd-p3 { --h: calc(6.5 * var(--u)); }
@media (min-width: 640px) {
  .pd {
    height: calc(31 * var(--u));
  }
  .pd-p1 { --h: calc(20 * var(--u)); }
  .pd-p2 { --h: calc(14.5 * var(--u)); }
  .pd-p3 { --h: calc(10 * var(--u)); }
}
.pd-bar {
  height: var(--h);
  box-shadow: 0 -10px 40px -14px rgba(0, 0, 0, 0.45), inset 0 3px 0 rgba(255, 255, 255, 0.5);
  transform-origin: bottom;
  overflow: hidden;
  animation: pd-rise var(--rise-dur, 1000ms) cubic-bezier(0.25, 0.9, 0.3, 1) var(--rise-delay, 0ms) backwards;
}
@keyframes pd-rise {
  from {
    height: 0;
  }
}
/* nome e pontos escondidos até a barra chegar lá em cima */
.pd-reveal {
  animation: pd-reveal 0.7s cubic-bezier(0.2, 1.4, 0.4, 1) var(--reveal-delay, 0ms) backwards;
}
@keyframes pd-reveal {
  0% {
    opacity: 0;
    transform: translateY(18px) scale(0.6);
    filter: blur(8px);
  }
  100% {
    opacity: 1;
    transform: none;
    filter: none;
  }
}
.pd-mystery {
  opacity: 0;
  animation:
    pd-myst-in 0.4s ease var(--rise-delay, 0ms) both,
    pd-myst-out 0.2s ease var(--reveal-delay, 0ms) forwards;
}
.pd-seal {
  position: relative;
  display: flex;
  height: 3.6rem;
  width: 3.6rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: radial-gradient(circle at 35% 30%, #ffffff 0%, var(--medal) 45%, color-mix(in srgb, var(--medal) 60%, #000) 100%);
  box-shadow: 0 0 26px color-mix(in srgb, var(--medal) 70%, transparent), inset 0 2px 0 rgba(255, 255, 255, 0.6);
  animation: pd-seal-bob 1.1s ease-in-out var(--rise-delay, 0ms) infinite alternate;
}
.pd-seal-lg {
  height: 4.6rem;
  width: 4.6rem;
}
@media (min-width: 640px) {
  .pd-seal { height: 5.2rem; width: 5.2rem; }
  .pd-seal-lg { height: 6.6rem; width: 6.6rem; }
}
.pd-q {
  position: relative;
  font-family: Georgia, 'Playfair Display', serif;
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
  color: rgba(16, 42, 45, 0.85);
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.6);
}
.pd-seal-lg .pd-q { font-size: 2.8rem; }
@media (min-width: 640px) {
  .pd-q { font-size: 3rem; }
  .pd-seal-lg .pd-q { font-size: 4rem; }
}
.pd-ring {
  position: absolute;
  inset: 0;
  border-radius: 9999px;
  border: 3px solid var(--medal);
  opacity: 0;
  animation: pd-ring 1.6s ease-out var(--rise-delay, 0ms) infinite;
}
.pd-ring-2 {
  animation-delay: calc(var(--rise-delay, 0ms) + 0.8s);
}
@keyframes pd-ring {
  0% { opacity: 0.85; transform: scale(1); }
  100% { opacity: 0; transform: scale(1.9); }
}
@keyframes pd-seal-bob {
  from { transform: translateY(2px) rotate(-4deg); }
  to { transform: translateY(-4px) rotate(4deg); }
}
/* barrinhas no lugar do nome e dos pontos, com brilho passando */
.pd-skel {
  display: block;
  height: 0.9rem;
  border-radius: 9999px;
  background: linear-gradient(100deg, rgba(255, 255, 255, 0.14) 30%, rgba(255, 255, 255, 0.5) 50%, rgba(255, 255, 255, 0.14) 70%);
  background-size: 220% 100%;
  animation: pd-skel 1.3s linear infinite;
}
.pd-skel-short {
  height: 0.7rem;
}
@keyframes pd-skel {
  from { background-position: 120% 0; }
  to { background-position: -120% 0; }
}
/* o "???" aparece quando a barra começa a subir, pulsa e some na hora da revelação */
@keyframes pd-myst-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes pd-myst-out {
  to {
    opacity: 0;
  }
}
.pd-crown {
  font-size: 2.4rem;
  line-height: 1;
  filter: drop-shadow(0 4px 10px rgba(244, 180, 0, 0.7));
  animation: pd-crown 1.2s ease-in-out calc(var(--reveal-delay, 0ms) + 300ms) 3 alternate;
}
@keyframes pd-crown {
  to {
    transform: translateY(-6px) rotate(-6deg);
  }
}
.pd-p1 .pd-bar {
  animation-name: pd-rise, pd-glow;
  animation-duration: var(--rise-dur, 1000ms), 1.6s;
  animation-timing-function: cubic-bezier(0.25, 0.9, 0.3, 1), ease-in-out;
  animation-delay: var(--rise-delay, 0ms), calc(var(--reveal-delay, 0ms) + 100ms);
  animation-iteration-count: 1, 3;
  animation-fill-mode: backwards, none;
}
@keyframes pd-glow {
  50% {
    box-shadow: 0 -10px 60px 6px rgba(244, 180, 0, 0.75), inset 0 3px 0 rgba(255, 255, 255, 0.6);
  }
}
.pd-mine .pd-bar {
  outline: 4px solid #ffffff;
  outline-offset: 3px;
}
.pd-sparks {
  position: absolute;
  left: 50%;
  top: 30%;
  width: 0;
  height: 0;
  pointer-events: none;
}
.pd-sparks i {
  position: absolute;
  width: 10px;
  height: 16px;
  border-radius: 2px;
  opacity: 0;
  animation: pd-spark 1.8s cubic-bezier(0.15, 0.7, 0.3, 1) backwards;
}
@keyframes pd-spark {
  0% {
    opacity: 0;
    transform: translate(0, 0) rotate(0) scale(0.4);
  }
  5% {
    opacity: 1;
  }
  70% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(var(--dx), calc(var(--dy) + 120px)) rotate(540deg) scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pd-bar,
  .pd-reveal,
  .pd-mystery,
  .pd-seal,
  .pd-ring,
  .pd-skel,
  .pd-crown,
  .pd-sparks i,
  .rb-row,
  .rb-mine,
  .rb-fade {
    animation: none;
  }
}
</style>
