<template>
  <div class="game-typo relative min-h-screen overflow-hidden" :style="containerStyle">
    <!-- 1. tela inicial -->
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
        <Drama v-else :size="100" :style="{ color: iconColor }" />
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

    <!-- 2. montar as equipes -->
    <div
      v-else-if="phase === 'setup'"
      class="relative z-10 flex min-h-screen flex-col items-center px-5 py-10 text-center sm:px-10"
      :style="phasePadding"
    >
      <div class="h-6 shrink-0 sm:h-10" />
      <h2 class="font-elegant text-4xl font-bold sm:text-7xl" :style="hudTextStyle">Monte as equipes</h2>
      <p class="mt-2 text-base sm:text-2xl" :style="hudSubTextStyle">Dupla ou time: escolha o boneco e, se quiser, escreva quem joga.</p>

      <div class="mt-6 flex items-center gap-3">
        <span class="text-lg font-bold sm:text-2xl" :style="hudSubTextStyle">Equipes</span>
        <button
          v-for="n in [2, 3, 4]"
          :key="n"
          type="button"
          class="h-14 w-14 rounded-2xl border-2 text-2xl font-extrabold transition-transform active:scale-95 sm:h-16 sm:w-16 sm:text-3xl"
          :style="teamCount === n ? { ...buttonStyle, color: '#fff' } : outlineButtonStyle"
          @click="teamCount = n"
        >
          {{ n }}
        </button>
      </div>

      <div class="mt-6 flex w-full max-w-2xl flex-col gap-4">
        <div
          v-for="(team, i) in teamDrafts.slice(0, teamCount)"
          :key="i"
          class="rounded-3xl border-2 p-4 text-left shadow-lg sm:p-5"
          :class="cardSurfaceClass"
          :style="{ borderColor: TEAM_COLORS[i] }"
        >
          <div class="flex items-center gap-3">
            <MimicaAvatar :avatar="avatarOptions[team.avatar]" :color="TEAM_COLORS[i]" :size="56" />
            <input
              v-model="team.name"
              type="text"
              maxlength="24"
              class="min-w-0 flex-1 rounded-xl border-0 bg-transparent text-2xl font-extrabold outline-none sm:text-4xl"
              :class="cardTextClass"
              :placeholder="DEFAULT_TEAM_NAMES[i]"
            />
          </div>
          <input
            v-model="team.members"
            type="text"
            maxlength="60"
            class="mt-3 w-full rounded-xl border border-black/10 bg-black/5 px-4 py-3 text-base outline-none sm:text-xl"
            :class="cardTextClass"
            placeholder="Participantes (opcional) — ex: Ana e Bia"
          />
          <div class="mt-3 flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="(opt, oi) in avatarOptions"
              :key="oi"
              type="button"
              class="shrink-0 rounded-full p-0.5 transition-transform active:scale-90"
              :style="{ boxShadow: team.avatar === oi ? `0 0 0 3px ${TEAM_COLORS[i]}` : 'none', opacity: team.avatar === oi ? 1 : 0.7 }"
              @click="team.avatar = oi"
            >
              <MimicaAvatar :avatar="opt" :color="TEAM_COLORS[i]" :size="44" />
            </button>
          </div>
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

    <!-- 3. ver a palavra (segurar ou QR) -->
    <div
      v-else-if="phase === 'reveal'"
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-10 text-center"
      :style="phasePadding"
    >
      <MimicaAvatar :avatar="avatarOptions[currentTeam.avatar]" :color="currentTeam.color" :size="96" />
      <p class="font-elegant mt-3 text-4xl font-bold sm:text-6xl" :style="{ color: currentTeam.color }">{{ currentTeam.name }}</p>
      <p v-if="currentTeam.members" class="mt-1 text-lg font-semibold sm:text-2xl" :style="hudSubTextStyle">{{ currentTeam.members }}</p>
      <p class="mt-4 max-w-md text-xl font-bold sm:text-3xl" :style="hudTextStyle">
        Escolham quem faz a mímica. Só essa pessoa pode ver a palavra!
      </p>
      <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span v-if="wordEntry.category" class="rounded-full px-4 py-1.5 text-base font-extrabold text-white shadow sm:text-xl" :style="{ backgroundColor: currentTeam.color }">
          {{ wordEntry.category }}
        </span>
        <span class="inline-flex items-center gap-1 rounded-full px-4 py-1.5 text-base font-extrabold shadow sm:text-xl" :class="[cardSurfaceClass, cardTextClass]">
          <MdiIcon v-for="n in 3" :key="n" :path="mdiStar" :size="20" :color="n <= wordEntry.difficulty ? '#f4b400' : 'rgba(148,163,184,0.5)'" />
          <span class="ml-1">{{ diffInfo.label }}<template v-if="diffInfo.bonus"> · +{{ diffInfo.bonus }} no dado</template></span>
        </span>
        <span v-if="modePool.length > 1 || mode !== 'mimica'" class="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-base font-extrabold text-white shadow sm:text-xl" style="background-color: #7c3aed">
          <MdiIcon :path="modeInfo.icon" :size="22" /> {{ modeInfo.label }}
        </span>
      </div>
      <p v-if="mode !== 'mimica'" class="mt-2 max-w-md text-base font-semibold sm:text-xl" :style="hudSubTextStyle">{{ modeInfo.hint }}</p>

      <div v-if="!qrUrl" class="mt-7 flex w-full max-w-md flex-col items-center gap-3">
        <div
          class="flex min-h-[6.5rem] w-full items-center justify-center rounded-3xl px-4 py-4 text-4xl font-extrabold shadow-xl sm:min-h-[9rem] sm:text-6xl"
          :class="[cardSurfaceClass, cardTextClass]"
        >
          <span v-if="holding">{{ word }}</span>
          <span v-else class="tracking-[0.4em] opacity-25">••••••</span>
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
          <MdiIcon :path="mdiEye" :size="30" /> Segure para ver a palavra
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
        <button
          v-if="!swapped"
          type="button"
          class="inline-flex items-center gap-2 text-base font-bold opacity-80 sm:text-xl"
          :style="hudSubTextStyle"
          @click="swapWord"
        >
          <MdiIcon :path="mdiSwapHorizontal" :size="22" /> Trocar a palavra (1 vez)
        </button>
      </div>

      <div v-else class="mt-6 flex flex-col items-center gap-3">
        <img :src="qrUrl" alt="QR" class="h-56 w-56 rounded-3xl bg-white p-3 shadow-xl sm:h-80 sm:w-80" />
        <p class="max-w-sm text-base font-semibold sm:text-xl" :style="hudSubTextStyle">O mímico escaneia com o celular e vê a palavra. Ninguém mais!</p>
      </div>

      <button
        v-if="seen || qrUrl"
        type="button"
        class="mt-6 w-full max-w-md rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl transition-transform active:scale-95 sm:py-7 sm:text-4xl"
        :style="buttonStyle"
        @click="startActing"
      >
        Começar a mímica!
      </button>
    </div>

    <!-- 4. contagem regressiva -->
    <div
      v-else-if="phase === 'acting'"
      class="mm-acting relative z-10 flex min-h-screen flex-col items-center justify-center px-5 py-10 text-center"
      :class="timeLeft <= 10 ? 'mm-urgent' : ''"
      :style="phasePadding"
    >
      <div class="flex items-center gap-3">
        <MimicaAvatar :avatar="avatarOptions[currentTeam.avatar]" :color="currentTeam.color" :size="52" />
        <p class="text-2xl font-extrabold uppercase tracking-widest sm:text-4xl" :style="{ color: currentTeam.color }">{{ currentTeam.name }}</p>
      </div>

      <div
        class="relative flex items-center justify-center"
        :class="mode === 'desenho' ? 'mt-3 h-32 w-32 sm:h-44 sm:w-44' : 'mt-6 h-72 w-72 sm:h-[28rem] sm:w-[28rem]'"
      >
        <span class="mm-pulse absolute inset-0 rounded-full" :style="{ backgroundColor: ringColor }" />
        <svg viewBox="0 0 100 100" class="absolute inset-0 h-full w-full -rotate-90">
          <circle cx="50" cy="50" r="44" fill="none" :stroke="isDarkTheme ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.1)'" stroke-width="7" />
          <circle
            cx="50" cy="50" r="44" fill="none" :stroke="ringColor" stroke-width="7" stroke-linecap="round"
            :stroke-dasharray="CIRC" :stroke-dashoffset="CIRC * (1 - timeLeft / turnSeconds)"
          />
        </svg>
        <div class="relative flex h-[78%] w-[78%] flex-col items-center justify-center rounded-full shadow-2xl" :class="cardSurfaceClass">
          <span
            class="font-elegant font-bold leading-none tabular-nums"
            :class="mode === 'desenho' ? 'text-5xl sm:text-7xl' : 'text-8xl sm:text-[10rem]'"
            :style="{ color: ringColor }"
          >{{ Math.ceil(timeLeft) }}</span>
          <span v-if="mode !== 'desenho'" class="mt-1 text-sm font-bold uppercase tracking-[0.3em] opacity-50 sm:text-xl" :class="cardTextClass">segundos</span>
        </div>
      </div>

      <div v-if="mode === 'desenho'" class="mt-4 w-full max-w-xl">
        <MimicaCanvas :color="currentTeam.color" />
      </div>

      <p
        class="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2 text-base font-extrabold shadow sm:text-xl"
        :class="timeLeft > turnSeconds / 2 ? 'mm-badge text-white' : 'opacity-0'"
        :style="{ backgroundColor: '#f59e0b' }"
      >
        <MdiIcon :path="mdiLightningBolt" :size="22" /> Acertar agora = 2 dados!
      </p>
      <p class="mt-3 inline-flex items-center gap-2 text-lg font-semibold sm:text-2xl" :style="hudSubTextStyle">
        <MdiIcon :path="modeInfo.icon" :size="24" /> {{ modeInfo.label }}: {{ modeInfo.hint }} Equipe: chutem!
      </p>
      <div class="mt-6 grid w-full max-w-md grid-cols-2 gap-3">
        <button type="button" class="inline-flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-4 py-5 text-xl font-extrabold text-white shadow-lg active:scale-95 sm:py-7 sm:text-3xl" @click="endRound(true)">
          <MdiIcon :path="mdiCheck" :size="30" /> Acertaram!
        </button>
        <button type="button" class="rounded-2xl border-2 px-4 py-5 text-xl font-bold active:scale-95 sm:py-7 sm:text-3xl" :style="outlineButtonStyle" @click="endRound(false)">
          Não deu
        </button>
      </div>
    </div>

    <!-- 6. vitória -->
    <div
      v-else-if="phase === 'win'"
      class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-8 text-center"
      :style="phasePadding"
    >
      <span class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <i v-for="c in confetti" :key="c.id" class="mm-confetti absolute block" :style="c.style" />
      </span>
      <MdiIcon :path="mdiTrophy" :size="120" color="#f4b400" class="mm-bounce" />
      <div class="mm-bounce mt-4"><MimicaAvatar :avatar="avatarOptions[currentTeam.avatar]" :color="currentTeam.color" :size="120" /></div>
      <p class="font-elegant mt-4 text-5xl font-bold sm:text-8xl" :style="{ color: currentTeam.color }">{{ currentTeam.name }}</p>
      <p v-if="currentTeam.members" class="mt-1 text-xl font-semibold sm:text-3xl" :style="hudSubTextStyle">{{ currentTeam.members }}</p>
      <p class="font-elegant mt-2 text-3xl font-bold sm:text-6xl" :style="hudTextStyle">venceu a partida!</p>
      <div class="mt-6 w-full max-w-md rounded-3xl p-4 text-left shadow-xl" :class="[cardSurfaceClass, cardTextClass]">
        <div class="grid grid-cols-[minmax(0,1fr)_repeat(4,2.6rem)] items-center gap-x-2 gap-y-2 text-sm sm:grid-cols-[minmax(0,1fr)_repeat(4,3.6rem)] sm:text-lg">
          <span />
          <span v-for="h in STAT_HEADERS" :key="h.label" class="text-center opacity-60" :title="h.title"><MdiIcon :path="h.icon" :size="20" class="mx-auto" /></span>
          <template v-for="(t, ti) in teams" :key="ti">
            <span class="flex min-w-0 items-center gap-2 font-bold">
              <MimicaAvatar :avatar="avatarOptions[t.avatar]" :color="t.color" :size="28" /><span class="truncate">{{ t.name }}</span>
            </span>
            <span class="text-center font-extrabold">{{ t.stats.hits }}</span>
            <span class="text-center font-extrabold">{{ t.stats.fastest === null ? '–' : `${Math.round(t.stats.fastest)}s` }}</span>
            <span class="text-center font-extrabold">{{ t.stats.steals }}</span>
            <span class="text-center font-extrabold">{{ t.stats.bad }}</span>
          </template>
        </div>
        <p class="mt-2 text-xs opacity-60 sm:text-sm">Acertos · mais rápida · roubos · casas ruins</p>
      </div>
      <div class="mt-6 flex w-full max-w-md flex-col gap-3">
        <button class="inline-flex items-center justify-center gap-3 rounded-2xl border px-8 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:text-4xl" :style="buttonStyle" @click="startMatch">
          <MdiIcon :path="mdiReload" :size="30" /> Jogar de novo
        </button>
        <button class="inline-flex items-center justify-center gap-3 rounded-2xl border-2 px-8 py-5 text-xl font-extrabold active:scale-95 sm:text-3xl" :style="outlineButtonStyle" @click="backToStart">
          <MdiIcon :path="mdiHome" :size="28" /> Voltar ao início
        </button>
      </div>
    </div>

    <!-- 5. tabuleiro (resultado da rodada, dado e avanço) -->
    <div
      v-else
      class="relative z-10 flex min-h-screen flex-col items-center px-4 pb-6 pt-14 sm:px-10 sm:pb-8 sm:pt-20"
      :style="phasePadding"
    >
      <div class="flex w-full max-w-xl flex-wrap justify-center gap-2">
        <div
          v-for="(team, i) in teams"
          :key="i"
          class="flex items-center gap-2 rounded-full border-2 py-1 pl-1 pr-3 text-sm font-bold backdrop-blur sm:text-lg"
          :class="[cardSurfaceClass, cardTextClass]"
          :style="{ borderColor: i === current ? team.color : 'transparent', boxShadow: i === current ? `0 0 0 3px ${team.color}55` : '' }"
        >
          <MimicaAvatar :avatar="avatarOptions[team.avatar]" :color="team.color" :size="30" />
          <span class="max-w-[7rem] truncate">{{ team.name }}</span>
          <span class="tabular-nums opacity-60">{{ team.pos }}/{{ GOAL }}</span>
        </div>
      </div>

      <div class="mt-4 text-center">
        <template v-if="phase === 'steal'">
          <p class="font-elegant text-3xl font-bold sm:text-5xl" :style="{ color: '#f59e0b' }">Hora do roubo!</p>
          <p class="mt-1 text-lg sm:text-2xl" :style="hudSubTextStyle">
            {{ timedOut ? 'Tempo esgotado.' : 'Não deu.' }} <b :style="{ color: stealer.color }">{{ stealer.name }}</b> pode roubar a vez!
          </p>
        </template>
        <template v-else>
          <p class="font-elegant text-3xl font-bold sm:text-5xl" :style="{ color: roundOk ? '#16a34a' : '#ef4444' }">
            {{ stolen ? 'Roubo bem-sucedido!' : roundOk ? 'Acertaram!' : timedOut && !stealTried ? 'Tempo esgotado!' : 'Não foi dessa vez' }}
          </p>
          <p class="mt-1 text-lg sm:text-2xl" :style="hudSubTextStyle">A palavra era: <b :style="hudTextStyle">{{ word }}</b></p>
        </template>
      </div>

      <!-- trilha -->
      <div class="relative mt-4 w-full max-w-xl overflow-hidden rounded-[2rem] border-2 shadow-xl" :class="boardSurfaceClass" style="aspect-ratio: 100 / 108">
        <svg viewBox="0 0 100 108" class="absolute inset-0 h-full w-full">
          <polyline :points="trackPoints" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" />
          <polyline :points="trackPoints" fill="none" :stroke="isDarkTheme ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.95)'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
          <polyline :points="trackPoints" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="0.5" stroke-dasharray="1.5 2.5" stroke-linecap="round" stroke-linejoin="round" />

          <g v-for="node in nodes" :key="node.n">
            <circle
              :cx="node.x" :cy="node.y" :r="node.n === GOAL ? 8.4 : 6.6"
              :fill="nodeFill(node.n)" stroke="#fff" stroke-width="1.2"
            />
            <path
              v-if="nodeIcon(node.n)"
              :d="nodeIcon(node.n)"
              :transform="`translate(${node.x - 4.2} ${node.y - 4.2}) scale(${8.4 / 24})`"
              fill="#fff"
            />
            <text v-else :x="node.x" :y="node.y + 2.2" text-anchor="middle" font-size="6" font-weight="800" :fill="isDarkTheme ? '#fff' : '#475569'">{{ node.n }}</text>
            <text v-if="nodeIcon(node.n)" :x="node.x" :y="node.y + 11" text-anchor="middle" font-size="3.6" font-weight="800" :fill="isDarkTheme ? 'rgba(255,255,255,0.7)' : 'rgba(71,85,105,0.8)'">{{ node.n }}</text>
          </g>
          <!-- largada -->
          <circle :cx="START.x" :cy="START.y" r="7" fill="#334155" stroke="#fff" stroke-width="1.2" />
          <path :d="mdiFlagCheckered" :transform="`translate(${START.x - 4.2} ${START.y - 4.2}) scale(${8.4 / 24})`" fill="#fff" />
          <text :x="START.x + 10" :y="START.y + 2" font-size="4.4" font-weight="800" :fill="isDarkTheme ? '#fff' : '#334155'">Largada</text>
        </svg>

        <!-- peças -->
        <div
          v-for="(team, i) in teams"
          :key="`p${i}`"
          class="mm-pawn absolute"
          :class="i === roller ? 'mm-pawn-active' : ''"
          :style="pawnStyle(team, i)"
        >
          <MimicaAvatar :avatar="avatarOptions[team.avatar]" :color="team.color" :size="pawnSize" />
        </div>
      </div>

      <!-- roubo, dado e controles -->
      <div class="mt-4 flex w-full max-w-xl flex-col items-center gap-3">
        <template v-if="phase === 'steal'">
          <div class="flex items-center gap-3">
            <MimicaAvatar :avatar="avatarOptions[stealer.avatar]" :color="stealer.color" :size="56" />
            <span class="font-elegant text-6xl font-bold tabular-nums sm:text-8xl" :style="{ color: stealLeft <= 3 ? '#ef4444' : '#f59e0b' }">{{ Math.ceil(stealLeft) }}</span>
          </div>
          <p class="text-center text-base font-semibold sm:text-xl" :style="hudSubTextStyle">Chutem a palavra! Se acertar, {{ stealer.name }} joga o dado.</p>
          <div class="grid w-full grid-cols-2 gap-3">
            <button type="button" class="inline-flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-4 py-4 text-xl font-extrabold text-white shadow-lg active:scale-95 sm:py-6 sm:text-3xl" @click="resolveSteal(true)">
              <MdiIcon :path="mdiCheck" :size="28" /> Roubaram!
            </button>
            <button type="button" class="rounded-2xl border-2 px-4 py-4 text-xl font-bold active:scale-95 sm:py-6 sm:text-3xl" :style="outlineButtonStyle" @click="resolveSteal(false)">
              Ninguém acertou
            </button>
          </div>
        </template>

        <template v-else-if="phase === 'challenge'">
          <div class="w-full rounded-3xl p-5 text-center shadow-xl" :class="[cardSurfaceClass, cardTextClass]">
            <p class="text-sm font-extrabold uppercase tracking-[0.3em]" :style="{ color: '#ec4899' }">Desafio! Todos participam</p>
            <p class="mt-2 text-2xl font-extrabold leading-snug sm:text-4xl">{{ challengeText }}</p>
          </div>
          <div class="grid w-full grid-cols-2 gap-3">
            <button type="button" class="inline-flex items-center justify-center gap-2 rounded-2xl bg-green-600 px-4 py-4 text-xl font-extrabold text-white shadow-lg active:scale-95 sm:py-6 sm:text-3xl" @click="resolveChallenge(true)">
              <MdiIcon :path="mdiCheck" :size="28" /> Cumpriram! +{{ CHALLENGE_REWARD }}
            </button>
            <button type="button" class="rounded-2xl border-2 px-4 py-4 text-xl font-bold active:scale-95 sm:py-6 sm:text-3xl" :style="outlineButtonStyle" @click="resolveChallenge(false)">
              Pular
            </button>
          </div>
        </template>

        <template v-else-if="roundOk">
          <div v-if="dice.length" class="flex items-center justify-center gap-4">
            <div
              v-for="(d, di) in dice"
              :key="di"
              class="flex items-center justify-center rounded-3xl bg-white shadow-xl transition-transform"
              :class="[phase === 'rolling' ? 'mm-roll' : '', dice.length > 1 ? 'h-24 w-24 sm:h-32 sm:w-32' : 'h-28 w-28 sm:h-40 sm:w-40', phase !== 'rolling' && dice.length > 1 && di === diceChosen ? 'scale-110 ring-4 ring-amber-400' : phase !== 'rolling' && dice.length > 1 ? 'opacity-50' : '']"
            >
              <MdiIcon :path="DICE[d]" :size="dice.length > 1 ? diceIconSize * 0.72 : diceIconSize" color="#1f2937" />
            </div>
          </div>
          <button
            v-if="phase === 'roundEnd'"
            type="button"
            class="inline-flex w-full items-center justify-center gap-3 rounded-2xl border px-10 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:text-4xl"
            :style="buttonStyle"
            @click="rollDice"
          >
            <MdiIcon :path="mdiDiceMultiple" :size="32" />
            {{ speedBonus ? 'Rolar 2 dados (rápido!)' : stolen ? `${roller_.name}: rolar o dado` : 'Rolar o dado' }}
          </button>
          <p v-if="phase === 'roundEnd' && wordBonus" class="text-center text-base font-bold sm:text-xl" :style="hudSubTextStyle">
            Palavra {{ diffInfo.label.toLowerCase() }}: +{{ wordBonus }} {{ wordBonus === 1 ? 'casa' : 'casas' }} no dado
          </p>
          <p v-for="(line, li) in moveLines" :key="li" class="text-center text-lg font-extrabold sm:text-3xl" :style="hudTextStyle">{{ line }}</p>
        </template>

        <button
          v-if="(!roundOk && phase === 'roundEnd') || phase === 'moved'"
          type="button"
          class="inline-flex w-full items-center justify-center gap-3 rounded-2xl border px-10 py-5 text-2xl font-extrabold text-white shadow-xl active:scale-95 sm:text-4xl"
          :style="buttonStyle"
          @click="nextTurn"
        >
          {{ playAgain ? 'Jogar de novo!' : 'Próxima equipe' }} <MdiIcon :path="mdiArrowRight" :size="30" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'
