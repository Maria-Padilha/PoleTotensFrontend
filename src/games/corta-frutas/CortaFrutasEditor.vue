<template>
  <div class="space-y-4">
    <label class="text-sm font-bold text-ink">Corta Frutas</label>
    <p class="text-sm text-ink-muted">
      Frutas são lançadas na tela e a pessoa desliza o dedo para cortá-las. Cada fruta vale
      {{ FRUIT_POINTS }} pontos e cortar 3 ou mais num só movimento vale combo. O ranking soma os
      pontos de cada jogador.
    </p>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div class="field">
        <label>Tempo de partida</label>
        <select v-model.number="settings.duration">
          <option :value="30">30 segundos</option>
          <option :value="45">45 segundos</option>
          <option :value="60">60 segundos</option>
          <option :value="90">90 segundos</option>
        </select>
      </div>
      <div class="field">
        <label>Bombas</label>
        <select v-model="settings.bombs">
          <option value="penalty">Tiram {{ BOMB_PENALTY }} pontos e {{ BOMB_TIME_PENALTY }} segundos</option>
          <option value="end">Encerram a partida</option>
          <option value="off">Sem bombas</option>
        </select>
      </div>
      <div class="field">
        <label>Velocidade</label>
        <select v-model.number="settings.speed">
          <option :value="0.8">Tranquila</option>
          <option :value="1">Normal</option>
          <option :value="1.25">Rápida</option>
          <option :value="1.5">Insana</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: Object, default: () => ({}) },
  eventId: { type: [Number, String], default: null },
  color: { type: String, default: '#10939b' },
})
const emit = defineEmits(['update:modelValue'])

const FRUIT_POINTS = 10
const BOMB_PENALTY = 50
const BOMB_TIME_PENALTY = 5
const DEFAULTS = { duration: 60, bombs: 'penalty', speed: 1 }

// Objeto de leitura/escrita: cada campo editado emite o objeto inteiro de volta.
const settings = computed(() => {
  const base = { ...DEFAULTS, ...(props.modelValue || {}) }
  return new Proxy(base, {
    set(target, key, value) {
      emit('update:modelValue', { ...target, [key]: value })
      return true
    },
  })
})
</script>
