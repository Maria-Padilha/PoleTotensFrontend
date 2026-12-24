<template>
  <div class="card space-y-5">
    <h3 class="text-lg">{{ editing ? 'Editar jogo' : 'Adicionar jogo' }}</h3>
    <form class="space-y-5" @submit.prevent="$emit('save', { close: true })">
      <div v-if="!editing" class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="field">
          <label for="instance_totem">Totem</label>
          <select id="instance_totem" v-model="form.totem_id" required>
            <option value="" disabled>Selecione...</option>
            <option v-for="totem in totems" :key="totem.id" :value="totem.id">
              {{ totem.name }}
            </option>
          </select>
        </div>
        <div class="field">
          <label for="instance_game">Jogo (da sua biblioteca)</label>
          <select id="instance_game" v-model="form.user_game_id" required>
            <option value="" disabled>Selecione...</option>
            <option v-for="ug in myGames" :key="ug.id" :value="ug.id">
              {{ ug.game.name }}
            </option>
          </select>
        </div>
      </div>

      <HighlightPicker
        id="instance_title"
        v-model="form.title"
        label="Título"
        placeholder="Quiz de Casamento"
        :color="form.config.primary_color"
        required
      />
      <HighlightPicker
        id="instance_headline"
        v-model="form.config.headline"
        label="Subtítulo (opcional)"
        placeholder="Maria e Lucas"
        :color="form.config.primary_color"
      />
      <HighlightPicker
        id="instance_subtitle"
        v-model="form.config.subtitle"
        label="Subtítulo 2 (opcional)"
        placeholder="Descubra o quanto você conhece os noivos!"
        :color="form.config.primary_color"
      />
      <HighlightPicker
        id="instance_start_button_text"
        v-model="form.config.start_button_text"
        label="Texto do botão de início (opcional)"
        placeholder="Toque para começar"
        :color="form.config.primary_color"
      />
      <HighlightPicker
        id="instance_start_hint"
        v-model="form.config.start_hint"
        label="Texto de ajuda na tela inicial (opcional)"
        placeholder="Responda e veja sua pontuação no final"
        :color="form.config.primary_color"
      />

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div class="field">
          <label for="instance_theme">Tema</label>
          <select id="instance_theme" v-model="form.config.theme">
            <option value="claro">Claro</option>
            <option value="escuro">Escuro</option>
          </select>
        </div>
        <div class="field">
          <label for="instance_color">Cor de destaque</label>
          <input id="instance_color" v-model="form.config.primary_color" type="color" class="h-[42px]" />
        </div>
        <div class="field">
          <label for="instance_icon_color">Cor dos ícones</label>
          <div class="flex items-center gap-2">
            <input id="instance_icon_color" v-model="form.config.icon_color" type="color" class="h-[42px] flex-1" />
            <button v-if="form.config.icon_color" type="button" class="btn-ghost !px-3 !py-1.5 text-xs" @click="form.config.icon_color = ''">Padrão</button>
          </div>
        </div>
        <div class="field">
          <label for="instance_festive">Temática</label>
          <select id="instance_festive" v-model="form.config.festive_theme">
            <option value="">Sem temática</option>
            <option v-for="opt in FESTIVE_OPTIONS" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>
        <div class="field">
          <label for="instance_timer">Cronômetro (segundos por pergunta)</label>
          <input id="instance_timer" v-model.number="form.config.timer_seconds" type="number" min="0" />
        </div>
        <div class="field">
          <label for="instance_points">Pontos por pergunta</label>
          <input id="instance_points" v-model.number="form.config.points_per_question" type="number" min="1" />
        </div>
        <div class="field">
          <label for="instance_threshold">% de acerto pra "vitória"</label>
          <input
            id="instance_threshold"
            v-model.number="form.config.win_threshold"
            type="number"
            min="0"
            max="100"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ImageUploadField
          v-model="form.config.background_url"
          label="Imagem de fundo"
          :event-id="eventId"
          :game-slug="gameSlug"
          folder="fundo"
        />
        <ImageUploadField
          v-model="form.config.logo_url"
          label="Logo do evento"
          :event-id="eventId"
          :game-slug="gameSlug"
          folder="logo"
        />
      </div>

      <IconPicker
        v-if="!form.config.logo_url"
        v-model="form.config.icon"
        label="Ícone da tela inicial (se não tiver logo)"
      />

      <HighlightPicker
        id="instance_win"
        v-model="form.config.win_message"
        label="Mensagem de vitória"
        placeholder="Mandou muito bem, parabéns!"
        :color="form.config.primary_color"
      />
      <HighlightPicker
        id="instance_lose"
        v-model="form.config.lose_message"
        label="Mensagem de derrota"
        placeholder="Quase lá! Bora tentar de novo?"
        :color="form.config.primary_color"
      />
      <HighlightPicker
        id="instance_neutral"
        v-model="form.config.neutral_message"
        label="Mensagem neutra (opcional — usada pela Roleta em resultados neutros)"
        placeholder="Foi por pouco!"
        :color="form.config.primary_color"
      />

      <label class="flex items-center gap-2 text-sm font-bold text-ink">
        <input v-model="form.config.sound_enabled" type="checkbox" class="h-4 w-4 accent-primary" />
        Sons ativados (cronômetro, acerto e erro)
      </label>

      <div class="rounded-xl border border-ink/10 p-3">
        <label class="flex items-center gap-2 text-sm font-bold text-ink">
          <input v-model="form.config.capture_leads" type="checkbox" class="h-4 w-4 accent-primary" />
          Captar leads antes de jogar
        </label>
        <p class="mt-1 text-xs text-ink-muted">
          Pede nome, telefone, e-mail (opcional) e Instagram (opcional) antes de cada jogador começar.
          Os leads ficam na aba "Leads" do evento, com opção de baixar a lista.
        </p>
      </div>

      <!-- fontes e cores dos textos deste jogo (vazio = visual original do jogo) -->
      <div class="space-y-5 rounded-xl border border-ink/10 p-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h4 class="text-sm font-bold text-ink">Fontes e cores dos textos</h4>
            <p class="mt-0.5 text-xs text-ink-muted">
              Deixe em "Padrão" para manter o visual original deste jogo. Vale também para a tela em que o convidado digita o nome.
            </p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="btn-outline !px-3 !py-1.5 text-xs" @click="copyFromEvent">Copiar estilo do evento</button>
            <button type="button" class="btn-ghost !px-3 !py-1.5 text-xs" @click="clearTypography">Limpar</button>
          </div>
        </div>
        <div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <p class="mb-3 text-xs font-extrabold uppercase tracking-wider text-primary-600">Títulos</p>
            <TypographyGroup v-model="form.config.typography" prefix="title" with-default with-size default-font="Playfair Display" color-fallback="#2b2b2b" />
          </div>
          <div>
            <p class="mb-3 text-xs font-extrabold uppercase tracking-wider text-primary-600">Textos</p>
            <TypographyGroup v-model="form.config.typography" prefix="text" with-default default-font="Roboto" color-fallback="#6b6b6b" />
          </div>
        </div>
      </div>

      <component
        :is="gameDef.editor"
        v-if="gameDef"
        v-model="form.config[gameDef.editorField]"
        :event-id="eventId"
        :color="form.config.primary_color"
      />

      <div v-if="editing" class="field">
        <label>Link de preview</label>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" class="btn-outline !px-3.5 !py-1.5 text-xs" @click="$emit('generate-preview')">
            <Link2 :size="13" /> {{ previewLink ? 'Gerar novo link' : 'Gerar link de preview' }}
          </button>
        </div>
        <a
          v-if="previewLink"
          :href="previewLink"
          target="_blank"
          rel="noopener"
          class="mt-1 block break-all rounded-lg bg-primary-50 p-2 text-xs font-semibold text-primary-600
            hover:underline"
        >
          {{ previewLink }}
        </a>
      </div>

      <p v-if="error" class="field-error">{{ error }}</p>

      <div class="flex flex-wrap items-center justify-end gap-3">
        <p v-if="autosaveText" class="mr-auto text-xs font-bold" :class="autosave.state === 'error' ? 'text-danger' : 'text-ink-muted'">
          {{ autosaveText }}
        </p>
        <button type="button" class="btn-outline" @click="$emit('cancel')">Cancelar</button>
        <button
          v-if="editing"
          type="button"
          class="btn-outline"
          :disabled="saving"
          @click="$emit('save', { close: false })"
        >
          {{ saving ? 'Aplicando...' : 'Aplicar alterações' }}
        </button>
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? 'Salvando...' : 'Salvar jogo' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Link2 } from '@lucide/vue'
import HighlightPicker from '@/components/HighlightPicker.vue'
import ImageUploadField from '@/components/ImageUploadField.vue'
import IconPicker from '@/components/IconPicker.vue'
import TypographyGroup from '@/components/TypographyGroup.vue'
import { gameConfigFromAppearance } from '@/utils/appearance'
import { FESTIVE_OPTIONS } from '@/utils/festive'

