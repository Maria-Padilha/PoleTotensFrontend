// Nome na linha do ranking de jogos rápidos: leva a contagem real de jogadas, "Ana (3x)".
export function rankName(row) {
  return row.plays > 1 ? `${row.name} (${row.plays}x)` : row.name
}
