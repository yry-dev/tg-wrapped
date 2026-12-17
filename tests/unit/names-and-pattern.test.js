import { describe, expect, it } from 'vitest'
import { cardFileName, slugify } from '../../src/lib/export.js'
import { generatePattern } from '../../src/lib/pattern.js'
import { PALETTES } from '../../src/lib/palettes.js'

describe('file names', () => {
  it('numbers each card and names its type', () => {
    expect(cardFileName({ type: 'bigNumber' }, 1)).toBe('02-big-number.png')
    expect(cardFileName({ type: 'cover' }, 9)).toBe('10-cover.png')
  })

  it('makes a safe slug from the deck title', () => {
    expect(slugify('Transgender Wrapped 2026')).toBe('transgender-wrapped-2026')
    expect(slugify('Café  ✨ year!')).toBe('cafe-year')
    expect(slugify('')).toBe('wrapped')
  })
})

describe('generatePattern', () => {
  const palette = PALETTES.trans

  it('gives the same pattern for the same seed', () => {
    const a = generatePattern({ seed: 42, density: 'medium', palette })
    const b = generatePattern({ seed: 42, density: 'medium', palette })
    expect(a).toBe(b)
  })

  it('gives a different pattern for a different seed', () => {
    const a = generatePattern({ seed: 42, density: 'medium', palette })
    const b = generatePattern({ seed: 43, density: 'medium', palette })
    expect(a).not.toBe(b)
  })
})
