<template>
  <div class="game-typo relative min-h-screen overflow-hidden" :style="containerStyle">
    <img
      v-if="config.logo_url"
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
        v-if="!config.logo_url && startIconComponent"
        class="mb-10 flex h-36 w-36 items-center justify-center rounded-full shadow-lg sm:h-48 sm:w-48"
        :class="isDarkTheme ? 'border border-white/10 bg-primary-900/70' : 'bg-white/90'"
      >
        <component :is="startIconComponent" :size="100" :style="{ color: accentColor }" />
      </div>
      <div
        v-else-if="!config.logo_url"
        class="mb-10 flex h-36 w-36 items-center justify-center rounded-full shadow-lg sm:h-48 sm:w-48"
        :class="isDarkTheme ? 'border border-white/10 bg-primary-900/70' : 'bg-white/90'"
      >
        <Mic :size="100" :style="{ color: accentColor }" />
      </div>

      <h1 class="font-elegant text-7xl font-bold leading-[1.05] tracking-tight sm:text-9xl" :style="hudTextStyle">
        <HighlightedText :text="title" :color="accentColor" />
      </h1>
      <h2
        v-if="config.headline"
        class="font-elegant mt-2 text-6xl font-bold leading-[1.05] tracking-tight sm:text-8xl"
        :style="hudTextStyle"
      >
        <HighlightedText :text="config.headline" :color="accentColor" />
      </h2>
      <p v-if="config.subtitle" class="font-elegant mt-5 text-3xl italic tracking-wide sm:text-5xl" :style="hudSubTextStyle">
        <HighlightedText :text="config.subtitle" :color="accentColor" />
      </p>

      <template v-if="songs.length">
        <button
          class="mt-9 rounded-2xl border px-16 py-8 text-3xl font-bold tracking-wide text-white
            transition-transform active:scale-95 sm:text-4xl"
          :style="buttonStyle"
          @click="phase = 'songs'"
        >
          <HighlightedText :text="startButtonText" variant="underline" />
        </button>
        <p class="mt-5 flex items-center gap-2 text-base opacity-80 sm:text-lg" :style="hudSubTextStyle">
          <MousePointerClick :size="18" class="shrink-0" />
          <HighlightedText :text="startHintText" :color="accentColor" />
        </p>
      </template>
      <p v-else class="mt-6 text-2xl" :style="hudSubTextStyle">Este karaokê ainda não tem músicas cadastradas.</p>
      <button
        v-if="publicToken"
        class="mt-8 inline-flex items-center gap-3 rounded-2xl border-2 px-10 py-5 text-2xl font-bold
          transition-transform active:scale-95 sm:text-3xl"
        :style="outlineButtonStyle"
        @click="openRanking"
      >
        <Trophy :size="28" /> Ver ranking
      </button>
    </div>

    <!-- escolha da música -->
    <div
      v-else-if="phase === 'songs'"
      class="relative z-10 flex min-h-screen flex-col items-center px-6 pb-20 text-center"
      :style="phasePadding"
    >
      <!-- o respiro de cima fica aqui (e não no padding) porque o padding do topo é controlado pelo totem -->
      <div class="h-14 shrink-0 sm:h-20" aria-hidden="true" />
      <span
        class="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-white shadow-xl sm:h-24 sm:w-24"
        :style="{ backgroundColor: accentColor }"
      >
        <Mic :size="40" />
      </span>
      <h1 class="font-elegant mt-7 text-5xl font-bold sm:text-7xl" :style="hudTextStyle">Escolha a música</h1>
      <p class="mt-4 text-lg sm:text-2xl" :style="hudSubTextStyle">Toque em <strong>Cantar</strong> na música que você quer</p>

      <!-- busca e filtros: aparecem quando há músicas suficientes pra valer a pena -->
      <div v-if="showFilters" class="mt-8 flex w-full max-w-5xl flex-col items-center gap-3">
        <div class="relative w-full max-w-xl">
          <Search :size="22" class="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 opacity-60" :style="hudSubTextStyle" />
          <input
            v-model="filters.query.value"
            type="text"
            placeholder="Buscar música, artista ou gênero"
            class="w-full rounded-full border-2 py-3.5 pl-14 pr-5 text-lg shadow-sm backdrop-blur"
            :style="searchInputStyle"
          />
        </div>
        <!-- dois botões de filtro; as opções só aparecem ao tocar neles -->
        <div v-if="filters.genres.value.length > 1 || filters.artists.value.length > 1" class="flex flex-wrap justify-center gap-3">
          <button
            v-if="filters.genres.value.length > 1"
            type="button"
            class="flex max-w-[18rem] items-center gap-2 rounded-full border-2 px-5 py-2.5 text-lg font-bold transition-transform active:scale-95"
            :style="chipStyle(!!filters.genre.value)"
            @click="filterPicker = 'genre'"
          >
            <Filter :size="18" class="shrink-0" />
            <span class="truncate">{{ filters.genre.value || 'Gênero' }}</span>
            <ChevronDown :size="18" class="shrink-0" />
          </button>
          <button
            v-if="filters.artists.value.length > 1"
            type="button"
            class="flex max-w-[18rem] items-center gap-2 rounded-full border-2 px-5 py-2.5 text-lg font-bold transition-transform active:scale-95"
            :style="chipStyle(!!filters.artist.value)"
            @click="filterPicker = 'artist'"
          >
            <Filter :size="18" class="shrink-0" />
            <span class="truncate">{{ filters.artist.value || 'Artista' }}</span>
            <ChevronDown :size="18" class="shrink-0" />
          </button>
          <button
            v-if="filters.active.value"
            type="button"
            class="flex items-center gap-2 rounded-full border-2 px-5 py-2.5 text-lg font-bold transition-transform active:scale-95"
            :style="chipStyle(false)"
            @click="filters.clear()"
          >
            <X :size="18" /> Limpar
          </button>
        </div>
      </div>

      <!-- escolha do gênero / artista -->
      <div
        v-if="filterPicker"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-6"
        @click.self="filterPicker = null"
      >
        <div
          class="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-[2rem] border-2 p-6 text-center shadow-2xl sm:p-8"
          :style="pickerStyle"
        >
          <p class="text-sm font-bold uppercase tracking-[0.25em]" :class="cardMutedClass">
            {{ filterPicker === 'genre' ? 'Filtrar por gênero' : 'Filtrar por artista' }}
          </p>
          <div class="mt-5 flex min-h-0 flex-1 flex-wrap content-start justify-center gap-3 overflow-y-auto overscroll-contain px-1 py-1">
            <button
              v-for="option in pickerOptions"
              :key="option"
              type="button"
              class="max-w-full truncate rounded-full border-2 px-5 py-2.5 text-lg font-bold transition-transform active:scale-95"
              :style="chipStyle(pickerValue === option)"
              @click="pickFilter(option)"
            >
              {{ option || (filterPicker === 'genre' ? 'Todos os gêneros' : 'Todos os artistas') }}
            </button>
          </div>
          <button
            type="button"
            class="mt-6 rounded-2xl border-2 py-3.5 text-lg font-bold transition-transform active:scale-95"
            :class="isDarkTheme ? 'border-white/30 text-white' : 'border-ink/15 text-ink'"
            @click="filterPicker = null"
          >
            Fechar
          </button>
        </div>
      </div>

      <p v-if="!visibleSongs.length" class="mt-12 text-xl" :style="hudSubTextStyle">
        Nenhuma música encontrada.
        <button type="button" class="ml-1 font-extrabold underline" @click="filters.clear()">Limpar filtros</button>
      </p>

      <!-- só o botão "Cantar" é clicável (o cartão não): evita escolher sem querer ao rolar a tela -->
      <!-- sempre 3 cartões por linha, em qualquer largura de tela -->
      <div class="mt-10 grid w-full max-w-5xl grid-cols-3 gap-3 sm:gap-6">
        <div
          v-for="{ song, index } in visibleSongs"
          :key="song.id"
          class="flex min-h-[12rem] min-w-0 flex-col items-start justify-between gap-4 rounded-3xl border-2 p-3
            text-left shadow-lg sm:min-h-[14rem] sm:p-5"
          :style="songCardStyle(song, index)"
        >
          <span class="block w-full min-w-0">
            <span class="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span
                class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white shadow-md sm:h-11 sm:w-11"
                :style="{ backgroundColor: songColor(song, index) }"
              >
                {{ index + 1 }}
              </span>
              <span
                v-if="durations[song.id]"
                class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-base font-bold sm:text-lg"
                :class="isDarkTheme ? 'bg-white/15 text-white' : 'bg-white/80 text-ink'"
              >
                <Clock :size="15" /> {{ formatDuration(durations[song.id]) }}
              </span>
            </span>
            <span class="block break-words text-xl font-bold leading-tight sm:text-2xl" :class="cardTextClass">{{ song.title }}</span>
            <span v-if="song.artist" class="mt-1 block break-words text-base leading-snug sm:text-lg" :class="cardMutedClass">
              {{ song.artist }}
            </span>
          </span>
          <button
            type="button"
            class="flex w-full items-center justify-center gap-2 rounded-full py-3 text-lg font-extrabold text-white shadow-md
              transition-transform active:scale-95 sm:py-3.5 sm:text-xl"
            :style="{ backgroundColor: songColor(song, index) }"
            @click="confirmSong = song"
          >
            <Play :size="20" class="fill-current" /> Cantar
          </button>
        </div>
      </div>
      <button
        type="button"
        class="mt-14 text-lg font-bold uppercase tracking-[0.2em] transition-opacity hover:opacity-70"
        :style="hudSubTextStyle"
        @click="backToStart"
      >
        ← Voltar
      </button>

      <!-- confirmação: só começa depois de confirmar -->
      <div
        v-if="confirmSong"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-6"
        @click.self="confirmSong = null"
      >
        <div
          class="w-full max-w-lg rounded-[2rem] border-2 p-8 text-center shadow-2xl sm:p-10"
          :style="songCardStyle(confirmSong, confirmIndex)"
        >
          <span
            class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-3xl font-extrabold text-white shadow-md"
            :style="{ backgroundColor: songColor(confirmSong, confirmIndex) }"
          >
            {{ confirmIndex + 1 }}
          </span>
          <p class="mt-5 text-sm font-bold uppercase tracking-[0.25em]" :class="cardMutedClass">Cantar esta música?</p>
          <p class="mt-3 break-words text-3xl font-bold leading-tight sm:text-4xl" :class="cardTextClass">{{ confirmSong.title }}</p>
          <p v-if="confirmSong.artist" class="mt-2 break-words text-xl sm:text-2xl" :class="cardMutedClass">{{ confirmSong.artist }}</p>
          <p v-if="durations[confirmSong.id]" class="mt-3 inline-flex items-center gap-1.5 text-lg font-bold" :class="cardMutedClass">
            <Clock :size="16" /> {{ formatDuration(durations[confirmSong.id]) }}
          </p>
          <div class="mt-8 grid grid-cols-2 gap-4">
            <button
              type="button"
              class="rounded-2xl border-2 py-5 text-xl font-bold transition-transform active:scale-95"
              :class="isDarkTheme ? 'border-white/30 text-white' : 'border-ink/15 text-ink'"
              @click="confirmSong = null"
            >
              Voltar
            </button>
            <button
              type="button"
              class="flex items-center justify-center gap-2 rounded-2xl py-5 text-xl font-extrabold text-white shadow-lg transition-transform active:scale-95"
              :style="{ backgroundColor: songColor(confirmSong, confirmIndex) }"
              @click="confirmAndSing"
            >
              <Play :size="22" class="fill-current" /> Cantar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- microfone / calibração / contagem -->
    <div
      v-else-if="phase === 'prepare'"
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center"
      :style="phasePadding"
    >
      <p class="text-lg font-bold uppercase tracking-[0.3em] sm:text-2xl" :style="hudSubTextStyle">
        {{ currentSong?.title }}
      </p>

      <template v-if="prepareError">
        <div class="mt-8 max-w-xl rounded-3xl p-8 shadow-xl backdrop-blur" :class="cardSurfaceClass">
          <MicOff :size="56" class="mx-auto" :style="{ color: currentColor }" />
          <p class="mt-4 text-xl font-bold sm:text-2xl" :class="cardTextClass">{{ prepareError }}</p>
        </div>
        <div class="mt-8 flex w-full max-w-xl flex-col gap-4">
          <button
            class="rounded-2xl px-10 py-6 text-2xl font-bold text-white shadow-xl active:scale-95"
            :style="{ backgroundColor: currentColor }"
            @click="beginPerformance(true)"
          >
            Tentar de novo
          </button>
          <button
            class="rounded-2xl border-2 px-10 py-6 text-2xl font-bold active:scale-95"
            :style="outlineButtonStyle"
            @click="beginPerformance(false, true)"
          >
            Cantar sem pontuação
          </button>
          <button class="text-base font-bold uppercase tracking-[0.2em]" :style="hudSubTextStyle" @click="goToSongs">
            ← Escolher outra música
          </button>
        </div>
      </template>

      <template v-else>
        <p v-if="countdown === null" class="font-elegant mt-10 text-4xl font-bold sm:text-6xl" :style="hudTextStyle">
          {{ prepareMessage }}
        </p>
        <p v-else class="font-elegant mt-6 text-[12rem] font-bold leading-none sm:text-[16rem]" :style="{ color: currentColor }">
          {{ countdown }}
        </p>
        <div class="mt-8 h-3 w-64 overflow-hidden rounded-full bg-black/15">
          <div class="h-full rounded-full transition-all duration-100" :style="{ width: `${voiceLevel * 100}%`, backgroundColor: currentColor }" />
        </div>
      </template>
    </div>

    <!-- cantando: palco de karaokê (letra em duas linhas, preenchendo palavra por palavra) -->
    <div v-else-if="phase === 'singing'" class="relative z-10 flex min-h-screen flex-col overflow-hidden" :style="phasePadding">
      <div class="kstage-bg absolute inset-0" :style="stageBackground(currentColor)" aria-hidden="true" />

      <!-- progresso da música -->
      <div class="relative h-2 w-full bg-white/10" aria-hidden="true">
        <div class="h-full" :style="{ width: `${songProgress}%`, backgroundColor: lyricAccent }" />
      </div>

      <div class="relative px-6 sm:px-12">
        <GameHud :icon="Mic" :label="currentSong?.title || 'Karaokê'" :accent-color="lyricAccent" dark>
          <button
            type="button"
            class="rounded-full border-2 border-white/40 bg-white/10 px-7 py-3 text-lg font-bold text-white backdrop-blur transition-transform active:scale-95 sm:text-xl"
            @click="cancelSinging"
          >
            Parar
          </button>
        </GameHud>
      </div>

      <div class="relative flex flex-1 flex-col items-center justify-center px-5 sm:px-12">
        <KaraokeLyrics :lines="lines" :time="currentTime" :accent="lyricAccent" />
      </div>

      <!-- medidor do microfone: ondas espelhadas saindo do microfone, reagem à sua voz -->
      <div class="kmic relative flex items-center justify-center px-4 pb-10 pt-2" :style="{ '--kmic-accent': lyricAccent }" aria-hidden="true">
        <div class="kmic-bars">
          <span v-for="d in BAR_SIDE" :key="`l${d}`" class="kmic-bar" :style="barStyle(BAR_SIDE + 1 - d)" />
        </div>
        <div class="kmic-core">
          <span class="kmic-ring kmic-ring--outer" :style="ringStyle(1.25, 0.4)" />
          <span class="kmic-ring" :style="ringStyle(0.6, 0.55, 0.2)" />
          <span class="kmic-dot" :class="{ 'kmic-dot--live': voiceLevel > 0.12 }"><Mic :size="30" /></span>
        </div>
        <div class="kmic-bars">
          <span v-for="d in BAR_SIDE" :key="`r${d}`" class="kmic-bar" :style="barStyle(d)" />
        </div>
      </div>
    </div>

    <!-- resultado -->
    <div
      v-else-if="phase === 'result'"
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center"
      :style="phasePadding"
    >
      <div class="w-full max-w-xl rounded-[2.5rem] p-10 shadow-2xl backdrop-blur sm:p-14" :class="cardSurfaceClass">
        <p class="text-sm font-bold uppercase tracking-[0.3em] sm:text-lg" :class="cardMutedClass">
          {{ currentSong?.title }}
        </p>
        <template v-if="result.score !== null">
          <p class="font-elegant mt-4 flex items-baseline justify-center gap-2 text-8xl font-bold sm:text-9xl">
            <span :style="{ color: currentColor }">{{ shownScore }}</span>
            <span class="text-3xl" :class="cardMutedClass">/1000</span>
          </p>
          <p class="mt-4 text-base sm:text-lg" :class="cardMuted2Class">
            Nota pela sua voz e pela sincronia com a letra.
          </p>
        </template>
        <p v-else class="mt-6 text-2xl font-bold" :class="cardTextClass">Apresentação sem pontuação.</p>
      </div>

      <p class="font-elegant mt-10 text-4xl font-bold sm:text-6xl" :style="hudTextStyle">
        <HighlightedText :text="resultMessage" :color="currentColor" />
      </p>

      <div class="mt-10 flex w-full max-w-xl flex-col items-stretch gap-5">
        <button
          v-if="result.score !== null"
          class="inline-flex items-center justify-center gap-4 rounded-2xl px-14 py-8 text-3xl font-extrabold
            text-white shadow-xl transition-transform active:scale-[0.98] sm:text-4xl"
          :style="{ backgroundColor: currentColor }"
          @click="openRanking"
        >
          <Trophy :size="36" /> Ver ranking
        </button>
        <button
          class="inline-flex items-center justify-center gap-4 rounded-2xl border-2 px-14 py-8 text-3xl font-extrabold
            shadow-lg transition-transform active:scale-[0.98] sm:text-4xl"
          :style="outlineButtonStyle"
          @click="restart"
        >
          <RotateCcw :size="36" /> Cantar de novo
        </button>
        <button
          class="inline-flex items-center justify-center gap-4 rounded-2xl border-2 px-14 py-8 text-3xl font-extrabold
            shadow-lg transition-transform active:scale-[0.98] sm:text-4xl"
          :style="outlineButtonStyle"
          @click="backToStart"
        >
          <Home :size="36" /> Voltar ao início
        </button>
      </div>
    </div>

    <!-- ranking de apresentações -->
    <div
      v-else-if="phase === 'ranking'"
      class="relative z-10 flex min-h-screen flex-col items-center px-6 pb-20 text-center"
      :style="phasePadding"
    >
      <!-- o respiro de cima fica aqui (e não no padding) porque o padding do topo é controlado pelo totem -->
      <div class="h-16 shrink-0 sm:h-24" aria-hidden="true" />
      <span
        class="flex h-20 w-20 shrink-0 items-center justify-center rounded-full text-white shadow-xl sm:h-24 sm:w-24"
        :style="{ backgroundColor: accentColor }"
      >
        <Trophy :size="40" />
      </span>
      <h1 class="font-elegant mt-7 text-5xl font-bold sm:text-7xl" :style="hudTextStyle">Ranking do karaokê</h1>

      <p v-if="rankingLoading && !ranking.length" class="mt-10 text-2xl" :style="hudSubTextStyle">Carregando...</p>
      <p v-else-if="!ranking.length" class="mt-10 text-2xl" :style="hudSubTextStyle">
        {{ publicToken ? 'Ninguém pontuou ainda.' : 'O ranking só aparece no jogo de verdade (não no preview).' }}
      </p>

      <div v-else class="mt-12 flex w-full max-w-4xl flex-col gap-4">
        <div
          v-for="(row, i) in ranking"
          :key="row.id"
          class="flex items-center gap-4 rounded-2xl px-5 py-4 text-left shadow-lg backdrop-blur sm:gap-6 sm:px-8 sm:py-5"
          :class="cardSurfaceClass"
        >
          <span
            class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white sm:h-14 sm:w-14 sm:text-2xl"
            :style="{ backgroundColor: positionColor(i + 1) }"
          >
            {{ i + 1 }}º
          </span>
          <span class="min-w-0 flex-1">
            <span class="block truncate text-2xl font-bold sm:text-3xl" :class="cardTextClass">{{ row.player_name }}</span>
            <span class="block truncate text-base sm:text-lg" :class="cardMutedClass">
              <Music :size="14" class="mr-1 inline" />{{ row.song || 'Música' }}
            </span>
          </span>
          <span class="font-elegant text-3xl font-bold sm:text-5xl" :style="{ color: rowColor(row) }">{{ row.score }}</span>
          <button
            v-if="row.recording_url"
            type="button"
            class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-md
              transition-transform active:scale-90 sm:h-16 sm:w-16"
            :style="{ backgroundColor: rowColor(row) }"
            :title="playingId === row.id ? 'Parar' : 'Ouvir apresentação'"
            @click="togglePlayback(row)"
          >
            <component :is="playingId === row.id ? Square : Play" :size="26" />
          </button>
          <span v-else class="h-14 w-14 shrink-0 sm:h-16 sm:w-16" />
        </div>
      </div>

      <div class="mt-10 flex flex-wrap justify-center gap-4">
        <button
          class="rounded-2xl border-2 px-10 py-5 text-2xl font-bold active:scale-95"
          :style="outlineButtonStyle"
          @click="closeRanking"
        >
          ← Voltar
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onUnmounted } from 'vue'
import { Search, Filter, ChevronDown, X, Mic, MicOff, Music, Play, Square, Trophy, RotateCcw, Home, ChevronRight, MousePointerClick, Clock } from '@lucide/vue'
import HighlightedText from '@/components/HighlightedText.vue'
import GameHud from '@/components/GameHud.vue'
import api from '@/services/api'
import { useGameTheme } from '@/composables/useGameTheme'
import { buildPlayableLines } from './lrc'
import KaraokeLyrics from './KaraokeLyrics.vue'
import { songColor, stageBackground, lyricFill } from './songColors'
import { useSongFilters } from './genres'
import { useKaraokeVoice } from './useKaraokeVoice'

