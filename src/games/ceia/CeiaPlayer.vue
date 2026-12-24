<template>
  <div ref="rootRef" class="ceia" :class="{ tall: !wide }" :style="rootStyle">
    <canvas ref="canvasRef" class="stage" />

    <!-- carregando / erro -->
    <div v-if="phase === 'loading' || phase === 'error'" class="screen">
      <PixelText :text="phase === 'loading' ? 'Preparando a ceia...' : 'Não deu pra carregar'" :size="5" ink="gold" />
      <button v-if="phase === 'error'" type="button" data-focus class="wood on" @click="load"><PixelText text="Tentar de novo" :size="3" /></button>
    </div>

    <!-- menu: a mesa e a perseguição são desenhadas no canvas, atrás -->
    <div v-else-if="phase === 'menu'" class="screen menu">
      <img v-if="config.logo_url" :src="config.logo_url" alt="Logo" class="logo" />
      <h1 class="title"><PixelText :text="title" :size="wide ? 12 : 11" ink="white" /></h1>
      <p v-if="config.subtitle" class="tagline">{{ config.subtitle.replace(/\*\*/g, '') }}</p>

      <div class="buttons" :class="{ row: wide }">
        <button type="button" data-focus class="wood big" :class="{ on: focus === 0 }" @click="begin">
          <PixelText :text="config.start_button_text || 'Jogar'" :size="5" />
        </button>
        <button v-if="publicToken" type="button" data-focus class="wood" :class="{ on: focus === 1 }" @click="openRanking">
          <PixelText text="Classificação" :size="3" />
        </button>
      </div>

      <p v-if="!connected" class="status waiting">Ligue o controle e aperte qualquer botão</p>
      <p v-else-if="!standard" class="status waiting">Controle fora do padrão: use o de PS4 por cabo, no Chrome</p>
      <p v-else class="status ready">Aperte <PadGlyph name="x" /> para começar</p>

      <button v-if="canExit" type="button" class="status leave" @click="exit"><PadGlyph name="o" /> Sair do jogo</button>

      <ul class="controls">
        <li v-for="c in CONTROLS" :key="c.text"><PadGlyph :name="c.pad" /> {{ c.text }}</li>
      </ul>
    </div>

    <!-- pausa -->
    <div v-else-if="phase === 'paused'" class="screen dim">
      <div class="paper small">
        <PixelText text="Pausa" :size="8" ink="red" />
        <p v-if="!connected" class="ink-text strong">Controle desconectado. Reconecte o cabo.</p>
        <button type="button" data-focus class="wood" :class="{ on: focus === 0 }" @click="resume"><PixelText text="Continuar" :size="3.2" /></button>
        <button type="button" data-focus class="wood" :class="{ on: focus === 1 }" @click="backToStart"><PixelText text="Sair" :size="3.2" /></button>
      </div>
    </div>

    <!-- loja -->
    <div v-else-if="phase === 'shop'" class="screen dim shop">
      <PixelText text="Loja da ceia" :size="wide ? 7 : 8" ink="gold" />
      <div class="purse">
        <span class="chip"><img :src="assetUrl('estrelinha_1')" alt="estrelinhas" class="art" /><PixelText :key="shopStars" class="bump" :text="shopStars" :size="4" ink="gold" /></span>
        <span class="chip"><img :src="assetUrl('ic_vida')" alt="vida" class="art" /><PixelText :text="shopLife" :size="3" /></span>
        <span class="chip timer" :class="{ late: shopClock <= 5 }">
          <PixelText :text="shopClock" :size="4" :ink="shopClock <= 5 ? 'red' : 'white'" />
          <i><b :style="{ transform: `scaleX(${shopLeft})` }" /></i>
        </span>
      </div>

      <div class="cards">
        <button
          v-for="(card, i) in cards"
          :key="card.id"
          type="button"
          data-focus
          class="offer"
          :class="{ on: focus === i, rare: card.rare, sold: card.sold, poor: !card.sold && card.price > shopStars, denied: denied === card.id }"
          :style="{ backgroundImage: `url(${assetUrl(card.rare ? 'carta_rara' : 'carta')})`, animationDelay: `${i * 60}ms` }"
          @click="choose(i)"
        >
          <img :src="assetUrl(card.icon)" alt="" class="art icon" />
          <span class="name">{{ card.name }}</span>
          <span class="about">{{ card.text }}</span>
          <span class="pips"><i v-for="n in card.max" :key="n" :class="{ full: n <= card.level }" /></span>
          <span class="price">
            <PixelText v-if="card.sold" text="Comprado" :size="2.2" ink="green" />
            <template v-else>
              <img :src="assetUrl('estrelinha_1')" alt="" class="art" />
              <PixelText :text="card.price" :size="3" :ink="card.price > shopStars ? 'red' : 'gold'" />
            </template>
          </span>
        </button>
      </div>

      <button type="button" data-focus class="wood" :class="{ on: focus === cards.length }" @click="nextWave">
        <PixelText :text="`Ir para a onda ${nextNumber}`" :size="3" />
      </button>
      <p class="hints"><PadGlyph name="dpad" /> escolher <PadGlyph name="x" /> comprar</p>
    </div>

    <!-- fim de partida -->
    <div v-else-if="phase === 'over'" class="screen dim">
      <PixelText :text="outcome.won ? 'A ceia está salva!' : 'Fim de jogo'" :size="wide ? 9 : 8" :ink="outcome.won ? 'gold' : 'red'" />
      <div class="paper result">
        <img :src="assetUrl(outcome.won ? 'heroi_vitoria' : 'heroi_derrota')" alt="" class="art hero" />
        <div class="score">
          <PixelText :text="shownScore" :size="9" ink="gold" />
          <span class="ink-text strong">pontos</span>
        </div>
        <dl class="stats">
          <div v-for="s in stats" :key="s.label"><dt>{{ s.label }}</dt><dd><PixelText :text="s.value" :size="4" ink="red" /></dd></div>
        </dl>
        <p v-if="keptBest" class="ink-text">A classificação mantém a sua melhor partida.</p>
      </div>
      <div class="buttons row">
        <button v-for="(action, i) in endActions" :key="action.label" type="button" data-focus class="wood" :class="{ on: focus === i }" @click="action.run">
          <PixelText :text="action.label" :size="2.6" />
        </button>
      </div>
    </div>

    <!-- ranking -->
    <div v-else-if="phase === 'ranking'" class="screen dim">
      <PixelText text="Defensores da ceia" :size="wide ? 7 : 6" ink="gold" />
      <div class="paper board">
        <p v-if="!rows.length" class="ink-text strong">{{ rankingLoading ? 'Carregando...' : 'Ninguém na classificação ainda. Seja o primeiro!' }}</p>
        <ol v-else>
          <li v-for="(row, i) in rows" :key="row.id" :class="{ me: row.me }" :style="{ animationDelay: `${i * 60}ms` }">
            <PixelText class="place" :text="row.position" :size="3" :ink="['gold', 'blue', 'red'][row.position - 1] || 'white'" />
            <span class="who">{{ row.name }}</span>
            <span class="kills">{{ row.kills }} abates</span>
            <PixelText class="reached" :text="row.won ? 'Venceu!' : `Onda ${row.wave}`" :size="2.4" :ink="row.won ? 'green' : 'white'" />
          </li>
        </ol>
      </div>
      <div class="buttons row">
        <button v-for="(action, i) in rankingActions" :key="action.label" type="button" data-focus class="wood" :class="{ on: focus === i }" @click="action.run">
          <PixelText :text="action.label" :size="2.6" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, computed, watch, onMounted, onUnmounted } from 'vue'