import { Drama, MousePointerClick } from '@lucide/vue'
import {
  mdiGift, mdiSnowflake, mdiPineTree, mdiWeatherSnowyHeavy, mdiBell, mdiTrophy, mdiFlagCheckered, mdiSnowman, mdiAccount,
  mdiStar, mdiPartyPopper, mdiEmoticonHappy, mdiAccountGroup, mdiCheck, mdiEye, mdiCellphone, mdiDiceMultiple, mdiHome,
  mdiReload, mdiArrowRight, mdiHumanHandsup, mdiVolumeHigh, mdiPencil, mdiVolumeLow, mdiLightningBolt, mdiSwapHorizontal, mdiHandBackRight, mdiTimerOutline, mdiMedal, mdiSkull, mdiDice1, mdiDice2, mdiDice3, mdiDice4, mdiDice5, mdiDice6,
} from '@mdi/js'
import MdiIcon from '@/components/MdiIcon.vue'
import MimicaAvatar from './MimicaAvatar.vue'
import MimicaCanvas from './MimicaCanvas.vue'
import QRCode from 'qrcode'
import HighlightedText from '@/components/HighlightedText.vue'
import api from '@/services/api'
import { useGameTheme } from '@/composables/useGameTheme'
import { useBeeps } from '../useBeeps'
import { DEFAULT_WORDS, DIFFICULTIES, DEFAULT_CHALLENGES, normalizeWord } from './words'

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
  4: { icon: mdiGift, color: '#22a55a', move: 2, text: 'Presente! Avance 2 casas' },
  7: { icon: mdiSnowflake, color: '#3b82f6', move: -2, text: 'Escorregou no gelo! Volte 2 casas' },
  10: { icon: mdiPineTree, color: '#a855f7', again: true, text: 'Magia de Natal! Jogue de novo' },
  13: { icon: mdiWeatherSnowyHeavy, color: '#ef4444', move: -3, text: 'Tempestade! Volte 3 casas' },
  16: { icon: mdiBell, color: '#f59e0b', move: 2, text: 'Sino da sorte! Avance 2 casas' },
  6: { icon: mdiPartyPopper, color: '#ec4899', challenge: true, text: 'Desafio! Todos participam' },
  14: { icon: mdiPartyPopper, color: '#ec4899', challenge: true, text: 'Desafio! Todos participam' },
  18: { icon: mdiSwapHorizontal, color: '#0ea5e9', swap: true, text: 'Troca de lugar!' },
}
const CHALLENGE_REWARD = 2
// modo de cada rodada (sorteado entre os ligados no painel)
const MODES = {
  mimica: { label: 'Só mímica', icon: mdiHumanHandsup, hint: 'Nada de falar! Só gestos e expressões.' },
  som: { label: 'Só sons', icon: mdiVolumeHigh, hint: 'Pode fazer barulhos e sons, mas sem falar palavras!' },
  desenho: { label: 'Só desenho', icon: mdiPencil, hint: 'Desenhe na tela com o dedo. Sem letras nem números!' },
  sussurro: { label: 'Sussurro', icon: mdiVolumeLow, hint: 'Só pode sussurrar dicas, sem dizer a palavra!' },
}
const DICE = { 1: mdiDice1, 2: mdiDice2, 3: mdiDice3, 4: mdiDice4, 5: mdiDice5, 6: mdiDice6 }
const DEFAULT_AVATAR_ICONS = [mdiSnowman, mdiPineTree, mdiGift, mdiStar, mdiPartyPopper, mdiEmoticonHappy, mdiBell, mdiAccountGroup, mdiAccount]
const CIRC = 2 * Math.PI * 44