const props = defineProps({
  form: { type: Object, required: true },
  // aparência do evento (aba Aparência), usada no botão "Copiar estilo do evento"
  eventAppearance: { type: Object, default: () => ({}) },
  editing: { type: Boolean, default: false },
  totems: { type: Array, default: () => [] },
  myGames: { type: Array, default: () => [] },
  gameDef: { type: Object, default: null },
  eventId: { type: [Number, String], required: true },
  gameSlug: { type: String, default: '' },
  error: { type: String, default: '' },
  saving: { type: Boolean, default: false },
  previewLink: { type: String, default: '' },
  // estado do salvamento automático: { state: '' | 'pending' | 'saving' | 'saved' | 'draft' | 'error', at, message }
  autosave: { type: Object, default: () => ({ state: '' }) },
})

const autosaveText = computed(() => {
  const a = props.autosave
  if (a.state === 'pending') return 'Alterações pendentes… salvando em instantes.'
  if (a.state === 'saving') return 'Salvando automaticamente…'
  if (a.state === 'saved') {
    const time = a.at ? new Date(a.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''
    return `✓ Salvo automaticamente${time ? ` às ${time}` : ''}`
  }
  if (a.state === 'draft') return 'Rascunho guardado neste navegador. Clique em "Salvar jogo" para criar o jogo.'
  if (a.state === 'error') return `Não foi possível salvar automaticamente (${a.message}). Suas alterações estão guardadas neste navegador; corrija e clique em "Aplicar alterações".`
  return ''
})

defineEmits(['save', 'cancel', 'generate-preview'])

function copyFromEvent() {
  Object.assign(props.form.config, gameConfigFromAppearance(props.eventAppearance))
}

function clearTypography() {
  props.form.config.typography = {}
}
</script>
