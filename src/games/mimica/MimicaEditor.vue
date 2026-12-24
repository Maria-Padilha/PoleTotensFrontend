<template>
  <div class="space-y-4">
    <label class="text-sm font-bold text-ink">Mímica</label>
    <p class="text-sm text-ink-muted">
      Jogo de tabuleiro em equipes (2 a 4): o mímico vê a palavra em segredo, o time adivinha no tempo,
      e quem acerta joga o dado e anda numa trilha de 20 casas. Não entra no ranking geral.
    </p>

    <div class="field sm:max-w-xs">
      <label>Tempo por mímica</label>
      <select v-model.number="turnSeconds">
        <option :value="30">30 segundos</option>
        <option :value="45">45 segundos</option>
        <option :value="60">60 segundos</option>
        <option :value="90">90 segundos</option>
        <option :value="120">2 minutos</option>
      </select>
    </div>

    <div class="field">
      <label>Bonecos das equipes (opcional)</label>
      <p class="mb-2 text-xs text-ink-muted">
        Envie imagens (PNG com fundo transparente fica melhor). Cada equipe escolhe um boneco na hora de montar os
        times e ele anda pelo tabuleiro. Sem imagens, usamos ícones padrão.
      </p>
      <div v-if="avatars.length" class="mb-3 flex flex-wrap gap-3">
        <div v-for="(url, i) in avatars" :key="url + i" class="relative">
          <span class="block h-16 w-16 overflow-hidden rounded-full border border-ink/10 bg-ink/5">
            <img :src="url" alt="" class="h-full w-full object-cover" />
          </span>
          <button
            type="button"
            class="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-danger text-white shadow"
            title="Remover boneco"
            @click="removeAvatar(i)"
          >
            <X :size="13" />
          </button>
        </div>
      </div>
      <ImageUploadField
        :key="uploadKey"
        model-value=""
        :label="avatars.length >= 12 ? 'Limite de 12 bonecos' : 'Adicionar boneco'"
        :event-id="eventId"
        game-slug="mimica"
        folder="bonecos"
        @update:model-value="addAvatar"
      />
    </div>

    <div class="field">
      <label for="mimica_words">Palavras (uma por linha)</label>
      <textarea
        id="mimica_words"
        v-model="wordsText"
        rows="8"
        placeholder="Papai Noel&#10;Tocar guitarra&#10;Panetone"
      />
      <p class="mt-1 text-xs text-ink-muted">
        {{ count }} {{ count === 1 ? 'palavra' : 'palavras' }}. Deixe vazio para usar a lista padrão
        ({{ DEFAULT_WORDS.length }} palavras, com Natal).
      </p>
      <div class="mt-2 flex flex-wrap gap-2">
        <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="fill(NATAL_WORDS)">Só palavras de Natal</button>
        <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="fill(DEFAULT_WORDS)">Lista padrão completa</button>
        <button type="button" class="btn-ghost !px-3 !py-1.5 text-xs" @click="fill([])">Limpar</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { X } from '@lucide/vue'
import ImageUploadField from '@/components/ImageUploadField.vue'
import { NATAL_WORDS, DEFAULT_WORDS } from './words'

const props = defineProps({
  modelValue: { type: Object, default: () => ({}) },
  eventId: { type: [Number, String], default: null },
  color: { type: String, default: '#10939b' },
})
const emit = defineEmits(['update:modelValue'])

const value = computed(() => ({ turn_seconds: 60, words: [], avatars: [], ...(props.modelValue || {}) }))
const update = (patch) => emit('update:modelValue', { ...value.value, ...patch })

const turnSeconds = computed({
  get: () => value.value.turn_seconds,
  set: (v) => update({ turn_seconds: v }),
})
const wordsText = computed({
  get: () => (value.value.words || []).join('\n'),
  set: (text) => update({ words: text.split('\n').map((w) => w.trim()).filter(Boolean) }),
})
const avatars = computed(() => value.value.avatars || [])
const uploadKey = ref(0) // remonta o campo de upload depois de cada boneco, pra poder enviar outro
function addAvatar(url) {
  if (!url || avatars.value.length >= 12) return
  update({ avatars: [...avatars.value, url] })
  uploadKey.value += 1
}
function removeAvatar(i) {
  update({ avatars: avatars.value.filter((_, idx) => idx !== i) })
}
const count = computed(() => (value.value.words || []).length)

function fill(list) {
  update({ words: [...list] })
}
</script>