const turnSeconds = computed(() => Math.min(120, Math.max(15, Math.round(Number(props.config?.mimica?.turn_seconds) || 60))))
const wordPool = computed(() => {
  const own = (props.config?.mimica?.words || []).map(normalizeWord).filter((w) => w.word)
  return own.length ? own : DEFAULT_WORDS
})

// trilha em serpentina: 1–5 embaixo (esq→dir), 6–10 (dir→esq)… e o 20 fica no topo. Coordenadas no viewBox 100×108
const COL_X = [12, 31, 50, 69, 88]
const ROW_Y = [20, 42, 64, 86] // de cima (casas 16–20) pra baixo (1–5)
const START = { x: 12, y: 100 }
const nodes = Array.from({ length: GOAL }, (_, i) => {
  const n = i + 1
  const row = Math.floor(i / 5)
  const c = row % 2 === 0 ? i % 5 : 4 - (i % 5)
  return { n, x: COL_X[c], y: ROW_Y[3 - row] }
})
const posXY = (pos) => (pos <= 0 ? START : nodes[pos - 1])
const trackPoints = computed(() => [START, ...nodes].map((p) => `${p.x},${p.y}`).join(' '))
const boardSurfaceClass = computed(() => (isDarkTheme.value ? 'border-white/15 bg-white/10' : 'border-white bg-gradient-to-br from-sky-50 via-white to-rose-50'))
const pawnSize = 40
const diceIconSize = typeof window !== 'undefined' && window.innerWidth >= 640 ? 120 : 84
function pawnStyle(team, i) {
  const { x, y } = posXY(team.pos)
  const same = teams.value.map((t, idx) => ({ t, idx })).filter((o) => o.t.pos === team.pos)
  const k = same.findIndex((o) => o.idx === i)
  const off = (k - (same.length - 1) / 2) * 5
  return { left: `${x + off}%`, top: `${((y - 3) / 108) * 100}%`, zIndex: i === roller.value ? 5 : 3 }
}
function nodeFill(n) {
  if (n === GOAL) return '#f4b400'
  if (SPECIALS[n]) return SPECIALS[n].color
  return isDarkTheme.value ? 'rgba(255,255,255,0.18)' : n % 2 ? '#e2e8f0' : '#f1f5f9'
}
function nodeIcon(n) {
  return n === GOAL ? mdiTrophy : SPECIALS[n]?.icon || ''
}