import { rankName } from '@/utils/rankLabel'
import api from '@/services/api'
import { useGameTheme } from '@/composables/useGameTheme'
import { BALANCE, UPGRADES } from './config'
import * as engine from './engine'
import { createInput, rumble } from './input'
import { loadAssets, assetUrl } from './assets'
import { render, renderMenu } from './render'
import { createSounds } from './sound'
import PixelText from './PixelText.vue'
import PadGlyph from './PadGlyph.vue'

const CONTROLS = [
  { pad: 'L', text: 'Andar' },
  { pad: 'R', text: 'Mirar' },
  { pad: 'R2', text: 'Atirar' },
  { pad: 'L2', text: 'Esquivar' },
  { pad: 'x', text: 'Escolher' },
  { pad: 'options', text: 'Pausar' },
]

const props = defineProps({
  title: { type: String, default: 'Ceia Sob Ataque' },
  config: { type: Object, default: () => ({}) },
  topInset: { type: Number, default: 0 },
  // sem token (preview do painel) não existe ranking
  publicToken: { type: String, default: '' },
  keptBest: { type: Boolean, default: false },
  playerName: { type: String, default: '' },
  // só o totem tem pra onde voltar; no link avulso e no preview não há saída
  canExit: { type: Boolean, default: false },
})

