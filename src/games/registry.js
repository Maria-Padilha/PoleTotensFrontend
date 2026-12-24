import QuizPlayer from './quiz/QuizPlayer.vue'
import QuizQuestionsEditor from './quiz/QuizQuestionsEditor.vue'
import VerdadeiroFalsoPlayer from './verdadeiro-ou-falso/VerdadeiroFalsoPlayer.vue'
import VerdadeiroFalsoStatementsEditor from './verdadeiro-ou-falso/VerdadeiroFalsoStatementsEditor.vue'
import ForcaPlayer from './forca/ForcaPlayer.vue'
import ForcaWordsEditor from './forca/ForcaWordsEditor.vue'
import CacaPalavrasPlayer from './caca-palavras/CacaPalavrasPlayer.vue'
import CacaPalavrasWordsEditor from './caca-palavras/CacaPalavrasWordsEditor.vue'
import MemoriaPlayer from './jogo-da-memoria/MemoriaPlayer.vue'
import MemoriaCardsEditor from './jogo-da-memoria/MemoriaCardsEditor.vue'
import KaraokePlayer from './karaoke/KaraokePlayer.vue'
import KaraokeSongsEditor from './karaoke/KaraokeSongsEditor.vue'
import AcerteTempoPlayer from './acerte-o-tempo/AcerteTempoPlayer.vue'
import AcerteTempoEditor from './acerte-o-tempo/AcerteTempoEditor.vue'
import PareNoAlvoPlayer from './pare-no-alvo/ParePlayer.vue'
import PareNoAlvoEditor from './pare-no-alvo/PareEditor.vue'
import CortaFrutasPlayer from './corta-frutas/CortaFrutasPlayer.vue'
import CortaFrutasEditor from './corta-frutas/CortaFrutasEditor.vue'
import MimicaPlayer from './mimica/MimicaPlayer.vue'
import MimicaEditor from './mimica/MimicaEditor.vue'
import ImpostorPlayer from './impostor/ImpostorPlayer.vue'
import ImpostorEditor from './impostor/ImpostorEditor.vue'
import CeiaPlayer from './ceia/CeiaPlayer.vue'
import CeiaEditor from './ceia/CeiaEditor.vue'
import RoletaPlayer from './roleta-de-brindes/RoletaPlayer.vue'
import RoletaPrizesEditor from './roleta-de-brindes/RoletaPrizesEditor.vue'

export const gameRegistry = {
  quiz: {
    player: QuizPlayer,
    editor: QuizQuestionsEditor,
    editorField: 'questions',
    defaultConfig: () => ({ questions: [] }),
  },
  'verdadeiro-ou-falso': {
    player: VerdadeiroFalsoPlayer,
    editor: VerdadeiroFalsoStatementsEditor,
    editorField: 'statements',
    defaultConfig: () => ({ statements: [] }),
  },
  forca: {
    player: ForcaPlayer,
    editor: ForcaWordsEditor,
    editorField: 'words',
    defaultConfig: () => ({ words: [] }),
  },
  'caca-palavras': {
    player: CacaPalavrasPlayer,
    editor: CacaPalavrasWordsEditor,
    editorField: 'words',
    defaultConfig: () => ({ words: [] }),
  },
  'jogo-da-memoria': {
    player: MemoriaPlayer,
    editor: MemoriaCardsEditor,
    editorField: 'cards',
    defaultConfig: () => ({ cards: [] }),
  },
  karaoke: {
    player: KaraokePlayer,
    editor: KaraokeSongsEditor,
    editorField: 'songs',
    defaultConfig: () => ({ songs: [] }),
    // o ranking do karaokê é buscado pelo próprio jogo, que precisa do token
    wantsPublicToken: true,
  },
  'acerte-o-tempo': {
    player: AcerteTempoPlayer,
    editor: AcerteTempoEditor,
    editorField: 'timing',
    defaultConfig: () => ({ timing: { min_seconds: 0.1, max_seconds: 5, hide_clock: false, hide_after: 2 } }),
    // o ranking (por tentativa) é buscado pelo próprio jogo
    wantsPublicToken: true,
    // a tela final avisa quando a jogada ficou abaixo do recorde da pessoa
    wantsKeptBest: true,
    ownsRanking: true,
  },
  'pare-no-alvo': {
    player: PareNoAlvoPlayer,
    editor: PareNoAlvoEditor,
    editorField: 'zone',
    defaultConfig: () => ({ zone: { lives: 3, speed: 1 } }),
    // o ranking (por tentativa) é buscado pelo próprio jogo
    wantsPublicToken: true,
    // a tela final avisa quando a jogada ficou abaixo do recorde da pessoa
    wantsKeptBest: true,
    ownsRanking: true,
  },
  'corta-frutas': {
    player: CortaFrutasPlayer,
    editor: CortaFrutasEditor,
    editorField: 'fruit',
    defaultConfig: () => ({ fruit: { duration: 60, bombs: 'penalty', speed: 1 } }),
  },
  mimica: {
    player: MimicaPlayer,
    editor: MimicaEditor,
    editorField: 'mimica',
    defaultConfig: () => ({ mimica: { turn_seconds: 60, words: [], modes: ['mimica', 'som', 'desenho', 'sussurro'] } }),
    // o QR da palavra secreta é gerado pelo backend (precisa do token)
    wantsPublicToken: true,
    // jogo de equipes: não entra no ranking, não pede "Ver ranking" nem o nome de quem joga
    ownsRanking: true,
    skipsPlayerName: true,
  },
  impostor: {
    player: ImpostorPlayer,
    editor: ImpostorEditor,
    editorField: 'impostor',
    defaultConfig: () => ({ impostor: { rounds: 10, hint_seconds: 20, discuss_seconds: 120, words: [] } }),
    // o QR com o papel secreto de cada jogador é gerado pelo backend (precisa do token)
    wantsPublicToken: true,
    // jogo em grupo: não entra no ranking nem pede o nome de quem joga
    ownsRanking: true,
    skipsPlayerName: true,
  },
  'ceia-sob-ataque': {
    player: CeiaPlayer,
    editor: CeiaEditor,
    editorField: 'ceia',
    defaultConfig: () => ({ ceia: { wave_seconds: 30 } }),
    // placar próprio até o canto da tela: o link avulso esconde os botões dele durante a partida
    fullscreen: true,
    // jogado só pelo controle: o próprio menu tem a saída pro totem
    canExit: true,
    // o ranking (por onda alcançada) é buscado pelo próprio jogo
    wantsPublicToken: true,
    // a tela final avisa quando a partida ficou abaixo do recorde da pessoa
    wantsKeptBest: true,
    ownsRanking: true,
  },
  'roleta-de-brindes': {
    player: RoletaPlayer,
    editor: RoletaPrizesEditor,
    editorField: 'prizes',
    defaultConfig: () => ({ prizes: [] }),
  },
}

export function getGameDefinition(slug) {
  return gameRegistry[slug] || null
}
