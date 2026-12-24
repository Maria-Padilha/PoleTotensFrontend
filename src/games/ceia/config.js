// Números do Ceia Sob Ataque. Tudo que é balanceamento mora aqui, fora da lógica.
// Distâncias em "unidades de mundo": o lado menor da tela sempre mede 720.

export const BALANCE = {
  shortSide: 720,
  totalWaves: 10,
  waveSeconds: 30, // o painel pode trocar (20, 30 ou 45)
  hpScale: 1.15, // por onda
  damageScale: 1.15,
  speedScale: 1.03,
  deadZone: 0.2,
  hero: { hp: 100, speed: 260, damage: 10, shotsPerSecond: 4, radius: 24, size: 104 },
  bullet: { speed: 640, radius: 9, life: 1.6 },
  dash: { speed: 820, time: 0.18, cooldown: 1.2 },
  healBetweenWaves: 0.3, // fração da vida máxima recuperada a cada onda vencida
  invulnerableAfterHit: 0.6,
  shopSeconds: 15,
  idleSeconds: 30,
  // capangas por onda: first + step * (onda - 1) → 15 estrelinhas + 10 do chefinho na onda 1
  minions: { first: 15, step: 10 },
  prices: { common: [20, 40, 80], rare: 100 },
  rareFromWave: 3,
}

// sprite = prefixo dos arquivos em assets/sprites
export const ENEMIES = {
  duende: { name: 'Duendes malvados', sprite: 'duende', hp: 20, speed: 90, damage: 8, radius: 22, size: 92, stars: 1 },
  quebranozes: { name: 'Quebra-nozes', sprite: 'quebranozes', hp: 34, speed: 70, damage: 10, radius: 24, size: 100, stars: 1 },
  bola: { name: 'Bolas de enfeite', sprite: 'bola_enfeite', hp: 20, speed: 85, damage: 9, radius: 22, size: 82, stars: 1, shards: 5 },
  pisca: { name: 'Pisca-piscas', sprite: 'pisca_pisca', hp: 15, speed: 135, damage: 7, radius: 20, size: 104, stars: 1 },
  rasguinho: { name: 'Rasguinhos', sprite: 'rasguinho', hp: 24, speed: 120, damage: 10, radius: 21, size: 84, stars: 1, hop: true },
}

export const BOSSES = {
  boneco: { name: 'Boneco de Neve Rabugento', sprite: 'boneco_neve', aura: 'aura_boneco_neve', hp: 250, speed: 70, damage: 20, radius: 52, size: 170, stars: 10, attack: 'roll', every: 4 },
  rena: { name: 'Rena Descontrolada', feminine: true, sprite: 'rena', aura: 'aura_rena', hp: 260, speed: 80, damage: 20, radius: 54, size: 180, stars: 10, attack: 'charge', every: 3.6 },
  anjo: { name: 'Anjo da Árvore', sprite: 'anjo', aura: 'aura_anjo', hp: 240, speed: 75, damage: 16, radius: 46, size: 160, stars: 10, attack: 'stars', every: 2.8, keepAway: 300 },
  noel: { name: 'Papai Noel do Mal', sprite: 'noel_mal', aura: 'aura_noel_mal', hp: 300, speed: 62, damage: 20, radius: 52, size: 178, stars: 10, attack: 'coal', every: 3 },
  rasga: { name: 'Rasga-Presentes', sprite: 'rasga_presentes', aura: 'aura_rasga_presentes', hp: 800, speed: 55, damage: 22, radius: 76, size: 250, stars: 10, attack: 'rasga', every: 3.2, final: true },
}

export const EVOLVED = { size: 1.25, hp: 2, speed: 1.15, stars: 25 }

// kinds: capangas da onda; bosses: chefinhos que entram no meio da onda
export const WAVES = [
  { kinds: ['duende'], bosses: [{ id: 'boneco' }] },
  { kinds: ['duende'], bosses: [{ id: 'boneco' }] },
  { kinds: ['quebranozes', 'duende'], bosses: [{ id: 'rena' }] },
  { kinds: ['quebranozes', 'duende'], bosses: [{ id: 'rena' }] },
  { kinds: ['bola', 'quebranozes'], bosses: [{ id: 'anjo' }] },
  { kinds: ['bola', 'duende'], bosses: [{ id: 'anjo' }] },
  { kinds: ['pisca', 'bola'], bosses: [{ id: 'noel' }] },
  { kinds: ['pisca', 'quebranozes'], bosses: [{ id: 'noel' }] },
  { kinds: ['rasguinho', 'pisca'], bosses: [{ id: 'boneco', evolved: true }, { id: 'rena', evolved: true }] },
  { kinds: ['rasguinho'], bosses: [{ id: 'rasga' }] },
]

export const UPGRADES = {
  // rate e damage multiplicam os valores base do herói, por nível
  rapido: { name: 'Tiro mais rápido', icon: 'ic_rapido', max: 3, rate: [1, 1.25, 1.5, 1.8], text: ['Atira 25% mais rápido', 'Atira 50% mais rápido', 'Atira 80% mais rápido'] },
  dano: { name: 'Mais dano', icon: 'ic_dano', max: 3, damage: [1, 1.3, 1.6, 2], text: ['Tiros com 30% mais dano', 'Tiros com 60% mais dano', 'Tiros com o dobro do dano'] },
  duplo: { name: 'Tiro duplo', icon: 'ic_tiro_duplo', max: 3, text: ['2 confeitos por disparo', '3 confeitos por disparo', '4 confeitos por disparo'] },
  glace: { name: 'Glacê gelado', icon: 'ic_glace', max: 3, text: ['Deixa o inimigo 30% mais lento', 'Lentidão de 45%', 'Lentidão de 60%'] },
  perfurante: { name: 'Tiro perfurante', icon: 'ic_perfurante', max: 3, text: ['Atravessa mais 1 inimigo', 'Atravessa mais 2 inimigos', 'Atravessa mais 3 inimigos'] },
  bengala: { name: 'Bengala explosiva', icon: 'ic_bengala', max: 3, text: ['Explosão com dano em área', 'Explosão maior', 'Explosão enorme'] },
  vida: { name: 'Mais vida', icon: 'ic_vida', max: 3, text: ['+25 de vida máxima', '+25 de vida máxima', '+25 de vida máxima'] },
  dash: { name: 'Esquiva mais rápida', icon: 'ic_dash', max: 3, text: ['Recarrega mais depressa', 'Recarrega ainda mais depressa', 'Esquiva quase sem espera'] },
  aura: { name: 'Aura de canela', icon: 'ic_aura', max: 3, text: ['Queima quem chega perto', 'Queima mais forte', 'Queima devastadora'] },
  treno: { name: 'Trenó Fantasma', icon: 'ic_treno', max: 1, rare: true, text: ['Atravessa a tela de tempos em tempos'] },
  neve: { name: 'Chuva de Neve', icon: 'ic_neve', max: 1, rare: true, text: ['Congela todos por 3 s em cada onda'] },
  meia: { name: 'Meia Mágica', icon: 'ic_meia', max: 1, rare: true, text: ['Revive uma vez com metade da vida'] },
  estrela: { name: 'Estrela de Natal', icon: 'ic_estrela', max: 1, rare: true, text: ['Dobra o valor das estrelinhas'] },
}

export const SHOP_SIZE = 4