const emit = defineEmits(['finished', 'restarted', 'back-to-start', 'busy', 'exit'])

const { soundEnabled } = useGameTheme(props)
const sounds = createSounds(soundEnabled)
// volume da trilha em cada tela; fora dessas (totem parado no menu) ela não toca
const MUSIC = { playing: 0.04, shop: 0.06, paused: 0.02, over: 0.03, ranking: 0.03 }
let heartWait = 0 // coração batendo quando a vida está no fim

const rootRef = ref(null)
const canvasRef = ref(null)
const phase = ref('loading') // loading | error | menu | playing | paused | shop | over | ranking
const focus = ref(0)
const connected = ref(false)
const standard = ref(true)
const cards = ref([])
const shopStars = ref(0)
const shopClock = ref(BALANCE.shopSeconds)
const shopLeft = ref(1) // fração do tempo da loja que resta
const shopLife = ref('')
const nextNumber = ref(2)
const denied = ref('')
const outcome = shallowRef({ wave: 0, kills: 0, won: false, score: 0, combo: 0, seconds: 0 })
const shownScore = ref(0)
const rankingFromMenu = ref(false)
const wide = ref(true)
const unit = ref(1)
const ranking = ref([])
const rankingLoading = ref(false)

const RESULT_SECONDS = 8
const RANKING_SECONDS = 20
const LOCK_SECONDS = 0.4 // evita que o mesmo aperto escolha algo na tela seguinte

const input = createInput()
let assets = null
let run = null
let scale = 1
let worldWidth = 1280
let worldHeight = 720
let rafId = null
let lastFrame = 0
let clock = 0
let phaseTime = 0 // segundos na tela atual
let idleTime = 0
let endDelay = 0
let observer = null
let alive = true

const rootStyle = computed(() => ({
  top: `${props.topInset}px`,
  '--u': `${unit.value}px`,
  '--wood': `url(${assetUrl('botao')})`,
  '--paper': `url(${assetUrl('painel')})`,
}))

const waveSeconds = computed(() => {
  const value = Number(props.config?.ceia?.wave_seconds)
  return [20, 30, 45].includes(value) ? value : BALANCE.waveSeconds
})

const endActions = computed(() => [
  ...(props.publicToken ? [{ label: 'Ver classificação', run: openRanking }] : []),
  { label: 'Jogar de novo', run: restart },
  { label: 'Voltar ao início', run: backToStart },
])

const rankingActions = computed(() =>
  rankingFromMenu.value
    ? [{ label: 'Voltar', run: closeRanking }, { label: 'Jogar', run: begin }]
    : [{ label: 'Jogar de novo', run: restart }, { label: 'Voltar ao início', run: backToStart }]
)

const stats = computed(() => {
  const { wave, kills, combo, seconds } = outcome.value
  const clockText = `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`
  return [
    { label: 'Onda', value: wave },
    { label: 'Abates', value: kills },
    { label: 'Maior sequência', value: combo },
    { label: 'Tempo', value: clockText },
  ]
})

// os primeiros colocados e, se a pessoa ficou mais pra baixo, a linha dela no fim
const rows = computed(() => {
  const mine = props.playerName.trim().toLowerCase()
  const all = ranking.value.map((row, i) => ({
    ...row,
    position: i + 1,
    name: rankName(row),
    me: !rankingFromMenu.value && Boolean(mine) && row.name.trim().toLowerCase() === mine,
  }))
  const limit = wide.value ? 8 : 10
  const top = all.slice(0, limit)
  const me = all.find((row) => row.me)
  return me && me.position > limit ? [...top.slice(0, limit - 1), me] : top
})

