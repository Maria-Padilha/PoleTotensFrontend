// Temáticas festivas dos jogos: enfeites (emojis caindo, guirlanda no topo, cantos) e fundo colorido.
// `config.festive_theme` guarda a chave; vazio = jogo sem temática.
export const FESTIVE_THEMES = {
  natal: {
    label: 'Natal',
    accent: '#c0262d',
    particles: ['❄️', '❄️', '✨', '⭐'],
    garland: ['🎄', '🎁', '⭐', '🔔', '🎅', '🔔', '⭐', '🎁', '🎄'],
    corners: ['🎄', '🎁'],
    bgLight: 'radial-gradient(circle at 20% 15%, #ffe3e3 0%, #fdf7f2 45%, #e3f3e6 100%)',
    bgDark: 'radial-gradient(circle at 20% 15%, #7a1a22 0%, #0d2a1a 60%, #06140c 100%)',
  },
  'ano-novo': {
    label: 'Ano Novo',
    accent: '#d4a017',
    particles: ['🎊', '✨', '🎉', '⭐'],
    garland: ['🥂', '🎆', '✨', '🕛', '✨', '🎇', '🥂'],
    corners: ['🍾', '🎆'],
    bgLight: 'radial-gradient(circle at 20% 15%, #fff3c4 0%, #fbf8ee 45%, #e6e9f7 100%)',
    bgDark: 'radial-gradient(circle at 20% 15%, #3b2f6b 0%, #0b0f2a 60%, #05071a 100%)',
  },
  pascoa: {
    label: 'Páscoa',
    accent: '#8e5cc4',
    particles: ['🌸', '🌷', '🥚', '🐣'],
    garland: ['🐰', '🥚', '🌷', '🐣', '🥕', '🌷', '🥚', '🐰'],
    corners: ['🐇', '🌷'],
    bgLight: 'radial-gradient(circle at 20% 15%, #f3e5ff 0%, #fff9ef 45%, #e2f6e4 100%)',
    bgDark: 'radial-gradient(circle at 20% 15%, #4a2d6b 0%, #1a2a1f 60%, #0b140e 100%)',
  },
  carnaval: {
    label: 'Carnaval',
    accent: '#e0245e',
    particles: ['🎊', '🎉', '✨', '🎭'],
    garland: ['🎭', '🥁', '🎺', '🎶', '🎺', '🥁', '🎭'],
    corners: ['🎭', '🎉'],
    bgLight: 'radial-gradient(circle at 15% 15%, #ffd6ea 0%, #fff8e6 40%, #d9f1ff 100%)',
    bgDark: 'radial-gradient(circle at 15% 15%, #7a1f5c 0%, #1a1240 55%, #08061e 100%)',
  },
}

export const FESTIVE_OPTIONS = Object.entries(FESTIVE_THEMES).map(([value, t]) => ({ value, label: t.label }))

export function festiveTheme(key) {
  return (key && FESTIVE_THEMES[key]) || null
}
