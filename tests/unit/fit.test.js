import { describe, expect, it } from 'vitest'
import { fitLine, fitStyle, fitText } from '../../src/lib/fit.js'

describe('fitText', () => {
  const opts = { max: 100, min: 40, chars: 10, width: 800 }

  it('uses the max size for short text', () => {
    expect(fitText('Short', opts)).toBe(100)
  })

  it('gives longer text a smaller size', () => {
    const a = fitText('a b c d e f g h i j k l m n o p', opts)
    const b = fitText('a b c d e f g h i j k l m n o p q r s t u v w x y z a b c d e f', opts)
    expect(a).toBeLessThan(100)
    expect(b).toBeLessThan(a)
  })

  it('does not go below the min size', () => {
    expect(fitText('word '.repeat(200), opts)).toBe(40)
  })

  it('makes the longest word fit the width', () => {
    // 20 characters at ratio 0.72 must fit 800 px: 800 / (20 * 0.72) = 55.6.
    expect(fitText('abcdefghijklmnopqrst', { ...opts, chars: 100 })).toBe(56)
  })

  it('accepts empty and missing text', () => {
    expect(fitText('', opts)).toBe(100)
    expect(fitText(undefined, opts)).toBe(100)
  })
})

describe('fitLine', () => {
  const opts = { max: 400, min: 80, width: 800 }

  it('gives a longer line a smaller size', () => {
    expect(fitLine('1,000,000', opts)).toBeLessThan(fitLine('100', opts))
  })

  it('stays between min and max', () => {
    expect(fitLine('1', opts)).toBe(400)
    expect(fitLine('9'.repeat(100), opts)).toBe(80)
  })
})

describe('fitStyle', () => {
  it('sets the font size and keeps the guessed size for fitCard', () => {
    expect(fitStyle(64)).toEqual({ fontSize: '64px', '--fit-base': 64 })
  })
})