function setPhase(value) {
  phase.value = value
  focus.value = 0
  phaseTime = 0
  idleTime = 0
}

function resize() {
  const canvas = canvasRef.value
  const root = rootRef.value
  if (!canvas || !root || !root.clientWidth || !root.clientHeight) return
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
  canvas.width = Math.round(root.clientWidth * dpr)
  canvas.height = Math.round(root.clientHeight * dpr)
  scale = Math.min(canvas.width, canvas.height) / BALANCE.shortSide
  worldWidth = canvas.width / scale
  worldHeight = canvas.height / scale
  unit.value = Math.min(root.clientWidth, root.clientHeight) / BALANCE.shortSide
  wide.value = root.clientWidth >= root.clientHeight * 1.2
  if (run) engine.resize(run, worldWidth, worldHeight)
  draw()
}

function draw() {
  if (!assets || !canvasRef.value) return
  const ctx = canvasRef.value.getContext('2d')
  if (run) render(ctx, assets, run, scale, clock)
  else renderMenu(ctx, assets, { width: worldWidth, height: worldHeight }, scale, clock)
}

async function load() {
  setPhase('loading')
  try {
    const loaded = await loadAssets()
    if (!alive) return
    assets = loaded
    setPhase('menu')
  } catch (err) {
    if (alive) setPhase('error')
  }
}

function begin() {
  if (!assets) return
  run = engine.createRun({ width: worldWidth, height: worldHeight, waveSeconds: waveSeconds.value })
  startWave()
}

function startWave() {
  engine.startWave(run)
  endDelay = 0
  setPhase('playing')
  heartWait = 0
  sounds.play('wave')
}

function refreshCards(ids) {
  cards.value = ids.map((id) => {
    const upgrade = UPGRADES[id]
    const sold = cards.value.some((c) => c.id === id && c.sold)
    const current = engine.level(run, id)
    return {
      id,
      name: upgrade.name,
      icon: upgrade.icon,
      rare: Boolean(upgrade.rare),
      sold,
      max: upgrade.max,
      level: current,
      text: upgrade.text[Math.min(sold ? current - 1 : current, upgrade.text.length - 1)],
      price: sold ? 0 : engine.priceOf(run, id),
    }
  })
  shopStars.value = run.stars
  shopLife.value = `${Math.ceil(run.hero.hp)}/${run.hero.maxHp}`
}

function openShop() {
  sounds.play('shop')
  cards.value = []
  refreshCards(engine.shopOffers(run))
  shopClock.value = BALANCE.shopSeconds
  shopLeft.value = 1
  denied.value = ''
  nextNumber.value = run.wave + 1
  setPhase('shop')
}

// cada carta da loja pode ser comprada uma vez por visita
function choose(index) {
  if (phase.value !== 'shop') return
  focus.value = index
  const card = cards.value[index]
  if (!card || card.sold) return
  if (!engine.buy(run, card.id)) {
    sounds.play('deny')
    denied.value = card.id
    setTimeout(() => (denied.value = ''), 300)
    return
  }
  card.sold = true
  sounds.play('buy')
  refreshCards(cards.value.map((c) => c.id))
}

function nextWave() {
  if (phase.value === 'shop') startWave()
}

function finish() {
  outcome.value = { ...engine.result(run), combo: run.bestCombo, seconds: run.elapsed }
  shownScore.value = 0
  setPhase('over')
  emit('finished', {
    score: outcome.value.score,
    maxScore: null,
    won: outcome.value.won,
    ceia: { wave: outcome.value.wave, kills: outcome.value.kills, won: outcome.value.won },
  })
}

function pause() {
  sounds.play('pause')
  setPhase('paused')
}

function resume() {
  if (phase.value !== 'paused' || !connected.value) return
  sounds.play('resume')
  setPhase('playing')
}

function restart() {
  emit('restarted')
  begin()
}

function backToStart() {
  run = null
  setPhase('menu')
  emit('back-to-start')
}

function closeRanking() {
  setPhase('menu')
}

function exit() {
  sounds.play('select')
  emit('exit')
}

