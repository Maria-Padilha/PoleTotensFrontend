<template>
  <div class="flex min-h-screen flex-col items-center justify-center bg-[#0b1d20] px-6 text-center text-white">
    <p class="text-sm font-bold uppercase tracking-[0.3em] text-white/60">Mímica · só você pode ver</p>

    <p v-if="state === 'loading'" class="mt-10 text-xl text-white/70">Carregando…</p>
    <p v-else-if="state === 'error'" class="mt-10 max-w-sm text-xl text-white/80">
      Essa palavra expirou ou não existe. Peça pro totem gerar outro QR.
    </p>

    <template v-else>
      <button
        v-if="!shown"
        type="button"
        class="mt-10 rounded-3xl bg-white px-10 py-8 text-2xl font-extrabold text-[#0b1d20] shadow-2xl active:scale-95"
        @click="shown = true"
      >
        Toque para ver a palavra
      </button>
      <template v-else>
        <p class="mt-10 text-5xl font-extrabold leading-tight sm:text-7xl">{{ word }}</p>
        <p class="mt-8 max-w-sm text-base text-white/60">
          Faça a mímica sem falar. Quando o totem pedir, aperte "Começar" nele. Não mostre a tela pra ninguém!
        </p>
        <button type="button" class="mt-8 rounded-2xl border border-white/30 px-6 py-3 text-base font-bold text-white/80" @click="shown = false">
          Esconder
        </button>
      </template>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/services/api'

const route = useRoute()
const state = ref('loading') // loading | ok | error
const word = ref('')
const shown = ref(false)

onMounted(async () => {
  try {
    const { data } = await api.get(`/mimica/${route.params.code}`)
    word.value = data.word
    state.value = 'ok'
  } catch (err) {
    state.value = 'error'
  }
})
</script>
