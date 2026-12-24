<template>
  <div class="space-y-4">
    <label class="text-sm font-bold text-ink">Mímica</label>
    <p class="text-sm text-ink-muted">
      Jogo de tabuleiro em equipes (2 a 4): o mímico vê a palavra em segredo, o time adivinha no tempo,
      e quem acerta joga o dado e anda numa trilha de 20 casas. Palavra mais difícil dá casas extras, acertar
      rápido dá dois dados e, se a equipe errar, a próxima pode roubar. Não entra no ranking geral.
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
      <label>Modos de mímica (sorteados a cada rodada)</label>
      <div class="mt-1 flex flex-wrap gap-x-6 gap-y-2">
        <label v-for="m in MODE_OPTIONS" :key="m.value" class="flex items-center gap-2 text-sm font-bold text-ink">
          <input type="checkbox" class="h-4 w-4 accent-primary" :checked="modes.includes(m.value)" @change="toggleMode(m.value)" />
          {{ m.label }} <span class="text-xs font-normal text-ink-muted">— {{ m.hint }}</span>
        </label>
      </div>
      <p class="mt-1 text-xs text-ink-muted">Em "Só desenho" a tela vira um quadro para riscar com o dedo. Sem nenhum marcado, vale só mímica.</p>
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
      <label for="mimica_challenges">Desafios das casas especiais (um por linha)</label>
      <textarea id="mimica_challenges" v-model="challengesText" rows="4" placeholder="Todos fazem a dança do Papai Noel por 10 segundos!" />
      <div class="mt-2 flex flex-wrap gap-2">
        <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="challengesText = DEFAULT_CHALLENGES.join('\n')">Lista padrão</button>
        <button type="button" class="btn-ghost !px-3 !py-1.5 text-xs" @click="challengesText = ''">Limpar</button>
      </div>
      <p class="mt-1 text-xs text-ink-muted">
        Quem cai numa casa de desafio sorteia um deles e todos participam; cumprindo, avança 2 casas. Vazio usa
        {{ DEFAULT_CHALLENGES.length }} desafios padrão. Também há a casa "Troca de lugar", que troca com quem está na frente.
      </p>
    </div>

    <div class="field">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <label>Palavras ({{ words.length }})</label>
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="addWord"><Plus :size="14" /> Adicionar</button>
          <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="fill(NATAL_WORDS)">Só Natal</button>
          <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="fill(DEFAULT_WORDS)">Lista padrão</button>
          <button type="button" class="btn-ghost !px-3 !py-1.5 text-xs" @click="fill([])">Limpar</button>
        </div>
      </div>
      <p class="mt-1 text-xs text-ink-muted">
        Cada palavra tem categoria e dificuldade: fácil (+0 casas), média (+1) e difícil (+2) no dado. Lista vazia usa a
        lista padrão ({{ DEFAULT_WORDS.length }} palavras, com Natal).
      </p>

      <datalist id="mimica-categories">
        <option v-for="c in allCategories" :key="c" :value="c" />
      </datalist>

      <div class="mt-3 max-h-[28rem] space-y-2 overflow-y-auto pr-1">
        <div
          v-for="(entry, i) in words"
          :key="i"
          class="grid grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-xl border border-ink/10 p-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_8rem_auto]"
        >
          <input :value="entry.word" type="text" placeholder="Palavra ou frase" class="col-span-2 sm:col-span-1" @input="setField(i, 'word', $event.target.value)" />
          <input :value="entry.category" type="text" list="mimica-categories" placeholder="Categoria" @input="setField(i, 'category', $event.target.value)" />
          <select :value="entry.difficulty" @change="setField(i, 'difficulty', Number($event.target.value))">
            <option v-for="d in DIFFICULTIES" :key="d.value" :value="d.value">{{ d.label }}</option>
          </select>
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
import { computed, ref, watch } from 'vue'
import { X, Plus, Trash2 } from '@lucide/vue'
import ImageUploadField from '@/components/ImageUploadField.vue'
import { NATAL_WORDS, DEFAULT_WORDS, DEFAULT_CHALLENGES, DIFFICULTIES, CATEGORIES } from './words'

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

// texto digitado fica num estado local (não é reescrito a cada tecla: senão some o espaço e o Enter no fim);
// só a lista já limpa vai pra config
const parseLines = (text) => text.split('\n').map((c) => c.trim()).filter(Boolean)
const challengesText = ref((value.value.challenges || []).join('\n'))
watch(challengesText, (text) => update({ challenges: parseLines(text) }))
watch(
  () => value.value.challenges,
  (list) => {
    if (JSON.stringify(list || []) !== JSON.stringify(parseLines(challengesText.value))) challengesText.value = (list || []).join('\n')
  }
)

// sem trim aqui: o campo de texto mostra exatamente o que a pessoa digitou (o jogo limpa na hora de usar)
const words = computed(() =>
  (value.value.words || []).map((entry) =>
    typeof entry === 'string'
      ? { word: entry, category: '', difficulty: 1 }
      : { word: entry.word ?? '', category: entry.category ?? '', difficulty: [1, 2, 3].includes(Number(entry.difficulty)) ? Number(entry.difficulty) : 1 }
  )
)
const allCategories = computed(() => [...new Set([...CATEGORIES, ...words.value.map((w) => w.category).filter(Boolean)])])

function setWords(list) {
  update({ words: list })
}
function setField(i, field, v) {
  setWords(words.value.map((entry, idx) => (idx === i ? { ...entry, [field]: v } : entry)))
}
function addWord() {
  setWords([...words.value, { word: '', category: '', difficulty: 1 }])
}
function removeWord(i) {
  setWords(words.value.filter((_, idx) => idx !== i))
}
function fill(list) {
  setWords(list.map((entry) => ({ ...entry })))
}

const MODE_OPTIONS = [
  { value: 'mimica', label: 'Só mímica', hint: 'sem falar' },
  { value: 'som', label: 'Só sons', hint: 'barulhos, sem palavras' },
  { value: 'desenho', label: 'Só desenho', hint: 'desenhar na tela' },
  { value: 'sussurro', label: 'Sussurro', hint: 'só dicas sussurradas' },
]
const modes = computed(() => value.value.modes || ['mimica'])
function toggleMode(m) {
  update({ modes: modes.value.includes(m) ? modes.value.filter((x) => x !== m) : [...modes.value, m] })
}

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
</script>