async function openRanking() {
  if (!props.publicToken) return
  rankingFromMenu.value = phase.value === 'menu'
  setPhase('ranking')
  rankingLoading.value = true
  try {
    const { data } = await api.get(`/play/${props.publicToken}/ceia-ranking`)
    ranking.value = data.ranking || []
  } catch (err) {
    ranking.value = []
  } finally {
    rankingLoading.value = false
  }
}

// anda pro item mais próximo na direção apertada, como ele está arrumado na tela
function navigate(pad) {
  const dx = (pad.pressed.right ? 1 : 0) - (pad.pressed.left ? 1 : 0)
  const dy = dx ? 0 : (pad.pressed.down ? 1 : 0) - (pad.pressed.up ? 1 : 0)
  if (!dx && !dy) return
  const centers = Array.from(rootRef.value.querySelectorAll('[data-focus]'), (el) => {
    const box = el.getBoundingClientRect()
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 }
  })
  const from = centers[focus.value]
  if (!from) return
  let best = -1
  let bestCost = Infinity
  centers.forEach((to, i) => {
    const along = (to.x - from.x) * dx + (to.y - from.y) * dy
    if (along < 8) return
    const across = Math.abs((to.x - from.x) * dy) + Math.abs((to.y - from.y) * dx)
    // pro lado, só vale o que está na mesma fileira
    if (dx && across > along) return
    const cost = along + across * 2
    if (cost < bestCost) [best, bestCost] = [i, cost]
  })
  if (best < 0) return
  focus.value = best
  sounds.play('move')
}

function play(pad, dt) {
  if (run.status === 'fighting') {
    if (!pad.connected || pad.pressed.pause) return pause()
    engine.update(
      run,
      { moveX: pad.moveX, moveY: pad.moveY, aimX: pad.aimX, aimY: pad.aimY, fire: pad.held.fire, dash: pad.pressed.dash },
      dt
    )
  } else {
    // respiro depois da última queda, ainda animando os efeitos
    for (const effect of run.effects) effect.time += dt
    run.effects = run.effects.filter((e) => e.time < e.duration)
  }

  for (const name of run.events) {
    sounds.play(name)
    if (name === 'hurt') rumble(0.6, 160)
    if (name === 'bossDown' || name === 'dead') rumble(1, 350)
  }
  run.events.length = 0

  // avisa quando um chefe começa a preparar o golpe
  for (const enemy of run.enemies) {
    if (!enemy.boss) continue
    if (enemy.state === 'prepare' && !enemy.warned) sounds.play('warn')
    enemy.warned = enemy.state === 'prepare'
  }
  if (run.status === 'fighting' && run.hero.hp <= run.hero.maxHp * 0.3) {
    heartWait -= dt
    if (heartWait <= 0) {
      sounds.play('heartbeat')
      heartWait = 0.9
    }
  }

  if (run.status !== 'fighting') {
    endDelay += dt
    if (run.status === 'cleared' && endDelay >= 1.4) openShop()
    else if (run.status !== 'cleared' && endDelay >= 2.2) finish()
  }
}

