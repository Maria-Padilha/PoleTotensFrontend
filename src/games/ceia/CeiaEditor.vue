<template>
  <div class="space-y-4">
    <label class="text-sm font-bold text-ink">Ceia Sob Ataque</label>
    <p class="text-sm text-ink-muted">
      Jogado com controle de PS4 ligado por cabo no totem (Chrome). São 10 ondas, com loja de
      melhorias entre elas. A classificação ordena pela onda alcançada e, no empate, por inimigos derrotados.
    </p>

    <div class="field sm:max-w-xs">
      <label>Duração de cada onda</label>
      <select :value="modelValue?.wave_seconds || 30" @change="update($event.target.value)">
        <option :value="20">20 segundos (partida curta)</option>
        <option :value="30">30 segundos</option>
        <option :value="45">45 segundos (partida longa)</option>
      </select>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Object, default: () => ({}) },
  eventId: { type: [Number, String], default: null },
  color: { type: String, default: '#10939b' },
})
const emit = defineEmits(['update:modelValue'])

function update(value) {
  emit('update:modelValue', { ...(props.modelValue || {}), wave_seconds: Number(value) })
}
</script>
