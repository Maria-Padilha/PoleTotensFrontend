import { HelpCircle, ThumbsUp, Type, Search, Gift, Layers, Mic, Timer, Crosshair, Cherry, Cookie, Gamepad2, Drama, VenetianMask } from '@lucide/vue'

// Ícone de cada tipo de jogo (usado nos cartões da tela inicial do totem).
const ICONS = {
  quiz: HelpCircle,
  'verdadeiro-ou-falso': ThumbsUp,
  forca: Type,
  'caca-palavras': Search,
  'roleta-de-brindes': Gift,
  'jogo-da-memoria': Layers,
  karaoke: Mic,
  'acerte-o-tempo': Timer,
  'pare-no-alvo': Crosshair,
  'corta-frutas': Cherry,
  mimica: Drama,
  impostor: VenetianMask,
  'ceia-sob-ataque': Cookie,
}

export function gameIcon(slug) {
  return ICONS[slug] || Gamepad2
}