function tick(now) {
  rafId = requestAnimationFrame(tick)
  const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000))
  lastFrame = now
  clock += dt

  const pad = input.poll()
  connected.value = pad.connected
  standard.value = pad.standard !== false

  const current = phase.value
  if (current === 'loading') return
  phaseTime += dt
  idleTime = pad.active ? 0 : idleTime + dt

  // ninguém no controle: devolve o totem pro próximo
  if (!['menu', 'error'].includes(current) && idleTime >= BALANCE.idleSeconds) return backToStart()

  const locked = phaseTime < LOCK_SECONDS
  const confirm = !locked && pad.pressed.confirm
  // na loja quem responde é a própria compra
  if (confirm && !['playing', 'shop'].includes(current)) sounds.play('select')

  if (current === 'error') {
    if (confirm) load()
  } else if (current === 'menu') {
    navigate(pad)
    if (props.canExit && !locked && pad.pressed.back) exit()
    else if (confirm && focus.value === 1) openRanking()
    else if (confirm || (!locked && pad.pressed.pause)) begin()
  } else if (current === 'playing') {
    play(pad, dt)
  } else if (current === 'paused') {
    navigate(pad)
    if (!locked && pad.pressed.pause) resume()
    else if (confirm) focus.value === 0 ? resume() : backToStart()
  } else if (current === 'shop') {
    navigate(pad)
    shopLeft.value = Math.max(0, 1 - phaseTime / BALANCE.shopSeconds)
    const left = Math.max(0, Math.ceil(BALANCE.shopSeconds - phaseTime))
    if (left !== shopClock.value && left > 0 && left <= 5) sounds.play('tick')
    shopClock.value = left
    if (phaseTime >= BALANCE.shopSeconds) nextWave()
    else if (confirm) focus.value === cards.value.length ? nextWave() : choose(focus.value)
  } else if (current === 'over') {
    navigate(pad)
    shownScore.value = Math.round(outcome.value.score * Math.min(1, phaseTime / 1.2))
    if (confirm) endActions.value[focus.value]?.run()
    else if (props.publicToken && phaseTime >= RESULT_SECONDS) openRanking()
  } else if (current === 'ranking') {
    navigate(pad)
    if (confirm) rankingActions.value[focus.value]?.run()
    else if (phaseTime >= RANKING_SECONDS) rankingFromMenu.value ? closeRanking() : backToStart()
  }

  draw()
}

function onVisibility() {
  if (document.hidden && phase.value === 'playing' && run?.status === 'fighting') pause()
}

function playMusic() {
  sounds.music(MUSIC[phase.value] || 0)
}
watch(phase, playMusic)

function unlockAudio() {
  sounds.unlock()
  playMusic()
}

// o totem não pode voltar sozinho enquanto alguém joga só pelo controle
watch(phase, (value) => emit('busy', !['loading', 'error', 'menu'].includes(value)))

onMounted(() => {
  observer = new ResizeObserver(resize)
  observer.observe(rootRef.value)
  resize()
  document.addEventListener('visibilitychange', onVisibility)
  window.addEventListener('pointerdown', unlockAudio)
  window.addEventListener('keydown', unlockAudio)
  sounds.unlock()
  lastFrame = performance.now()
  rafId = requestAnimationFrame(tick)
  load()
})

onUnmounted(() => {
  alive = false
  cancelAnimationFrame(rafId)
  observer?.disconnect()
  document.removeEventListener('visibilitychange', onVisibility)
  window.removeEventListener('pointerdown', unlockAudio)
  window.removeEventListener('keydown', unlockAudio)
  sounds.close()
})
</script>

<style scoped>
/* --u = 1 unidade do jogo (o lado menor da tela mede 720): as telas crescem junto com o canvas */
.ceia {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
  overflow: hidden;
  background-color: #3b0d14;
  color: #fff;
  font-family: 'Archivo Narrow', sans-serif;
  user-select: none;
}
.stage {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}
.art {
  image-rendering: pixelated;
  object-fit: contain;
}
.screen {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  /* "safe" mantém o topo alcançável quando a tela é baixa */
  justify-content: safe center;
  gap: calc(var(--u) * 20);
  overflow: hidden auto;
  padding: calc(var(--u) * 24);
  text-align: center;
  scrollbar-width: none;
  animation: fade 0.25s;
}
.dim {
  background: radial-gradient(circle, rgba(24, 5, 12, 0.72), rgba(10, 2, 6, 0.92));
}