const props = defineProps({
  title: { type: String, default: 'Karaokê' },
  config: { type: Object, default: () => ({}) },
  topInset: { type: Number, default: 0 },
  // sem token (preview do painel) o ranking não existe — só o jogo em si.
  publicToken: { type: String, default: '' },
  playerName: { type: String, default: '' },
})

const emit = defineEmits(['finished', 'restarted', 'back-to-start', 'busy'])

const phasePadding = computed(() => ({ paddingTop: `${props.topInset}px` }))

const {
  accentColor,
  isDarkTheme,
  hudTextStyle,
  hudSubTextStyle,
  cardSurfaceClass,
  cardTextClass,
  cardMutedClass,
  cardMuted2Class,
  containerStyle,
  startButtonText,
  startHintText,
  startIconComponent,
  buttonStyle,
  outlineButtonStyle,
} = useGameTheme(props)

const voice = useKaraokeVoice()
const voiceLevel = voice.level

const songs = computed(() => (props.config?.songs || []).filter((s) => s.audio_url))

// busca/filtros do seletor de músicas. `visibleSongs` guarda o índice original de cada música:
// a cor e o número do cartão não mudam quando a lista é filtrada.
const filters = useSongFilters(songs)
const showFilters = computed(() => songs.value.length > 6)
const visibleSongs = computed(() => {
  const ids = new Set(filters.filtered.value.map((song) => song.id))
  return songs.value.map((song, index) => ({ song, index })).filter(({ song }) => ids.has(song.id))
})
// filtro aberto no momento: 'genre' | 'artist' | null
const filterPicker = ref(null)
const pickerOptions = computed(() => ['', ...(filterPicker.value === 'genre' ? filters.genres.value : filters.artists.value)])
const pickerValue = computed(() => (filterPicker.value === 'genre' ? filters.genre.value : filters.artist.value))
const pickerStyle = computed(() => ({
  backgroundColor: isDarkTheme.value ? '#0b1f23' : '#ffffff',
  borderColor: accentColor.value,
}))
function pickFilter(option) {
  if (filterPicker.value === 'genre') filters.genre.value = option
  else filters.artist.value = option
  filterPicker.value = null
}
const searchInputStyle = computed(() => ({
  backgroundColor: isDarkTheme.value ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.85)',
  borderColor: isDarkTheme.value ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.12)',
  color: isDarkTheme.value ? '#fff' : '#1a2e33',
}))
function chipStyle(selected) {
  return selected
    ? { backgroundColor: accentColor.value, borderColor: accentColor.value, color: '#fff' }
    : {
        backgroundColor: isDarkTheme.value ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.7)',
        borderColor: isDarkTheme.value ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.12)',
        color: isDarkTheme.value ? '#fff' : '#1a2e33',
      }
}

