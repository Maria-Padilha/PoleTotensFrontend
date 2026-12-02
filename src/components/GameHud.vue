<template>
  <div class="mx-auto w-full max-w-4xl pt-10 sm:pt-16">
    <div class="flex items-center justify-between gap-4">
      <!-- progresso / título do jogo -->
      <div class="gh-chip" :style="chipStyle">
        <span class="gh-icon" :style="{ backgroundColor: accentColor }">
          <component :is="icon" :size="22" />
        </span>
        <span class="min-w-0 truncate text-lg font-bold sm:text-2xl" :class="hideLabelOnMobile ? 'max-sm:hidden' : ''">{{ label }}</span>
      </div>

      <!-- pontos (ou o que o jogo quiser, via slot) -->
      <div class="gh-right shrink-0"><slot>
        <div class="gh-chip" :style="chipStyle">
          <Star :size="24" :style="{ color: accentColor }" class="shrink-0 fill-current" />
          <span class="text-2xl font-extrabold tabular-nums sm:text-3xl">{{ points }}</span>
          <span class="text-sm font-semibold opacity-70 sm:text-lg">{{ points === 1 ? 'ponto' : 'pontos' }}</span>
        </div>
      </slot></div>
    </div>

    <!-- barra de progresso -->
    <div v-if="total > 0" class="mt-5 h-2.5 overflow-hidden rounded-full" :style="{ backgroundColor: dark ? 'rgba(255,255,255,0.18)' : 'rgba(43,43,43,0.12)' }">
      <div
        class="h-full rounded-full transition-all duration-500 ease-out"
        :style="{ width: `${Math.min(100, (current / total) * 100)}%`, backgroundColor: accentColor }"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Star } from '@lucide/vue'

const props = defineProps({
  icon: { type: [Object, Function], required: true },
  label: { type: String, required: true },
  points: { type: Number, default: 0 },
  // andamento (ex: pergunta 2 de 5): alimenta a barra; sem total, a barra some
  current: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  accentColor: { type: String, default: '#10939b' },
  // tema escuro do jogo (chips claros sobre fundo escuro)
  dark: { type: Boolean, default: false },
  // celular: só o ícone no chip da esquerda (pra caber os chips da direita, ex: tempo + pontos)
  hideLabelOnMobile: { type: Boolean, default: false },
})

const chipStyle = computed(() =>
  props.dark
    ? {
        backgroundColor: 'rgba(255, 255, 255, 0.12)',
        borderColor: 'rgba(255, 255, 255, 0.26)',
        color: '#ffffff',
      }
    : {
        backgroundColor: 'rgba(255, 255, 255, 0.82)',
        borderColor: 'rgba(255, 255, 255, 0.95)',
        color: '#2b2b2b',
      }
)
</script>

<style scoped>
.gh-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  max-width: 62%;
  min-width: 0; /* deixa o título encolher (e truncar) em vez de empurrar o chip de pontos pra fora da tela */
  padding: 0.6rem 1.25rem 0.6rem 0.6rem;
  border: 1.5px solid;
  border-radius: 9999px;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  box-shadow: 0 10px 30px -14px rgba(0, 0, 0, 0.35);
}
/* o chip de pontos não tem ícone redondo à esquerda: padding simétrico */
.gh-chip:not(:has(.gh-icon)) {
  padding: 0.6rem 1.4rem;
}
/* o chip da direita nunca encolhe (o max-width % do chip da esquerda não vale aqui) */
.gh-right .gh-chip {
  max-width: none;
}
@media (max-width: 480px) {
  .gh-chip {
    gap: 0.5rem;
    padding: 0.45rem 0.9rem 0.45rem 0.45rem;
  }
  .gh-chip:not(:has(.gh-icon)) {
    padding: 0.45rem 1rem;
  }
  .gh-icon {
    height: 2.2rem;
    width: 2.2rem;
  }
}
.gh-icon {
  display: flex;
  height: 2.6rem;
  width: 2.6rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  color: #ffffff;
}
</style>