const phase = ref('start') // start | setup | reveal | acting | roundEnd | rolling | moved | win (as três do meio = tela do tabuleiro)
const teamCount = ref(2)
const teamDrafts = ref(DEFAULT_TEAM_NAMES.map((name, i) => ({ name, members: '', avatar: i })))

// bonecos que a equipe pode escolher: os enviados pelo organizador e, depois, ícones padrão
const avatarOptions = computed(() => [
  ...(props.config?.mimica?.avatars || []).filter(Boolean).map((url) => ({ url })),
  ...DEFAULT_AVATAR_ICONS.map((path) => ({ path })),
])
const teams = ref([])
const current = ref(0)
const currentTeam = computed(() => teams.value[current.value] || { name: '', members: '', avatar: 0, color: accentColor.value })
const ringColor = computed(() => (timeLeft.value <= 10 ? '#ef4444' : accentColor.value))

const challengePool = computed(() => {
  const own = (props.config?.mimica?.challenges || []).map((c) => String(c).trim()).filter(Boolean)
  return own.length ? own : DEFAULT_CHALLENGES
})
const challengeText = ref('')
const modePool = computed(() => {
  const list = (props.config?.mimica?.modes || ['mimica']).filter((m) => MODES[m])
  return list.length ? list : ['mimica']
})
const mode = ref('mimica')
const modeInfo = computed(() => MODES[mode.value])
let lastMode = ''
const wordEntry = ref({ word: '', category: '', difficulty: 1 })
const word = computed(() => wordEntry.value.word)
const diffInfo = computed(() => DIFFICULTIES.find((d) => d.value === wordEntry.value.difficulty) || DIFFICULTIES[0])
const swapped = ref(false)
const roller = ref(0) // equipe que joga o dado (a da vez, ou a que roubou)
const roller_ = computed(() => teams.value[roller.value] || currentTeam.value)
const stolen = ref(false)
const stealTried = ref(false)
const stealLeft = ref(0)
const speedBonus = ref(false)
const dice = ref([])
const diceChosen = ref(0)
const moveLines = ref([])
const stealer = computed(() => teams.value[(current.value + 1) % Math.max(1, teams.value.length)] || currentTeam.value)
const wordBonus = computed(() => (roundOk.value ? diffInfo.value.bonus : 0))
const STEAL_SECONDS = 10
const STAT_HEADERS = [
  { icon: mdiCheck, title: 'Acertos', label: 'a' },
  { icon: mdiTimerOutline, title: 'Mais rápida', label: 'b' },
  { icon: mdiHandBackRight, title: 'Roubos', label: 'c' },
  { icon: mdiSkull, title: 'Casas ruins', label: 'd' },
]
// confete da vitória (posições fixas por índice)
const CONFETTI_COLORS = ['#e63946', '#2fa866', '#3a7bd5', '#f4b400', '#a855f7', '#f97316']
const confetti = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  style: {
    left: `${(i * 23 + 7) % 100}%`,
    top: '-5%',
    width: `${6 + (i % 4) * 3}px`,
    height: `${10 + (i % 3) * 4}px`,
    backgroundColor: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    animation: `mm-fall ${3.5 + (i % 5) * 0.7}s linear ${-((i * 0.37) % 4)}s infinite`,
  },
}))
const holding = ref(false)
const seen = ref(false)
const qrUrl = ref('')
const qrLoading = ref(false)
const timeLeft = ref(0)
const roundOk = ref(false)
const timedOut = ref(false)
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