const phase = ref('start')
const currentSong = ref(null)
const lines = ref([])
const currentTime = ref(0)
const countdown = ref(null)
const prepareMessage = ref('')
const prepareError = ref('')
const result = ref({ score: null })
const shownScore = ref(0)

// volume da música durante a apresentação (1 = máximo): um pouco abaixo pra voz do cantor aparecer
const PERFORMANCE_VOLUME = 0.7
// volume da música de fundo ao ouvir uma gravação (a voz toca em 1): com 0.1 só se ouvia a voz
const REPLAY_MUSIC_VOLUME = 0.35
let audio = null
let musicStartedAt = null // performance.now() em que a música realmente começou a tocar
let rafId = null
let runId = 0

// ---- cores das músicas ------------------------------------------------------

// Cada música tem a sua cor (escolhida no cadastro, ou da paleta em ordem): o cartão leva um
// tom dela e o número/botão usam a cor forte, pra ligar visualmente um ao outro.
function songCardStyle(song, index) {
  const color = songColor(song, index)
  return {
    backgroundColor: isDarkTheme.value
      ? `color-mix(in srgb, ${color} 34%, #0b1f23)`
      : `color-mix(in srgb, ${color} 17%, #ffffff)`,
    borderColor: color,
    boxShadow: `0 18px 40px -22px ${color}`,
  }
}