/* ---- menu ---- */
.menu {
  justify-content: flex-start;
  gap: calc(var(--u) * 14);
  padding-top: calc(var(--u) * 92);
}
.menu .buttons.row {
  gap: calc(var(--u) * 34);
  margin: calc(var(--u) * 16) 0 calc(var(--u) * 8);
}
.tall .menu {
  gap: calc(var(--u) * 34);
  padding-top: calc(var(--u) * 200);
}
.logo {
  max-width: 50%;
  height: calc(var(--u) * 80);
  object-fit: contain;
}
.title {
  margin: 0;
  color: inherit;
  animation: sway 3.2s ease-in-out infinite;
  filter: drop-shadow(0 calc(var(--u) * 8) 0 rgba(0, 0, 0, 0.35));
}
.tagline {
  margin: 0;
  font-size: calc(var(--u) * 28);
  text-shadow: 0 2px 6px #000;
}
.buttons {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--u) * 14);
}
.buttons.row {
  flex-flow: row wrap;
  justify-content: center;
}
.status {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 10);
  margin: 0;
  padding: calc(var(--u) * 6) calc(var(--u) * 20);
  border-radius: calc(var(--u) * 8);
  background: rgba(20, 5, 10, 0.78);
  font-size: calc(var(--u) * 26);
  font-weight: 700;
}
.leave {
  cursor: pointer;
}
.waiting {
  color: #ffd84d;
  animation: blink 1.1s steps(2, jump-none) infinite;
}
.ready {
  color: #b6f5a0;
}
.controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: calc(var(--u) * 10) calc(var(--u) * 24);
  margin: 0;
  padding: calc(var(--u) * 12) calc(var(--u) * 24);
  border: calc(var(--u) * 3) solid #f2c14e;
  border-radius: calc(var(--u) * 8);
  background: rgba(42, 13, 18, 0.86);
  list-style: none;
}
.controls li {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 9);
  font-size: calc(var(--u) * 24);
  font-weight: 600;
}
.tall .controls {
  display: grid;
  grid-template-columns: repeat(2, auto);
  text-align: left;
}

/* ---- botões de madeira ---- */
.wood {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: calc(var(--u) * 230);
  height: calc(var(--u) * 82);
  padding: calc(var(--u) * 16) calc(var(--u) * 34) 0;
  /* em fatias, pra tábua esticar com o texto sem deformar as pontas */
  border: 1px solid transparent;
  border-image: var(--wood) 52 44 36 44 fill / calc(var(--u) * 38) calc(var(--u) * 32) calc(var(--u) * 26) stretch;
  filter: brightness(0.78);
  cursor: pointer;
  transition: transform 0.12s;
}
.wood.big {
  min-width: calc(var(--u) * 340);
  height: calc(var(--u) * 112);
  border-image-width: calc(var(--u) * 52) calc(var(--u) * 44) calc(var(--u) * 36);
}
.on {
  z-index: 1;
  outline: calc(var(--u) * 5) solid #ffe885;
  outline-offset: calc(var(--u) * 4);
  filter: brightness(1.12) drop-shadow(0 0 calc(var(--u) * 16) rgba(255, 190, 70, 0.75));
  transform: scale(1.06);
  animation: beat 0.9s ease-in-out infinite;
}

/* ---- pergaminho ---- */
.paper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--u) * 18);
  border: calc(var(--u) * 44) solid transparent;
  border-image: var(--paper) 56 48 fill / calc(var(--u) * 44) calc(var(--u) * 38) stretch;
  color: #4a2412;
  animation: unroll 0.3s ease-out;
}
.paper.small {
  min-width: calc(var(--u) * 460);
}
.ink-text {
  margin: 0;
  font-size: calc(var(--u) * 24);
}
.strong {
  font-weight: 700;
}
.result {
  width: calc(var(--u) * 640);
  max-width: 96%;
  gap: calc(var(--u) * 10);
}
.hero {
  height: calc(var(--u) * 150);
  margin-top: calc(var(--u) * -14);
}
.score {
  display: flex;
  align-items: baseline;
  gap: calc(var(--u) * 12);
}
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  width: 100%;
  margin: 0;
}
.stats div {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: calc(var(--u) * 8);
  border-left: calc(var(--u) * 2) dashed rgba(90, 39, 18, 0.35);
}
.stats div:first-child {
  border: 0;
}
.stats dt {
  font-size: calc(var(--u) * 20);
  font-weight: 700;
}
.stats dd {
  margin: 0;
}

