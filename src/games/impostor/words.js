// Palavras do Impostor: { word, category, hint } — o impostor não vê a palavra, só a dica.
const w = (category, ...pairs) => pairs.map(([word, hint]) => ({ word, category, hint }))

export const DEFAULT_WORDS = [
  ...w('Natal', ['Papai Noel', 'É um personagem'], ['Panetone', 'Algo que se come'], ['Árvore de Natal', 'Fica dentro de casa'], ['Presépio', 'É uma cena montada'],
    ['Rena', 'É um animal'], ['Trenó', 'É um veículo'], ['Meia de Natal', 'Fica pendurada'], ['Pisca-pisca', 'Brilha e enfeita'],
    ['Peru', 'Vai pra mesa'], ['Amigo secreto', 'É uma brincadeira'], ['Sino', 'Faz barulho']),
  ...w('Comida', ['Pizza', 'Tem vários sabores'], ['Churrasco', 'Reúne muita gente'], ['Sorvete', 'É gelado'], ['Feijoada', 'É um prato típico'],
    ['Brigadeiro', 'Doce de festa'], ['Sushi', 'Vem de outro país'], ['Pipoca', 'Faz barulho ao ser feita']),
  ...w('Animais', ['Elefante', 'É bem grande'], ['Pinguim', 'Gosta de frio'], ['Cachorro', 'Muita gente tem em casa'], ['Girafa', 'É muito alta'],
    ['Macaco', 'Gosta de subir'], ['Tartaruga', 'É bem devagar']),
  ...w('Lugares', ['Praia', 'Tem areia'], ['Escola', 'Tem horário'], ['Cinema', 'Fica escuro'], ['Aeroporto', 'Tem muita fila'],
    ['Hospital', 'Todo mundo evita'], ['Shopping', 'Tem muitas lojas']),
  ...w('Objetos', ['Guarda-chuva', 'Protege de algo'], ['Celular', 'Quase todo mundo tem'], ['Geladeira', 'Fica na cozinha'], ['Violão', 'Faz música'],
    ['Espelho', 'Mostra algo'], ['Relógio', 'Marca algo']),
]

export function normalizeWord(entry) {
  return {
    word: String(entry?.word || '').trim(),
    category: String(entry?.category || '').trim(),
    hint: String(entry?.hint || '').trim(),
  }
}