function clearAll() {
  clearInterval(timerId)
  timerId = null
  while (timers.length) clearTimeout(timers.pop())
}

function startMatch() {
  clearAll()
  teams.value = teamDrafts.value.slice(0, teamCount.value).map((t, i) => ({
    name: t.name.trim() || DEFAULT_TEAM_NAMES[i],
    members: t.members.trim(),
    avatar: Math.min(t.avatar, avatarOptions.value.length - 1),
    color: TEAM_COLORS[i],
    pos: 0,
    stats: { hits: 0, fastest: null, steals: 0, bad: 0 },
  }))
  current.value = 0
  deck = shuffle(wordPool.value)
  beginTurn()
}

function beginTurn() {
  clearAll()
  wordEntry.value = drawWord()
  // sorteia o modo da rodada, sem repetir o anterior quando há outras opções
  const options = modePool.value.filter((m) => m !== lastMode)
  mode.value = (options.length ? options : modePool.value)[Math.floor(Math.random() * (options.length || modePool.value.length))]
  lastMode = mode.value
  swapped.value = false
  holding.value = false
  seen.value = false
  qrUrl.value = ''
  moveLines.value = []
  playAgain.value = false
  stolen.value = false
  stealTried.value = false
  speedBonus.value = false
  dice.value = []
  roller.value = current.value
  phase.value = 'reveal'
}

