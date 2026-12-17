import { reactive, watch } from 'vue'
import { CARD_TYPES, createCard, isCardType, newId } from './cardTypes.js'
import { isPaletteKey } from './palettes.js'
import { isDensityKey, randomSeed } from './pattern.js'
import { sampleDeck } from './sample.js'

const STORAGE_KEY = 'wrapped-card-maker.deck.v1'
// A saved deck that fails validation is copied here before the app overwrites it.
const BACKUP_KEY = 'wrapped-card-maker.deck.v1.damaged'
export const MAX_CARDS = 40

// Checks the shape of a deck from a file or from storage.
// Returns { deck, warnings } with missing optional fields filled in, or { error } with a message.
// A damaged photo does not reject the deck: the photo becomes empty and a warning says so.
export function validateDeck(raw) {
  const warnings = []
  const fail = (error) => ({ error })
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fail('The file does not hold a deck object.')
  if (typeof raw.title !== 'string') return fail('The deck has no "title" text.')
  if (raw.footer != null && typeof raw.footer !== 'string') return fail('The deck "footer" must be text.')
  if (!isPaletteKey(raw.palette)) return fail(`The deck palette "${raw.palette}" is not known.`)
  if (!Array.isArray(raw.cards) || raw.cards.length === 0) return fail('The deck has no cards.')
  if (raw.cards.length > MAX_CARDS) return fail(`The deck has more than ${MAX_CARDS} cards.`)

  const cards = []
  for (const [index, card] of raw.cards.entries()) {
    const where = `Card ${index + 1}`
    if (!card || typeof card !== 'object') return fail(`${where} is not an object.`)
    if (!isCardType(card.type)) return fail(`${where} has an unknown type "${card.type}".`)
    const spec = CARD_TYPES[card.type]
    const defaults = spec.defaults()
    const out = {
      id: typeof card.id === 'string' && card.id ? card.id : newId(),
      type: card.type,
      patternSeed: Number.isInteger(card.patternSeed) ? card.patternSeed : randomSeed(),
      patternDensity: isDensityKey(card.patternDensity) ? card.patternDensity : 'medium',
      paletteOverride: isPaletteKey(card.paletteOverride) ? card.paletteOverride : null,
    }
    for (const key of Object.keys(defaults)) {
      const value = card[key]
      if (value === undefined) {
        out[key] = defaults[key]
      } else if (key === 'items' || key === 'tiles') {
        const limits = spec[key]
        if (!Array.isArray(value)) return fail(`${where}: "${key}" must be a list.`)
        if (value.length < limits.min || value.length > limits.max) {
          return fail(`${where}: "${key}" must have ${limits.min} to ${limits.max} entries.`)
        }
        const fields = key === 'items' ? ['label', 'value'] : ['value', 'label']
        const entries = []
        for (const entry of value) {
          if (!entry || typeof entry !== 'object') return fail(`${where}: each entry in "${key}" must be an object.`)
          const clean = {}
          for (const f of fields) {
            if (entry[f] != null && typeof entry[f] !== 'string') return fail(`${where}: "${key}.${f}" must be text.`)
            clean[f] = entry[f] ?? ''
          }
          entries.push(clean)
        }
        out[key] = entries
      } else if (key === 'image' && (typeof value !== 'string' || (value && !value.startsWith('data:image/')))) {
        out[key] = ''
        warnings.push(`${where}: the photo was damaged, so the app removed it.`)
      } else if (typeof value !== 'string') {
        return fail(`${where}: "${key}" must be text.`)
      } else {
        out[key] = value
      }
    }
    cards.push(out)
  }
  const ids = new Set()
  for (const card of cards) {
    if (ids.has(card.id)) card.id = newId()
    ids.add(card.id)
  }
  return { deck: { title: raw.title, footer: raw.footer ?? '', palette: raw.palette, cards }, warnings }
}

