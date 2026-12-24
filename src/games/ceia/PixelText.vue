<template>
  <!-- palavra por palavra, pra quebrar linha em tela estreita -->
  <span v-if="writable" class="pixel-text" :style="{ '--p': size }" role="text" :aria-label="plain">
    <svg
      v-for="(word, i) in words"
      :key="i"
      aria-hidden="true"
      shape-rendering="crispEdges"
      :viewBox="`-1 -4 ${word.width + 2} 14`"
      :style="{ width: `calc(var(--u) * ${size * (word.width + 2)})`, height: `calc(var(--u) * ${size * 14})` }"
    >
      <path v-if="!flat" :d="word.outline" :fill="INK_OUTLINE" />
      <path :d="word.top" :fill="word.ink[0]" />
      <path :d="word.bottom" :fill="word.ink[1]" />
    </svg>
  </span>
  <span v-else class="pixel-fallback" :style="{ fontSize: `calc(var(--u) * ${size * 9})` }">{{ plain }}</span>
</template>

<script setup>
import { computed } from 'vue'
import { layout, outline, canWrite, INKS, INK_OUTLINE } from './pixelFont'

const props = defineProps({
  text: { type: [String, Number], default: '' },
  size: { type: Number, default: 3 }, // lado de cada pontinho, em unidades da tela do jogo
  ink: { type: String, default: 'white' },
  highlight: { type: String, default: 'gold' }, // cor dos trechos entre **
  flat: { type: Boolean, default: false }, // sem contorno (texto sobre papel)
})

const plain = computed(() => String(props.text).replace(/\*\*/g, ''))
const writable = computed(() => canWrite(plain.value))
const path = (cells) => cells.map(([x, y]) => `M${x} ${y}h1v1h-1z`).join('')

const words = computed(() =>
  String(props.text)
    .split('**')
    .flatMap((part, i) =>
      part
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => {
          const { cells, width } = layout(word)
          return {
            width,
            ink: INKS[i % 2 ? props.highlight : props.ink],
            outline: path(outline(cells)),
            top: path(cells.filter((c) => c[1] < 4)),
            bottom: path(cells.filter((c) => c[1] >= 4)),
          }
        })
    )
)
</script>

<style scoped>
.pixel-text {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  column-gap: calc(var(--u) * var(--p) * 2);
}
.pixel-text svg {
  display: block;
  flex: none;
  /* a caixa reserva espaço de acento; a margem devolve o alinhamento da linha */
  margin: calc(var(--u) * var(--p) * -2) 0;
}
.pixel-fallback {
  font-family: 'Archivo Narrow', sans-serif;
  font-weight: 700;
  line-height: 1.05;
}
</style>
