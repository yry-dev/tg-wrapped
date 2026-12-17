/*
 * PostCSS plugin for the embedded build: prefix every selector with the app's
 * root class, so the stylesheet cannot touch anything on the host page that
 * is not inside the widget.
 *
 * Tailwind's utilities are global class names by design (`.flex`,
 * `.grid`, ...) and its theme variables land on `:root, :host`. A host page
 * that defines the same names would be restyled by the widget. Scoping the
 * hand-written rules in app.css is not enough, because the generated ones are
 * not written by hand. This runs after Tailwind and rewrites the output.
 *
 * The selector logic is a pure function so it can be unit-tested without
 * PostCSS; the plugin wrapper only walks the tree.
 */

/** Rules inside these at-rules are not selectors and must be left alone. */
const OPAQUE_AT_RULES = /keyframes$/

/**
 * Scope one selector under `scope`.
 *
 * - `:root` and `:host` become the scope itself, so theme variables live on the
 *   app root and are inherited by everything inside it.
 * - `html` and `body` are treated the same way: the widget does not own them.
 * - `*` matches the root and everything inside it, so property defaults reach
 *   the root element as well as its descendants.
 * - A selector already under the scope is returned unchanged, which keeps the
 *   transform idempotent.
 */
export function scopeSelector(selector, scope) {
  const s = selector.trim()
  if (s === '') return s
  if (s === ':root' || s === ':host' || s === 'html' || s === 'body') return scope
  if (s === '*') return `${scope}, ${scope} *`
  // Already under the scope: the scope itself, or the scope followed by a
  // combinator, pseudo, attribute or another class (but not a longer name).
  if (s === scope || (s.startsWith(scope) && /^[\s.\[:>+~,]/.test(s.slice(scope.length)))) {
    return s
  }
  return `${scope} ${s}`
}

/**
 * Scope a list of selectors, dropping duplicates.
 *
 * Each entry is one whole selector. Do not split an entry on commas: a comma
 * can sit inside `:is()`, `:where()` or `:not()`.
 */
export function scopeSelectorList(selectors, scope) {
  const out = []
  for (const sel of selectors) {
    const scoped = sel.trim() === '*' ? [scope, `${scope} *`] : [scopeSelector(sel, scope)]
    for (const part of scoped) {
      if (part && !out.includes(part)) out.push(part)
    }
  }
  return out
}

function insideOpaqueAtRule(node) {
  for (let p = node.parent; p; p = p.parent) {
    if (p.type === 'atrule' && OPAQUE_AT_RULES.test(p.name)) return true
  }
  return false
}

/** The PostCSS plugin. */
export default function scopeSelectors(scope = '.tgwrapped') {
  return {
    postcssPlugin: 'tgwrapped-scope-selectors',
    Once(root) {
      root.walkRules((rule) => {
        if (insideOpaqueAtRule(rule)) return
        rule.selectors = scopeSelectorList(rule.selectors, scope)
      })
    },
  }
}
scopeSelectors.postcss = true
