// Font sizes for card text, in two steps.
// 1. fitText and fitLine guess a size from the text length. The first paint uses this guess.
// 2. fitCard measures the rendered card and makes text smaller until it stays inside its box.
// The preview and the export both run fitCard on the same full-size card, so they agree.

// ratio: average glyph width as a fraction of the font size.
// A wide display face needs a higher ratio than a body face.

function longestWord(text) {
  return text.split(/\s+/).reduce((max, word) => Math.max(max, [...word].length), 1)
}

// For text that can wrap over many lines.
// chars: how many characters fit at the max size.
// width: the width of the text box in px. A single word must fit on one line.
export function fitText(text, { max, min, chars, width, ratio = 0.72 }) {
  const value = text ?? ''
  const len = Math.max(1, [...value].length)
  const byLength = len <= chars ? max : max * Math.sqrt(chars / len)
  const byWord = width / (longestWord(value) * ratio)
  return Math.round(Math.max(min, Math.min(max, byLength, byWord)))
}

// For text that must stay on one line, such as a big number.
export function fitLine(text, { max, min, width, ratio = 0.78 }) {
  const len = Math.max(1, [...(text ?? '')].length)
  return Math.round(Math.max(min, Math.min(max, width / (len * ratio))))
}

// The inline style for text that fitCard can make smaller. --fit-base keeps the guessed size.
export function fitStyle(size) {
  return { fontSize: `${size}px`, '--fit-base': size }
}

// fitCard does not make text smaller than this, in px.
const SMALLEST = 20

function overflowsX(el) {
  return el.scrollWidth > el.clientWidth + 1
}

// Makes the text in one full-size card fit. root: the card element.
// Each run starts again from the guessed sizes, so it is safe to run it many times.
// The measurements use layout sizes, so a CSS transform on the preview has no effect.
export function fitCard(root) {
  const els = [...root.querySelectorAll('[style*="--fit-base"]')]
  const size = new Map()
  const setSize = (el, px) => {
    size.set(el, px)
    el.style.fontSize = `${px}px`
  }
  for (const el of els) {
    setSize(el, Number(el.style.getPropertyValue('--fit-base')) || SMALLEST)
    // Panels break long words anywhere. Turn that off while measuring, so a word that is
    // too wide shows as overflow and the text gets smaller instead of breaking mid-word.
    el.style.overflowWrap = 'normal'
    el.style.whiteSpace = ''
  }

  // Each line must fit the width of its box.
  for (const el of els) {
    for (let step = 0; step < 30 && overflowsX(el) && size.get(el) > SMALLEST; step++) {
      const px = size.get(el)
      setSize(el, Math.max(SMALLEST, Math.min(px - 1, Math.floor((px * el.clientWidth) / el.scrollWidth))))
    }
  }

  // All panels together must fit the height of the card body.
  const body = root.querySelector('[data-card-body]')
  for (let step = 0; body && step < 40 && body.scrollHeight > body.clientHeight + 1; step++) {
    let changed = false
    for (const el of els) {
      const px = Math.max(SMALLEST, Math.floor(size.get(el) * 0.95))
      if (px < size.get(el)) {
        setSize(el, px)
        changed = true
      }
    }
    if (!changed) break
  }

  // Text that is still too wide at the smallest size may break mid-word and wrap.
  for (const el of els) {
    if (overflowsX(el)) {
      el.style.overflowWrap = 'anywhere'
      if (getComputedStyle(el).whiteSpace === 'nowrap') el.style.whiteSpace = 'normal'
    } else {
      el.style.overflowWrap = ''
    }
  }
}
