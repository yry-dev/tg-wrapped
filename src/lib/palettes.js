// Each palette sets every color a card uses.
// bg: card background. shapes: fill colors for the pattern shapes.
// panel / text: content panels and their text.
// accent / accentText: highlight panels and their text.
// outline: borders and shape outlines. shadow: the hard offset shadow under panels.
export const PALETTES = {
  trans: {
    name: 'Trans pride',
    bg: '#5BCEFA',
    shapes: ['#F5A9B8', '#FFFFFF', '#FFD23F', '#FF5FA2'],
    panel: '#FFFFFF',
    text: '#111111',
    accent: '#F5A9B8',
    accentText: '#111111',
    outline: '#111111',
    shadow: '#111111',
  },
  memphis: {
    name: 'Memphis primary',
    bg: '#FFF3D6',
    shapes: ['#FF4B3E', '#FFC914', '#1E88E5', '#00B3A4', '#FF7BC0'],
    panel: '#FFFFFF',
    text: '#111111',
    accent: '#FFC914',
    accentText: '#111111',
    outline: '#111111',
    shadow: '#111111',
  },
  pastel: {
    name: 'Sherbet pastel',
    bg: '#FFE3EE',
    shapes: ['#A8E6CF', '#FFD3B6', '#C7CEEA', '#FFF5BA', '#FFAAA5'],
    panel: '#FFFFFF',
    text: '#111111',
    accent: '#C7CEEA',
    accentText: '#111111',
    outline: '#111111',
    shadow: '#111111',
  },
  night: {
    name: 'After dark',
    bg: '#17142B',
    shapes: ['#FF2E88', '#00D1FF', '#FFE600', '#7CFF6B'],
    panel: '#26223F',
    text: '#FFFFFF',
    accent: '#FFE600',
    accentText: '#111111',
    outline: '#000000',
    shadow: '#FF2E88',
  },
  lesbian: {
    name: 'Lesbian pride',
    bg: '#FFF0E6',
    shapes: ['#D52D00', '#EF7627', '#FF9A56', '#D162A4', '#A30262'],
    panel: '#FFFFFF',
    text: '#111111',
    accent: '#FF9A56',
    accentText: '#111111',
    outline: '#111111',
    shadow: '#111111',
  },
  rainbow: {
    name: 'Rainbow pride',
    bg: '#FFFBEA',
    shapes: ['#E40303', '#FF8C00', '#FFED00', '#008026', '#004DFF', '#750787'],
    panel: '#FFFFFF',
    text: '#111111',
    accent: '#FFED00',
    accentText: '#111111',
    outline: '#111111',
    shadow: '#111111',
  },
}

export const DEFAULT_PALETTE = 'trans'

export function isPaletteKey(key) {
  return typeof key === 'string' && Object.hasOwn(PALETTES, key)
}

// Returns the palette with this key, or the default palette for an unknown key.
export function paletteByKey(key) {
  return isPaletteKey(key) ? PALETTES[key] : PALETTES[DEFAULT_PALETTE]
}

// Returns the palette for a card: its own override, else the deck palette.
export function paletteFor(card, deck) {
  return isPaletteKey(card.paletteOverride) ? PALETTES[card.paletteOverride] : paletteByKey(deck.palette)
}