// troca a palavra sorteada por outra (uma vez por rodada); o QR antigo deixa de valer
function swapWord() {
  if (swapped.value) return
  wordEntry.value = drawWord()
  swapped.value = true
  seen.value = false
  qrUrl.value = ''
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
  let ticks = 0
  timerId = setInterval(() => {
    const elapsed = (performance.now() - t0) / 1000
    timeLeft.value = Math.max(0, turnSeconds.value - elapsed)
    // tic-tac, tic-tac: um estalo a cada meio segundo, alternando o tom
    while (ticks <= Math.floor(elapsed * 2)) {
      beep(ticks % 2 ? 760 : 1180, 0.035, { type: 'square', volume: 0.22 })
      ticks += 1
    }
    if (timeLeft.value <= 0) endRound(false, true)
  }, 80)
}

function endRound(ok, byTime = false) {
  clearInterval(timerId)
  timerId = null
  roundOk.value = ok
  timedOut.value = byTime
  stolen.value = false
  roller.value = current.value
  beep(ok ? 880 : 220, 0.25, { type: ok ? 'sine' : 'sawtooth' })
  if (ok) {
    const elapsed = turnSeconds.value - timeLeft.value
    const stats = currentTeam.value.stats
    stats.hits += 1
    stats.fastest = stats.fastest === null ? elapsed : Math.min(stats.fastest, elapsed)
    // acertou com mais da metade do tempo sobrando: joga dois dados
    speedBonus.value = timeLeft.value > turnSeconds.value / 2
    phase.value = 'roundEnd'
    return
  }
  speedBonus.value = false
  // errou: a próxima equipe tem alguns segundos pra tentar roubar
  stealLeft.value = STEAL_SECONDS
  phase.value = 'steal'
  const t0 = performance.now()
  let ticks = 0
  timerId = setInterval(() => {
    const elapsed = (performance.now() - t0) / 1000
    stealLeft.value = Math.max(0, STEAL_SECONDS - elapsed)
    while (ticks <= Math.floor(elapsed * 2)) {
      beep(ticks % 2 ? 760 : 1180, 0.035, { type: 'square', volume: 0.22 })
      ticks += 1
    }
    if (stealLeft.value <= 0) resolveSteal(false)
  }, 80)
}