function loadStored() {
  let text = null
  try {
    text = localStorage.getItem(STORAGE_KEY)
  } catch {
    return { deck: sampleDeck(), notice: 'This browser blocks storage. Your changes will not be saved.' }
  }
  if (!text) return { deck: sampleDeck(), notice: '' }
  let result
  try {
    result = validateDeck(JSON.parse(text))
  } catch {
    result = { error: 'The saved text is not valid JSON.' }
  }
  if (result.deck) return { deck: result.deck, notice: result.warnings.join(' ') }
  return {
    deck: sampleDeck(),
    notice: `The saved deck was damaged, so the sample deck is shown. (${result.error}) ${backUp(text)}`,
  }
}

// Copies damaged saved text to BACKUP_KEY. Returns a sentence for the notice.
function backUp(text) {
  try {
    localStorage.setItem(BACKUP_KEY, text)
    return `The app copied the damaged text to the localStorage key "${BACKUP_KEY}".`
  } catch {
    return 'The app could not keep a copy of the damaged text. Your next change replaces it.'
  }
}

const initial = loadStored()

export const deck = reactive(initial.deck)

// ui.saveError: set when the last save failed. ui.notice: a short message for the user.
export const ui = reactive({
  selectedId: deck.cards[0]?.id ?? null,
  saveError: '',
  notice: initial.notice,
})

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(deck))
    ui.saveError = ''
  } catch (err) {
    // Chrome and Safari use QuotaExceededError (code 22). Firefox uses NS_ERROR_DOM_QUOTA_REACHED (code 1014).
    const full =
      err?.name === 'QuotaExceededError' ||
      err?.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      err?.code === 22 ||
      err?.code === 1014
    ui.saveError = full
      ? 'Browser storage is full, so the last change is not saved. Your deck stays open in this tab. Use Export JSON to keep a copy, or remove a photo to free space.'
      : 'The browser could not save the deck. Your deck stays open in this tab. Use Export JSON to keep a copy.'
  }
}

watch(deck, save, { deep: true })

export function selectedCard() {
  return deck.cards.find((c) => c.id === ui.selectedId) ?? deck.cards[0] ?? null
}

export function selectCard(id) {
  ui.selectedId = id
}

export function addCard(type) {
  if (deck.cards.length >= MAX_CARDS) {
    ui.notice = `A deck can hold ${MAX_CARDS} cards at most.`
    return
  }
  const card = createCard(type)
  const index = deck.cards.findIndex((c) => c.id === ui.selectedId)
  deck.cards.splice(index + 1, 0, card)
  ui.selectedId = card.id
}

export function duplicateCard(id) {
  if (deck.cards.length >= MAX_CARDS) {
    ui.notice = `A deck can hold ${MAX_CARDS} cards at most.`
    return
  }
  const index = deck.cards.findIndex((c) => c.id === id)
  if (index < 0) return
  const copy = { ...JSON.parse(JSON.stringify(deck.cards[index])), id: newId() }
  deck.cards.splice(index + 1, 0, copy)
  ui.selectedId = copy.id
}

export function deleteCard(id) {
  if (deck.cards.length <= 1) {
    ui.notice = 'A deck needs at least one card.'
    return
  }
  const index = deck.cards.findIndex((c) => c.id === id)
  if (index < 0) return
  deck.cards.splice(index, 1)
  if (ui.selectedId === id) ui.selectedId = deck.cards[Math.min(index, deck.cards.length - 1)].id
}

export function moveCard(id, step) {
  const from = deck.cards.findIndex((c) => c.id === id)
  const to = from + step
  if (from < 0 || to < 0 || to >= deck.cards.length) return
  const [card] = deck.cards.splice(from, 1)
  deck.cards.splice(to, 0, card)
}

export function replaceDeck(next) {
  deck.title = next.title
  deck.footer = next.footer
  deck.palette = next.palette
  deck.cards = next.cards
  ui.selectedId = deck.cards[0]?.id ?? null
}

export function resetDeck() {
  replaceDeck(sampleDeck())
}
