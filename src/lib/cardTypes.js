import { randomSeed } from './pattern.js'

// Each card type lists its text fields and its default content.
// The editor builds its form from `fields`. `items` and `tiles` set list limits.
export const CARD_TYPES = {
  cover: {
    label: 'Cover',
    fields: [
      { key: 'eyebrow', label: 'Eyebrow' },
      { key: 'title', label: 'Title' },
      { key: 'subtitle', label: 'Subtitle', multiline: true },
    ],
    defaults: () => ({ eyebrow: '2026', title: 'My year, wrapped', subtitle: 'A look back.' }),
  },
  bigNumber: {
    label: 'Big number',
    fields: [
      { key: 'above', label: 'Line above the number' },
      { key: 'number', label: 'Number' },
      { key: 'below', label: 'Line below the number' },
    ],
    defaults: () => ({ above: 'This year I had', number: '100', below: 'good days' }),
  },
  list: {
    label: 'Ranked list',
    fields: [{ key: 'headline', label: 'Headline' }],
    items: { min: 1, max: 8 },
    defaults: () => ({
      headline: 'Top moments',
      items: [
        { label: 'First moment', value: '' },
        { label: 'Second moment', value: '' },
        { label: 'Third moment', value: '' },
      ],
    }),
  },
  stats: {
    label: 'Stats grid',
    fields: [{ key: 'headline', label: 'Headline' }],
    tiles: { min: 2, max: 6 },
    defaults: () => ({
      headline: 'By the numbers',
      tiles: [
        { value: '12', label: 'things done' },
        { value: '3', label: 'big wins' },
      ],
    }),
  },
  text: {
    label: 'Text',
    fields: [
      { key: 'headline', label: 'Headline' },
      { key: 'body', label: 'Body', multiline: true },
    ],
    defaults: () => ({ headline: 'A note', body: 'Write a few lines here.' }),
  },
  photo: {
    label: 'Photo',
    fields: [
      { key: 'headline', label: 'Headline' },
      { key: 'caption', label: 'Caption', multiline: true },
    ],
    photo: true,
    defaults: () => ({ headline: 'A moment', image: '', caption: '' }),
  },
}

export function isCardType(key) {
  return typeof key === 'string' && Object.hasOwn(CARD_TYPES, key)
}

// Turns a type key into a file-name part: bigNumber -> big-number.
export function typeSlug(type) {
  return type.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())
}

export function newId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID()
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export function createCard(type, overrides = {}) {
  return {
    id: newId(),
    type,
    patternSeed: randomSeed(),
    patternDensity: 'medium',
    paletteOverride: null,
    ...CARD_TYPES[type].defaults(),
    ...overrides,
  }
}