function resolveSteal(ok) {
  clearInterval(timerId)
  timerId = null
  stealTried.value = true
  if (ok) {
    stolen.value = true
    roundOk.value = true
    roller.value = (current.value + 1) % teams.value.length
    teams.value[roller.value].stats.steals += 1
    beep(880, 0.25)
  } else {
    beep(220, 0.25, { type: 'sawtooth' })
  }
  phase.value = 'roundEnd'
}

function rollDice() {
  phase.value = 'rolling'
  moveLines.value = []
  const count = speedBonus.value ? 2 : 1
  const roll = () => Array.from({ length: count }, () => 1 + Math.floor(Math.random() * 6))
  dice.value = roll()
  const rolling = setInterval(() => {
    dice.value = roll()
    beep(300 + Math.random() * 200, 0.04, { volume: 0.15 })
  }, 90)
  later(() => {
    clearInterval(rolling)
    const values = roll()
    dice.value = values
    const best = Math.max(...values)
    diceChosen.value = values.indexOf(best)
    const lines = [count > 1 ? `Tirou ${values.join(' e ')}: vale o maior, ${best}!` : `Tirou ${best}!`]
    const bonus = wordBonus.value
    if (bonus) lines.push(`Palavra ${diffInfo.value.label.toLowerCase()}: +${bonus} ${bonus === 1 ? 'casa' : 'casas'}`)
    moveLines.value = lines
    stepTo(Math.min(GOAL, roller_.value.pos + best + bonus), true)
  }, 1000)
}