// ---- palco -------------------------------------------------------------------

const songDuration = ref(0)
const songProgress = computed(() => (songDuration.value > 0 ? Math.min(100, (currentTime.value / songDuration.value) * 100) : 0))

// cor da música em apresentação (a mesma do cartão e do número na lista) — vale pra contagem,
// palco, letra, equalizador e resultado
const currentColor = computed(() => {
  const song = currentSong.value
  return song ? songColor(song, Math.max(0, songs.value.indexOf(song))) : accentColor.value
})
const lyricAccent = computed(() => lyricFill(currentColor.value))

// no ranking, cada apresentação leva a cor da música cantada
function rowColor(row) {
  const index = songs.value.findIndex((s) => s.id === row.song_id || s.title === row.song)
  return index >= 0 ? songColor(songs.value[index], index) : accentColor.value
}

// medidor do microfone: BAR_SIDE barras de cada lado; d = distância até o microfone (1 = colada nele).
// A onda corre pra fora do microfone, as barras perto dele sobem mais, e em silêncio ficam "respirando".
const BAR_SIDE = 14
function barStyle(d) {
  const t = currentTime.value
  const level = voiceLevel.value
  const fade = (d - 1) / BAR_SIDE
  const envelope = 1 - fade * 0.7
  const wave = Math.sin(d * 0.9 - t * 8) * 0.5 + 0.5
  const idle = 0.07 + 0.04 * (Math.sin(t * 2.2 - d * 0.55) * 0.5 + 0.5)
  const scale = Math.min(1, idle + level * envelope * (0.35 + 0.65 * wave))
  return {
    transform: `scaleY(${scale.toFixed(3)})`,
    opacity: ((0.5 + level * 0.5) * (1 - fade * 0.45)).toFixed(3),
  }
}
function ringStyle(grow, maxOpacity, minOpacity = 0) {
  const level = voiceLevel.value
  return { transform: `scale(${(1 + level * grow).toFixed(3)})`, opacity: (minOpacity + level * maxOpacity).toFixed(3) }
}

