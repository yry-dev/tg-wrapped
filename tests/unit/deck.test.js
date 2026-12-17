import { describe, expect, it } from 'vitest'
import { MAX_CARDS, validateDeck } from '../../src/lib/deck.js'
import { sampleDeck } from '../../src/lib/sample.js'

// A deck as JSON.parse would give it: a plain copy of the sample deck.
const sample = () => JSON.parse(JSON.stringify(sampleDeck()))

describe('validateDeck', () => {
  it('accepts the sample deck without warnings', () => {
    const { deck, warnings, error } = validateDeck(sample())
    expect(error).toBeUndefined()
    expect(warnings).toEqual([])
    expect(deck.cards).toHaveLength(sample().cards.length)
  })

  it('rejects input that is not a deck object', () => {
    expect(validateDeck(null).error).toMatch(/deck object/)
    expect(validateDeck([]).error).toMatch(/deck object/)
    expect(validateDeck('deck').error).toMatch(/deck object/)
  })

  it('rejects a deck without a title', () => {
    const raw = sample()
    delete raw.title
    expect(validateDeck(raw).error).toMatch(/title/)
  })

  it('rejects an unknown palette', () => {
    expect(validateDeck({ ...sample(), palette: 'nope' }).error).toMatch(/palette/)
  })

  it('rejects a deck with no cards or too many cards', () => {
    expect(validateDeck({ ...sample(), cards: [] }).error).toMatch(/no cards/)
    const card = sample().cards[0]
    expect(validateDeck({ ...sample(), cards: Array(MAX_CARDS + 1).fill(card) }).error).toMatch(/more than/)
  })

  it('rejects an unknown card type', () => {
    const raw = sample()
    raw.cards[0].type = 'poster'
    expect(validateDeck(raw).error).toMatch(/unknown type/)
  })

  it('rejects a list with too many items', () => {
    const raw = sample()
    const list = raw.cards.find((c) => c.type === 'list')
    list.items = Array.from({ length: 9 }, () => ({ label: 'x', value: '' }))
    expect(validateDeck(raw).error).toMatch(/items/)
  })

  it('fills in missing fields with the defaults', () => {
    const { deck } = validateDeck({ title: 'T', palette: 'trans', cards: [{ type: 'text' }] })
    expect(deck.footer).toBe('')
    expect(deck.cards[0]).toMatchObject({ type: 'text', headline: 'A note', patternDensity: 'medium' })
    expect(typeof deck.cards[0].id).toBe('string')
  })

  it('removes a damaged photo and warns', () => {
    const { deck, warnings } = validateDeck({
      title: 'T',
      palette: 'trans',
      cards: [{ type: 'photo', image: 'https://example.com/a.png' }],
    })
    expect(deck.cards[0].image).toBe('')
    expect(warnings).toHaveLength(1)
  })

  it('gives each card a unique id', () => {
    const raw = sample()
    raw.cards[1].id = raw.cards[0].id
    const ids = validateDeck(raw).deck.cards.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