/* ---- loja ---- */
.shop {
  gap: calc(var(--u) * 18);
}
.tall .shop {
  gap: calc(var(--u) * 34);
}
.purse {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: calc(var(--u) * 14);
}
.chip {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 10);
  height: calc(var(--u) * 54);
  padding: 0 calc(var(--u) * 18);
  border: calc(var(--u) * 3) solid #f2c14e;
  border-radius: calc(var(--u) * 6);
  background: #4a2016;
}
.chip img {
  height: calc(var(--u) * 36);
}
.timer {
  width: calc(var(--u) * 220);
}
.timer i {
  flex: 1;
  height: calc(var(--u) * 16);
  background: #1d080c;
}
.timer b {
  display: block;
  height: 100%;
  background: linear-gradient(#ffe07a 45%, #f2a52e 45%);
  transform-origin: left;
}
.late b {
  background: linear-gradient(#ff8b80 45%, #e02b3c 45%);
}
.cards {
  display: grid;
  grid-template-columns: repeat(4, auto);
  gap: calc(var(--u) * 24);
}
.tall .cards {
  grid-template-columns: repeat(2, auto);
}
.offer {
  --c: calc(var(--u) * 214);
  display: flex;
  flex-direction: column;
  align-items: center;
  width: var(--c);
  height: calc(var(--c) * 1.42);
  padding: calc(var(--c) * 0.15) calc(var(--c) * 0.13) calc(var(--c) * 0.11);
  background-position: center;
  background-size: 100% 100%;
  color: #4a2412;
  cursor: pointer;
  transition: transform 0.12s;
  animation: deal 0.3s backwards;
}
.tall .offer {
  --c: calc(var(--u) * 262);
}
.offer.on {
  transform: translateY(calc(var(--u) * -8)) scale(1.07);
  animation: none;
}
.offer.poor:not(.on),
.offer.sold {
  filter: grayscale(0.55) brightness(0.72);
}
.offer.denied {
  animation: shake 0.3s;
}
.icon {
  height: calc(var(--c) * 0.38);
}
.name {
  margin-top: calc(var(--c) * 0.04);
  font-size: calc(var(--c) * 0.118);
  font-weight: 700;
  line-height: 1.05;
}
.about {
  margin-top: calc(var(--c) * 0.025);
  font-size: calc(var(--c) * 0.088);
  font-weight: 500;
  line-height: 1.12;
}
.pips {
  display: flex;
  gap: calc(var(--c) * 0.03);
  margin-top: auto;
}
.pips i {
  width: calc(var(--c) * 0.075);
  height: calc(var(--c) * 0.05);
  background: rgba(90, 39, 18, 0.25);
}
.pips .full {
  background: #35b457;
}
.price {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 6);
  height: calc(var(--c) * 0.17);
  margin-top: calc(var(--c) * 0.035);
}
.price img {
  height: 100%;
}
.hints {
  display: flex;
  align-items: center;
  gap: calc(var(--u) * 10);
  margin: 0;
  font-size: calc(var(--u) * 24);
  font-weight: 600;
}
.hints .pad:nth-child(n + 2) {
  margin-left: calc(var(--u) * 18);
}
.bump {
  animation: bump 0.25s;
}

/* ---- ranking ---- */
.board {
  width: calc(var(--u) * 760);
  max-width: 98%;
}
.board ol {
  width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
}
.board li {
  display: grid;
  grid-template-columns: calc(var(--u) * 58) 1fr auto calc(var(--u) * 132);
  align-items: center;
  gap: calc(var(--u) * 12);
  height: calc(var(--u) * 44);
  font-size: calc(var(--u) * 25);
  animation: deal 0.3s backwards;
}
.tall .board li {
  height: calc(var(--u) * 66);
}
.board li:nth-child(odd) {
  background: rgba(122, 59, 28, 0.13);
}
.board li.me {
  background: #ffd84d;
}
.who {
  overflow: hidden;
  font-weight: 700;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.kills {
  font-size: calc(var(--u) * 21);
}

@keyframes fade {
  from { opacity: 0; }
}
@keyframes sway {
  50% { transform: translateY(calc(var(--u) * -8)) rotate(-0.6deg); }
}
@keyframes beat {
  50% { outline-color: #ffffff; }
}
@keyframes blink {
  to { opacity: 0.35; }
}
@keyframes unroll {
  from { transform: scaleY(0.2); }
}
@keyframes deal {
  from { opacity: 0; transform: translateY(calc(var(--u) * 40)); }
}
@keyframes shake {
  25% { transform: translateX(calc(var(--u) * -9)); }
  75% { transform: translateX(calc(var(--u) * 9)); }
}
@keyframes bump {
  40% { transform: scale(1.35); }
}
</style>
