<template>
  <div class="space-y-4">
    <label class="text-sm font-bold text-ink">Impostor</label>
    <p class="text-sm text-ink-muted">
      Todos recebem em segredo a mesma palavra, menos o impostor, que só vê uma dica. Cada um dá uma dica falada, a turma
      discute pessoalmente e acusa alguém na tela. O placar é Tripulantes x Impostores. Não entra no ranking geral.
    </p>

    <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div class="field">
        <label>Rodadas</label>
        <select v-model.number="rounds">
          <option v-for="n in [5, 8, 10, 12, 15]" :key="n" :value="n">{{ n }} rodadas</option>
        </select>
      </div>
      <div class="field">
        <label>Tempo de cada dica</label>
        <select v-model.number="hintSeconds">
          <option v-for="n in [10, 15, 20, 30, 45]" :key="n" :value="n">{{ n }} segundos</option>
        </select>
      </div>
      <div class="field">
        <label>Tempo de discussão</label>
        <select v-model.number="discussSeconds">
          <option :value="60">1 minuto</option>
          <option :value="120">2 minutos</option>
          <option :value="180">3 minutos</option>
          <option :value="300">5 minutos</option>
        </select>
      </div>
    </div>

    <div class="field">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label>Palavras ({{ words.length }})</label>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="addWord"><Plus :size="14" /> Adicionar</button>
          <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="fill(DEFAULT_WORDS)">Lista padrão</button>
          <button type="button" class="btn-ghost !px-3 !py-1.5 text-xs" @click="fill([])">Limpar</button>
        </div>
      </div>
      <p class="mt-1 text-xs text-ink-muted">
        A dica é o que o impostor vê no lugar da palavra (vaga, para ele disfarçar). Lista vazia usa a lista padrão
        ({{ DEFAULT_WORDS.length }} palavras).
      </p>

      <datalist id="impostor-categories">
        <option v-for="c in allCategories" :key="c" :value="c" />
      </datalist>

      <div class="mt-3 max-h-[28rem] space-y-2 overflow-y-auto pr-1">
        <div
          v-for="(entry, i) in words"
          :key="i"
          class="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border border-ink/10 p-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1.6fr)_auto]"
        >
          <input :value="entry.word" type="text" placeholder="Palavra" class="col-span-2 sm:col-span-1" @input="setField(i, 'word', $event.target.value)" />
          <input :value="entry.category" type="text" list="impostor-categories" placeholder="Categoria" @input="setField(i, 'category', $event.target.value)" />
          <input :value="entry.hint" type="text" placeholder="Dica pro impostor" @input="setField(i, 'hint', $event.target.value)" />
          <button type="button" class="flex h-10 w-10 items-center justify-center rounded-full text-ink-soft hover:!bg-danger-tint hover:!text-danger" title="Remover" @click="removeWord(i)">
            <Trash2 :size="15" />
          </button>
        </div>
        <p v-if="!words.length" class="text-sm text-ink-muted">Nenhuma palavra cadastrada: o jogo usa a lista padrão.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Plus, Trash2 } from '@lucide/vue'
import { DEFAULT_WORDS } from './words'

const props = defineProps({
  modelValue: { type: Object, default: () => ({}) },
  eventId: { type: [Number, String], default: null },
  color: { type: String, default: '#10939b' },
})
const emit = defineEmits(['update:modelValue'])

const value = computed(() => ({ rounds: 10, hint_seconds: 20, discuss_seconds: 120, words: [], ...(props.modelValue || {}) }))
const update = (patch) => emit('update:modelValue', { ...value.value, ...patch })

const rounds = computed({ get: () => value.value.rounds, set: (v) => update({ rounds: v }) })
const hintSeconds = computed({ get: () => value.value.hint_seconds, set: (v) => update({ hint_seconds: v }) })
const discussSeconds = computed({ get: () => value.value.discuss_seconds, set: (v) => update({ discuss_seconds: v }) })

// sem trim aqui: o campo mostra exatamente o que foi digitado (o jogo limpa na hora de usar)
const words = computed(() => (value.value.words || []).map((e) => ({ word: e.word ?? '', category: e.category ?? '', hint: e.hint ?? '' })))
const allCategories = computed(() => [...new Set([...DEFAULT_WORDS.map((w) => w.category), ...words.value.map((w) => w.category).filter(Boolean)])])

const setWords = (list) => update({ words: list })
const setField = (i, field, v) => setWords(words.value.map((entry, idx) => (idx === i ? { ...entry, [field]: v } : entry)))
const addWord = () => setWords([...words.value, { word: '', category: '', hint: '' }])
const removeWord = (i) => setWords(words.value.filter((_, idx) => idx !== i))
const fill = (list) => setWords(list.map((e) => ({ ...e })))
</script>
