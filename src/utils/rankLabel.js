// Nome na linha do ranking de jogos rápidos: o recorde leva a contagem real de jogadas "(3x)";
// a jogada mais recente que não é o recorde aparece como "última jogada".
export function rankName(row) {
  if (row.best === false) return `${row.name} · última jogada`
  return row.plays > 1 ? `${row.name} (${row.plays}x)` : row.name
}
