import { describe, expect, it } from 'vitest'
import { scopeSelector, scopeSelectorList } from '../../build/scope-selectors.js'

const S = '.tgwrapped'

describe('scopeSelector', () => {
  it('prefixes a plain utility', () => {
    expect(scopeSelector('.flex', S)).toBe('.tgwrapped .flex')
    expect(scopeSelector('.grid', S)).toBe('.tgwrapped .grid')
  })

  it('moves root-level variables onto the app root', () => {
    expect(scopeSelector(':root', S)).toBe(S)
    expect(scopeSelector(':host', S)).toBe(S)
    expect(scopeSelector('html', S)).toBe(S)
    expect(scopeSelector('body', S)).toBe(S)
  })

  it('leaves a selector already under the scope alone', () => {
    expect(scopeSelector('.tgwrapped', S)).toBe('.tgwrapped')
    expect(scopeSelector('.tgwrapped .card', S)).toBe('.tgwrapped .card')
    expect(scopeSelector('.tgwrapped:focus-visible', S)).toBe('.tgwrapped:focus-visible')
  })

  it('does not mistake a longer class for the scope', () => {
    expect(scopeSelector('.tgwrapped-foo', S)).toBe('.tgwrapped .tgwrapped-foo')
    expect(scopeSelector('.tgwrappedx', S)).toBe('.tgwrapped .tgwrappedx')
  })

  it('prefixes preflight element selectors and variants', () => {
    expect(scopeSelector('h1', S)).toBe('.tgwrapped h1')
    expect(scopeSelector('::placeholder', S)).toBe('.tgwrapped ::placeholder')
    expect(scopeSelector('.lg\\:sticky', S)).toBe('.tgwrapped .lg\\:sticky')
  })

  it('lets the universal selector reach the root as well', () => {
    expect(scopeSelector('*', S)).toBe('.tgwrapped, .tgwrapped *')
  })

  it('is idempotent', () => {
    const once = scopeSelector('.btn', S)
    expect(scopeSelector(once, S)).toBe(once)
  })
})

describe('scopeSelectorList', () => {
  it('scopes every member and drops duplicates', () => {
    expect(scopeSelectorList([':root', ':host', '.a'], S)).toEqual(['.tgwrapped', '.tgwrapped .a'])
  })

  it('expands the universal selector into two members', () => {
    expect(scopeSelectorList(['*', '::before'], S)).toEqual(['.tgwrapped', '.tgwrapped *', '.tgwrapped ::before'])
  })

  it('keeps the commas inside a functional pseudo-class', () => {
    expect(scopeSelectorList([':is(.a, [x])', ':is(.b, [x])'], S)).toEqual([
      '.tgwrapped :is(.a, [x])',
      '.tgwrapped :is(.b, [x])',
    ])
  })
})
