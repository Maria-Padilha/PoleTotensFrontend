<template>
  <!-- botão do controle desenhado, pra dica na tela ser igual ao que está na mão -->
  <span class="pad" :class="kind" aria-hidden="true">
    <svg v-if="name === 'x'" viewBox="0 0 10 10"><path d="M2 2 8 8M8 2 2 8" stroke="#8cb8ff" stroke-width="1.7" /></svg>
    <svg v-else-if="name === 'o'" viewBox="0 0 10 10"><circle cx="5" cy="5" r="3.2" fill="none" stroke="#ff8b80" stroke-width="1.6" /></svg>
    <svg v-else-if="name === 'dpad'" viewBox="0 0 12 12">
      <path d="M4 1h4v3h3v4H8v3H4V8H1V4h3z" fill="#e9edf5" stroke="#10131c" stroke-width="0.8" />
    </svg>
    <template v-else>{{ label }}</template>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ name: { type: String, required: true } }) // x | o | dpad | L | R | L2 | R2 | options

const kind = computed(() => {
  if (props.name === 'x' || props.name === 'o') return 'round'
  if (props.name === 'dpad') return 'bare'
  return ['L', 'R'].includes(props.name) ? 'stick' : 'wide'
})
const label = computed(() => (props.name === 'options' ? 'OPTIONS' : props.name))
</script>

<style scoped>
.pad {
  --s: calc(var(--u) * 38);
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  height: var(--s);
  min-width: var(--s);
  background: #232838;
  border: calc(var(--u) * 3) solid #0e111a;
  box-shadow:
    inset 0 calc(var(--u) * 3) 0 rgba(255, 255, 255, 0.2),
    0 calc(var(--u) * 4) 0 rgba(0, 0, 0, 0.45);
  color: #e9edf5;
  font-family: 'Archivo Narrow', sans-serif;
  font-size: calc(var(--u) * 19);
  font-weight: 700;
  line-height: 1;
}
.pad svg {
  width: 72%;
  height: 72%;
}
.round {
  border-radius: 50%;
}
.stick {
  border-radius: 50%;
  background: radial-gradient(circle, #4c556e 0 42%, #1b1f2c 46%);
}
.wide {
  border-radius: calc(var(--u) * 9);
  padding: 0 calc(var(--u) * 9);
}
.bare {
  border: 0;
  background: none;
  box-shadow: none;
}
.bare svg {
  width: var(--s);
  height: var(--s);
}
</style>
