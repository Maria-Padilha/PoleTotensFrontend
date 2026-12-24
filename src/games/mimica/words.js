// Palavras da Mímica: { word, category, difficulty } — dificuldade 1 (fácil), 2 (média) ou 3 (difícil).
// Palavra mais difícil rende casas extras no dado.
export const DIFFICULTIES = [
  { value: 1, label: 'Fácil', bonus: 0 },
  { value: 2, label: 'Média', bonus: 1 },
  { value: 3, label: 'Difícil', bonus: 2 },
]

export const CATEGORIES = ['Natal', 'Ações', 'Animais', 'Filmes e séries', 'Profissões', 'Objetos']

const w = (category, difficulty, ...words) => words.map((word) => ({ word, category, difficulty }))

export const NATAL_WORDS = [
  ...w('Natal', 1, 'Papai Noel', 'Árvore de Natal', 'Presente', 'Boneco de neve', 'Sino de Natal', 'Pisca-pisca', 'Meia na lareira'),
  ...w('Natal', 2, 'Rena', 'Panetone', 'Trenó', 'Amigo secreto', 'Peru de Natal', 'Embrulhar presente', 'Rabanada', 'Chaminé'),
  ...w('Natal', 3, 'Presépio', 'Estrela de Belém', 'Quebra-nozes', 'Carta pro Papai Noel', 'Cantar Noite Feliz', 'Duende', 'Guirlanda'),
]

export const GERAIS_WORDS = [
  ...w('Ações', 1, 'Escovar os dentes', 'Tomar banho', 'Dirigir um carro', 'Dormir', 'Falar ao telefone', 'Dançar'),
  ...w('Ações', 2, 'Tocar guitarra', 'Pescar', 'Tirar selfie', 'Jogar futebol', 'Andar de bicicleta', 'Pular corda', 'Cozinhar macarrão'),
  ...w('Ações', 3, 'Surfar', 'Passar roupa', 'Plantar uma árvore', 'Pintar a parede', 'Ser um robô', 'Dormir em pé'),
  ...w('Animais', 1, 'Cachorro', 'Gato', 'Macaco', 'Elefante'),
  ...w('Animais', 2, 'Pinguim', 'Cobra', 'Canguru', 'Galinha'),
  ...w('Animais', 3, 'Preguiça', 'Polvo', 'Camaleão'),
  ...w('Profissões', 1, 'Médico', 'Cozinheiro', 'Bombeiro'),
  ...w('Profissões', 2, 'Dentista', 'Cabeleireiro', 'Garçom', 'Fotógrafo'),
  ...w('Profissões', 3, 'Astronauta', 'Maestro', 'Mágico'),
  ...w('Filmes e séries', 1, 'Rei Leão', 'Frozen', 'Homem-Aranha'),
  ...w('Filmes e séries', 2, 'Titanic', 'Harry Potter', 'Procurando Nemo'),
  ...w('Filmes e séries', 3, 'Tubarão', 'Matrix', 'Vingadores'),
  ...w('Objetos', 1, 'Guarda-chuva', 'Óculos', 'Celular'),
  ...w('Objetos', 2, 'Liquidificador', 'Violão', 'Chuveiro'),
  ...w('Objetos', 3, 'Aspirador de pó', 'Furadeira', 'Despertador'),
]

export const DEFAULT_WORDS = [...NATAL_WORDS, ...GERAIS_WORDS]

// aceita texto simples (config antiga: lista de strings) e objetos
export function normalizeWord(entry) {
  if (typeof entry === 'string') return { word: entry.trim(), category: '', difficulty: 1 }
  return {
    word: String(entry?.word || '').trim(),
    category: String(entry?.category || '').trim(),
    difficulty: [1, 2, 3].includes(Number(entry?.difficulty)) ? Number(entry.difficulty) : 1,
  }
}

// desafios das casas especiais (todos da mesa participam)
export const DEFAULT_CHALLENGES = [
  'Todos fazem a dança do Papai Noel por 10 segundos!',
  'Imitem uma rena correndo pela sala!',
  'Cantem juntos o refrão de uma música de Natal!',
  'Façam uma pose de foto de família, sem rir!',
  'Contem uma lembrança de Natal em 15 segundos.',
  'Façam o "Ho ho ho" mais alto que conseguirem!',
  'Abraço coletivo de 5 segundos!',
  'Falem "Feliz Natal" em um idioma inventado!',
  'Imitem alguém da equipe adversária (com carinho!).',
  'Todos fazem cara de surpresa ao abrir um presente.',
]
