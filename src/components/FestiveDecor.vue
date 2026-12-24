<template>
  <div v-if="t" class="fd pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden="true">
    <!-- guirlanda no topo -->
    <div class="fd-garland absolute inset-x-0 top-0 flex items-start justify-around px-2">
      <span v-for="(e, i) in t.garland" :key="`g${i}`" class="fd-sway" :style="{ animationDelay: `${i * 0.3}s`, marginTop: i % 2 ? '0.6rem' : '0' }">{{ e }}</span>
    </div>
    <!-- cantos de baixo -->
    <span class="fd-corner absolute bottom-2 left-2">{{ t.corners[0] }}</span>
    <span class="fd-corner absolute bottom-2 right-2">{{ t.corners[1] }}</span>
    <!-- chuva de enfeites -->
    <span v-for="p in particles" :key="p.id" class="fd-fall absolute" :style="p.style">{{ p.emoji }}</span>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { festiveTheme } from '@/utils/festive'

const props = defineProps({ theme: { type: String, default: '' } })

const t = computed(() => festiveTheme(props.theme))

// posições fixas por índice (determinístico: não "pula" quando o componente re-renderiza)
const particles = computed(() =>
  t.value
    ? Array.from({ length: 14 }, (_, i) => ({
        id: i,
        emoji: t.value.particles[i % t.value.particles.length],
        style: {
          left: `${(i * 37 + 5) % 96}%`,
          fontSize: `${1 + ((i * 7) % 5) * 0.3}rem`,
          animationDuration: `${9 + ((i * 5) % 7)}s`,
          animationDelay: `-${(i * 1.7) % 12}s`,
        },
      }))
    : []
)
</script>

<style scoped>
.fd-garland {
  font-size: 1.6rem;
  line-height: 1;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.25));
}
@media (min-width: 640px) {
  .fd-garland { font-size: 2.6rem; }
}
.fd-corner {
  font-size: 2.2rem;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.25));
}
@media (min-width: 640px) {
  .fd-corner { font-size: 4rem; }
}
.fd-sway {
  display: inline-block;
  transform-origin: top center;
  animation: fd-sway 3.2s ease-in-out infinite;
}
.fd-fall {
  top: -3rem;
  opacity: 0.8;
  animation-name: fd-fall;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}
@keyframes fd-sway {
  0%, 100% { transform: rotate(-6deg); }
  50% { transform: rotate(6deg); }
}
@keyframes fd-fall {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); }
  50% { transform: translate3d(1.5rem, 55vh, 0) rotate(180deg); }
  100% { transform: translate3d(-1rem, 115vh, 0) rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .fd-sway, .fd-fall { animation: none; }
  .fd-fall { display: none; }
}
</style>