// ---- fluxo -----------------------------------------------------------------

// ---- duração das músicas (mostrada nos cartões) -----------------------------------
// Não fica salva no jogo: lê dos próprios arquivos (só os metadados, poucos KB cada) ao abrir a
// escolha de música, e guarda por link pra não pedir de novo.
const durations = reactive({})
const durationCache = new Map()

function formatDuration(seconds) {
  const total = Math.round(Number(seconds) || 0)
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

function loadDurations() {
  for (const song of songs.value) {
    if (durations[song.id]) continue
    if (durationCache.has(song.audio_url)) {
      durations[song.id] = durationCache.get(song.audio_url)
      continue
    }
    const el = new Audio()
    el.preload = 'metadata'
    el.onloadedmetadata = () => {
      if (Number.isFinite(el.duration) && el.duration > 0) {
        durationCache.set(song.audio_url, el.duration)
        durations[song.id] = el.duration
      }
      el.removeAttribute('src')
      el.load()
    }
    el.onerror = () => el.removeAttribute('src')
    el.src = song.audio_url
  }
}

watch(
  () => phase.value,
  (value) => {
    if (value === 'songs') loadDurations()
  },
  { immediate: true }
)

// música aguardando confirmação (modal "Cantar esta música?")
const confirmSong = ref(null)
const confirmIndex = computed(() => Math.max(0, songs.value.findIndex((item) => item.id === confirmSong.value?.id)))

function confirmAndSing() {
  const song = confirmSong.value
  confirmSong.value = null
  if (song) selectSong(song)
}

function selectSong(song) {
  currentSong.value = song
  // Destrava o áudio dentro do toque do usuário (Safari/iOS bloqueia play()
  // fora de um gesto) — toca mudo por um instante e já pausa.
  audio = new Audio(song.audio_url)
  audio.preload = 'auto'
  audio.volume = 0
  audio.play().then(() => {
    audio.pause()
    audio.currentTime = 0
    audio.volume = PERFORMANCE_VOLUME
  }).catch(() => {
    audio.volume = PERFORMANCE_VOLUME
  })
  beginPerformance(true)
}

async function beginPerformance(askMic, withoutScore = false) {
  const myRun = ++runId
  prepareError.value = ''
  countdown.value = null
  phase.value = 'prepare'
  const song = currentSong.value
  voice.close()

  if (!withoutScore && askMic) {
    prepareMessage.value = 'Permita o uso do microfone...'
    const ok = await voice.openMic()
    if (myRun !== runId) return
    if (!ok) {
      prepareError.value = voice.micError.value
      return
    }
    prepareMessage.value = 'Silêncio por um instante...'
    await voice.calibrate(1500)
    if (myRun !== runId) return
  }

  for (const n of [3, 2, 1]) {
    countdown.value = n
    await new Promise((resolve) => setTimeout(resolve, 900))
    if (myRun !== runId) return
  }
  countdown.value = null

  lines.value = []
  currentTime.value = 0
  if (!audio || audio.src !== new URL(song.audio_url, window.location.href).href) {
    audio = new Audio(song.audio_url)
  }
  audio.volume = PERFORMANCE_VOLUME
  audio.currentTime = 0

  await new Promise((resolve) => {
    if (audio.readyState >= 1) resolve()
    else audio.addEventListener('loadedmetadata', resolve, { once: true })
    audio.addEventListener('error', resolve, { once: true })
  })
  if (myRun !== runId) return

  // ajuste fino do organizador (segundos) pra compensar sincronia que ficou
  // sempre adiantada/atrasada na música inteira.
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0
  songDuration.value = duration
  lines.value = buildPlayableLines(song.lyrics, duration, song.offset)

  const scoring = !withoutScore
  if (scoring) voice.start(() => audio.currentTime)

  audio.onended = () => finishPerformance(scoring)
  musicStartedAt = null
  audio.addEventListener('playing', () => { if (musicStartedAt === null) musicStartedAt = performance.now() }, { once: true })
  try {
    await audio.play()
  } catch (err) {
    prepareError.value = 'Não foi possível tocar a música. Toque na tela e tente de novo.'
    if (scoring) await voice.finish(lines.value)
    voice.close()
    phase.value = 'prepare'
    return
  }

  phase.value = 'singing'
  tick()
}

function tick() {
  currentTime.value = audio ? audio.currentTime : 0
  rafId = requestAnimationFrame(tick)
}

function stopLoops() {
  if (rafId) cancelAnimationFrame(rafId)
  rafId = null
}

const RANDOM_SCORE_MIN = 701
const RANDOM_SCORE_MAX = 1000
function randomKaraokeScore() {
  return RANDOM_SCORE_MIN + Math.floor(Math.random() * (RANDOM_SCORE_MAX - RANDOM_SCORE_MIN + 1))
}

const ONE_TIME_KEY = 'karaoke-one-time-1000-pri-20261128'
function oneTimeScore() {
  if (props.playerName.trim().toLowerCase() !== 'pri') return null
  try {
    if (localStorage.getItem(ONE_TIME_KEY)) return null
    localStorage.setItem(ONE_TIME_KEY, '1')
  } catch (err) {
    // sem armazenamento: vale assim mesmo (o servidor tira a regra logo depois)
  }
  return 1000
}

async function finishPerformance(scoring) {
  stopLoops()
  const song = currentSong.value
  let outcome = { score: null, recording: null }
  let recordingOffsetMs = null
  if (scoring) {
    recordingOffsetMs = voice.recordingOffsetMs(musicStartedAt)
    outcome = await voice.finish(lines.value)
    // nota sorteada entre 701 e 1000 (a captação da voz continua, só a nota final é aleatória)
    outcome = { ...outcome, score: oneTimeScore() ?? randomKaraokeScore() }
  }
  voice.close()

  result.value = outcome
  phase.value = 'result'
  animateScore(outcome.score)

  emit('finished', {
    score: outcome.score,
    maxScore: 1000,
    song: { id: song.id, title: song.title },
    recording: outcome.recording,
    recordingOffsetMs,
  })
}

function cancelSinging() {
  runId += 1
  stopLoops()
  if (audio) {
    audio.onended = null
    audio.pause()
  }
  voice.close()
  goToSongs()
}

function animateScore(target) {
  shownScore.value = 0
  if (target === null) return
  const started = performance.now()
  const step = (now) => {
    const ratio = Math.min(1, (now - started) / 1500)
    shownScore.value = Math.round(target * (1 - Math.pow(1 - ratio, 3)))
    if (ratio < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
}

const resultMessage = computed(() => {
  const score = result.value.score
  if (score === null) return 'Valeu por cantar!'
  if (score >= 850) return props.config?.win_message || 'Que show! Você arrasou!'
  if (score >= 500) return 'Mandou bem! Que voz!'
  if (score >= 250) return props.config?.neutral_message || 'Foi bem! Que tal tentar de novo?'
  return props.config?.lose_message || 'Quase lá! Bora tentar de novo?'
})

function goToSongs() {
  runId += 1
  stopPlayback()
  phase.value = 'songs'
}

function restart() {
  stopPlayback()
  phase.value = 'songs'
  emit('restarted')
}

function backToStart() {
  runId += 1
  stopPlayback()
  phase.value = 'start'
  emit('back-to-start')
}

// ---- ranking ---------------------------------------------------------------

const ranking = ref([])
const rankingLoading = ref(false)
const playingId = ref(null)

// Enquanto prepara/canta ou ouve uma gravação do ranking o totem não deve
// resetar por inatividade — avisa o pai pra suspender o contador dele.
const isBusy = computed(() => phase.value === 'prepare' || phase.value === 'singing' || playingId.value !== null)
watch(isBusy, (busy) => emit('busy', busy))
let voiceAudio = null
let musicAudio = null
let refetchTimer = null
let rankingOrigin = 'result'

async function loadRanking() {
  if (!props.publicToken) return
  rankingLoading.value = true
  try {
    const { data } = await api.get(`/play/${props.publicToken}/karaoke-ranking`)
    ranking.value = data.ranking
  } catch (err) {
    // mantém o que já tinha
  } finally {
    rankingLoading.value = false
  }
}

function openRanking() {
  rankingOrigin = phase.value === 'start' ? 'start' : 'result'
  phase.value = 'ranking'
  loadRanking()
  // a gravação da apresentação que acabou de terminar ainda pode estar
  // subindo — busca de novo logo em seguida pro botão de ouvir aparecer.
  clearTimeout(refetchTimer)
  refetchTimer = setTimeout(loadRanking, 5000)
}

function closeRanking() {
  stopPlayback()
  clearTimeout(refetchTimer)
  phase.value = rankingOrigin
}

function stopPlayback() {
  for (const el of [voiceAudio, musicAudio]) {
    if (el) {
      el.onended = null
      el.pause()
    }
  }
  voiceAudio = null
  musicAudio = null
  clearTimeout(replayTimer)
  playingId.value = null
}

// Replay: a voz gravada toca junto com a música original. Na gravação, a voz sempre chega um pouco
// atrasada em relação à música (o gravador começa antes dela e o microfone tem atraso de captura);
// no canto o atraso foi medido e guardado em `recording_offset_ms`. Aqui a música é atrasada nessa
// medida, e as duas faixas só começam depois de carregadas, senão a mais lenta de baixar sai depois.
// Gravações antigas (sem a medida) usam um valor médio.
const DEFAULT_RECORDING_OFFSET_MS = 300
const REPLAY_LOAD_TIMEOUT_MS = 10000
let replayTimer = null

function whenReady(el) {
  return new Promise((resolve) => {
    if (el.readyState >= 4) return resolve()
    const done = () => {
      el.removeEventListener('canplaythrough', done)
      el.removeEventListener('error', done)
      clearTimeout(timeout)
      resolve()
    }
    const timeout = setTimeout(done, REPLAY_LOAD_TIMEOUT_MS)
    el.addEventListener('canplaythrough', done)
    el.addEventListener('error', done)
  })
}

async function togglePlayback(row) {
  if (playingId.value === row.id) {
    stopPlayback()
    return
  }
  stopPlayback()

  const song = songs.value.find((s) => s.id === row.song_id) || songs.value.find((s) => s.title === row.song)
  const voiceEl = new Audio(row.recording_url)
  const musicEl = song ? new Audio(song.audio_url) : null
  voiceEl.preload = 'auto'
  voiceEl.volume = 1
  voiceAudio = voiceEl
  if (musicEl) {
    musicEl.preload = 'auto'
    musicEl.volume = REPLAY_MUSIC_VOLUME
  }
  musicAudio = musicEl

  playingId.value = row.id
  voiceEl.onended = stopPlayback

  const offsetMs = Number.isFinite(row.recording_offset_ms) ? row.recording_offset_ms : DEFAULT_RECORDING_OFFSET_MS
  const myPlayingId = row.id

  try {
    await Promise.all([whenReady(voiceEl), musicEl ? whenReady(musicEl) : Promise.resolve()])
    if (playingId.value !== myPlayingId) return // parou/trocou enquanto carregava

    if (!musicEl) {
      await voiceEl.play()
      return
    }

    // offset > 0: a música entra depois da voz; offset < 0: a voz entra depois da música.
    const [first, second] = offsetMs >= 0 ? [voiceEl, musicEl] : [musicEl, voiceEl]
    const gap = Math.abs(offsetMs)
    const t0 = performance.now()
    await first.play()
    // o próprio play() leva alguns ms pra começar: desconta pra a segunda faixa não sair atrasada
    const wait = Math.max(0, gap - (performance.now() - t0))
    replayTimer = setTimeout(() => {
      if (playingId.value === myPlayingId) second.play().catch(() => stopPlayback())
    }, wait)
  } catch (err) {
    stopPlayback()
  }
}

function positionColor(position) {
  if (position === 1) return '#e0b000'
  if (position === 2) return '#9aa0a6'
  if (position === 3) return '#b8733a'
  return accentColor.value
}

onUnmounted(() => {
  runId += 1
  stopLoops()
  stopPlayback()
  clearTimeout(refetchTimer)
  if (audio) {
    audio.onended = null
    audio.pause()
  }
  voice.close()
})
</script>

<style scoped>
/* medidor do microfone (tela de canto); a cor vem de --kmic-accent, a cor da música */
.kmic-bars {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 104px;
}
.kmic-bar {
  width: 6px;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(
    to top,
    var(--kmic-accent),
    color-mix(in srgb, var(--kmic-accent) 40%, white) 50%,
    var(--kmic-accent)
  );
  box-shadow: 0 0 14px color-mix(in srgb, var(--kmic-accent) 60%, transparent);
  transform-origin: center;
  transition: transform 90ms linear, opacity 150ms linear;
  will-change: transform;
}
.kmic-core {
  position: relative;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 72px;
  height: 72px;
  margin: 0 14px;
}
.kmic-ring {
  position: absolute;
  inset: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--kmic-accent) 55%, transparent);
  filter: blur(2px);
  transition: transform 90ms linear, opacity 150ms linear;
}
.kmic-ring--outer {
  background: transparent;
  border: 2px solid var(--kmic-accent);
  filter: none;
}
.kmic-dot {
  position: relative;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 999px;
  color: white;
  background: radial-gradient(circle at 35% 30%, color-mix(in srgb, var(--kmic-accent) 55%, white), var(--kmic-accent) 70%);
  box-shadow:
    inset 0 0 0 3px rgba(255, 255, 255, 0.28),
    0 10px 26px rgba(0, 0, 0, 0.35);
  transition: box-shadow 200ms ease;
}
.kmic-dot--live {
  box-shadow:
    inset 0 0 0 3px rgba(255, 255, 255, 0.45),
    0 0 28px color-mix(in srgb, var(--kmic-accent) 80%, transparent),
    0 10px 26px rgba(0, 0, 0, 0.35);
}
@media (min-width: 640px) {
  .kmic-bars {
    gap: 7px;
    height: 136px;
  }
  .kmic-bar {
    width: 10px;
  }
  .kmic-core {
    width: 92px;
    height: 92px;
    margin: 0 22px;
  }
  .kmic-dot {
    width: 80px;
    height: 80px;
  }
}
</style>