// anda a peça casa por casa; ao chegar, aplica a casa especial (uma vez) ou vence
function stepTo(target, applySpecial) {
  const team = roller_.value
  if (team.pos === target) return landed(applySpecial)
  team.pos += team.pos < target ? 1 : -1
  beep(520, 0.05, { volume: 0.2 })
  later(() => stepTo(target, applySpecial), 280)
}

function landed(applySpecial) {
  const team = roller_.value
  if (team.pos >= GOAL) return win()
  const special = SPECIALS[team.pos]
  if (applySpecial && special) {
    moveLines.value = [...moveLines.value, special.text]
    if (special.again) playAgain.value = true
    if (special.move < 0) team.stats.bad += 1
    if (special.challenge) {
      const pool = challengePool.value
      challengeText.value = pool[Math.floor(Math.random() * pool.length)]
      phase.value = 'challenge'
      return
    }
    if (special.swap) {
      // troca de lugar com a equipe que está na frente (se tiver alguém à frente)
      const lead = teams.value.filter((t) => t !== team && t.pos > team.pos).sort((a, b) => b.pos - a.pos)[0]
      if (lead) {
        later(() => {
          ;[team.pos, lead.pos] = [lead.pos, team.pos]
          moveLines.value = [...moveLines.value, `${team.name} troca de lugar com ${lead.name}!`]
          beep(700, 0.12)
          later(() => beep(950, 0.15), 140)
          if (team.pos >= GOAL) return win()
          phase.value = 'moved'
        }, 700)
        phase.value = 'moving'
        return
      }
      moveLines.value = [...moveLines.value, 'Ninguém na frente: você já lidera!']
      phase.value = 'moved'
      return
    }
    if (special.move) {
      later(() => stepTo(Math.max(0, Math.min(GOAL, team.pos + special.move)), false), 900)
      return
    }
  }
  phase.value = 'moved'
}

// desafio da casa especial: cumpriram → avança 2 casas; senão fica onde está
function resolveChallenge(done) {
  if (!done) {
    phase.value = 'moved'
    return
  }
  moveLines.value = [...moveLines.value, `Desafio cumprido! +${CHALLENGE_REWARD} casas`]
  phase.value = 'moving'
  beep(880, 0.2)
  stepTo(Math.min(GOAL, roller_.value.pos + CHALLENGE_REWARD), false)
}

function win() {
  current.value = roller.value
  phase.value = 'win'
  const notes = [523, 659, 784, 1047, 784, 1047, 1319]
  notes.forEach((f, i) => later(() => beep(f, 0.22, { volume: 0.3 }), i * 170))
}

function nextTurn() {
  // "jogue de novo" vale pra quem rolou o dado; senão passa pra próxima equipe
  current.value = playAgain.value ? roller.value : (current.value + 1) % teams.value.length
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
.mm-pawn {
  width: 0;
  height: 0;
  transition: left 0.28s ease, top 0.28s ease;
}
.mm-pawn > * {
  transform: translate(-50%, -50%);
}
.mm-pawn-active > * {
  animation: mm-hop 0.9s ease-in-out infinite;
}
.mm-pulse {
  opacity: 0.12;
  animation: mm-pulse 1s ease-out infinite;
}
.mm-urgent .mm-pulse {
  animation-duration: 0.5s;
  opacity: 0.2;
}
.mm-bounce {
  animation: mm-hop 1.2s ease-in-out infinite;
}
@keyframes mm-hop {
  0%, 100% { translate: 0 0; }
  50% { translate: 0 -6px; }
}
@keyframes mm-pulse {
  0% { transform: scale(0.82); opacity: 0.22; }
  100% { transform: scale(1.08); opacity: 0; }
}
.mm-roll {
  animation: mm-shake 0.18s linear infinite;
}
@keyframes mm-shake {
  0% { transform: rotate(-8deg) translateY(0); }
  50% { transform: rotate(8deg) translateY(-6px); }
  100% { transform: rotate(-8deg) translateY(0); }
}
@keyframes mm-fall {
  0% { transform: translateY(0) rotate(0deg); }
  100% { transform: translateY(115vh) rotate(540deg); }
}
.mm-badge {
  animation: mm-hop 0.8s ease-in-out infinite;
}
</style>
