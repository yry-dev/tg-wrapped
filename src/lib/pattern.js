// Seeded Memphis pattern generator.
// The same seed, density and palette always give the same SVG,
// so the preview and the exported PNG match.

import { DEFAULT_PALETTE, PALETTES } from './palettes.js'

export const CARD_W = 1080
export const CARD_H = 1920

export const DENSITIES = {
  sparse: { label: 'Sparse', cell: 330, skip: 0.35 },
  medium: { label: 'Medium', cell: 250, skip: 0.18 },
  busy: { label: 'Busy', cell: 190, skip: 0.06 },
}

export function isDensityKey(key) {
  return typeof key === 'string' && Object.hasOwn(DENSITIES, key)
}

// mulberry32: a small, fast PRNG. Returns a function that gives numbers in [0, 1).
export function mulberry32(seed) {
  let a = seed >>> 0
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randomSeed() {
  return Math.floor(Math.random() * 2 ** 31)
}

const STROKE = 8
const n = (v) => Math.round(v * 10) / 10

// Draws a thick colored line with a black outline: a wide black stroke, then the color on top.
function outlinedLine(d, color, width, outline) {
  return (
    `<path d="${d}" fill="none" stroke="${outline}" stroke-width="${n(width + STROKE * 2)}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(width)}" stroke-linecap="round" stroke-linejoin="round"/>`
  )
}

// Each shape is drawn around (0, 0) and fits inside a circle of radius r.
// o: outline color. c: fill color. The dot grid uses only the outline color.
const SHAPES = {
  circle(r, o, c) {
    return `<circle r="${n(r * 0.75)}" fill="${c}" stroke="${o}" stroke-width="${STROKE}"/>`
  },
  ring(r, o, c) {
    return (
      `<circle r="${n(r * 0.7)}" fill="none" stroke="${o}" stroke-width="${n(r * 0.28 + STROKE * 2)}"/>` +
      `<circle r="${n(r * 0.7)}" fill="none" stroke="${c}" stroke-width="${n(r * 0.28)}"/>`
    )
  },
  halfCircle(r, o, c) {
    return `<path d="M ${n(-r * 0.85)} ${n(r * 0.25)} A ${n(r * 0.85)} ${n(r * 0.85)} 0 0 1 ${n(r * 0.85)} ${n(r * 0.25)} Z" fill="${c}" stroke="${o}" stroke-width="${STROKE}" stroke-linejoin="round"/>`
  },
  triangle(r, o, c) {
    const pts = [0, 1, 2]
      .map((i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3
        return `${n(Math.cos(a) * r * 0.85)},${n(Math.sin(a) * r * 0.85 + r * 0.1)}`
      })
      .join(' ')
    return `<polygon points="${pts}" fill="${c}" stroke="${o}" stroke-width="${STROKE}" stroke-linejoin="round"/>`
  },
  squiggle(r, o, c) {
    const w = r * 0.9
    const amp = r * 0.3
    const steps = 4
    const seg = (2 * w) / steps
    let d = `M ${n(-w)} 0`
    for (let i = 0; i < steps; i++) {
      const x0 = -w + i * seg
      const dir = i % 2 === 0 ? -1 : 1
      d += ` Q ${n(x0 + seg / 2)} ${n(dir * amp * 2)} ${n(x0 + seg)} 0`
    }
    return outlinedLine(d, c, r * 0.18, o)
  },
  zigzag(r, o, c) {
    const w = r * 0.9
    const amp = r * 0.28
    const steps = 6
    const pts = []
    for (let i = 0; i <= steps; i++) {
      pts.push(`${n(-w + (i * 2 * w) / steps)} ${n(i % 2 === 0 ? amp : -amp)}`)
    }
    return outlinedLine(`M ${pts.join(' L ')}`, c, r * 0.16, o)
  },
  dotGrid(r, o) {
    const count = 4
    const gap = (r * 1.3) / (count - 1)
    const dot = r * 0.09
    let out = ''
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < count; j++) {
        out += `<circle cx="${n(-r * 0.65 + i * gap)}" cy="${n(-r * 0.65 + j * gap)}" r="${n(dot)}" fill="${o}"/>`
      }
    }
    return out
  },
  cross(r, o, c) {
    const a = r * 0.75
    const b = r * 0.22
    // prettier-ignore
    const pts = [
      [-b, -a], [b, -a], [b, -b], [a, -b], [a, b], [b, b],
      [b, a], [-b, a], [-b, b], [-a, b], [-a, -b], [-b, -b],
    ]
      .map(([x, y]) => `${n(x)},${n(y)}`)
      .join(' ')
    return `<polygon points="${pts}" fill="${c}" stroke="${o}" stroke-width="${STROKE}" stroke-linejoin="round"/>`
  },
  confetti(r, o, c) {
    const w = r * 1.5
    const h = r * 0.32
    return `<rect x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" rx="${n(h / 2)}" fill="${c}" stroke="${o}" stroke-width="${STROKE}"/>`
  },
}

const SHAPE_NAMES = Object.keys(SHAPES)

// Returns an SVG string, 1080 x 1920, filled with scattered Memphis shapes.
// Placement: one shape per grid cell, jittered inside the cell, so shapes rarely overlap.
export function generatePattern({ seed, density, palette }) {
  if (!palette || !Array.isArray(palette.shapes)) palette = PALETTES[DEFAULT_PALETTE]
  const rand = mulberry32(seed)
  const pick = (list) => list[Math.floor(rand() * list.length)]
  const { cell, skip } = isDensityKey(density) ? DENSITIES[density] : DENSITIES.medium
  const cols = Math.max(1, Math.round(CARD_W / cell))
  const rows = Math.max(1, Math.round(CARD_H / cell))
  const cw = CARD_W / cols
  const ch = CARD_H / rows
  const base = Math.min(cw, ch)

  let shapes = ''
  let last = ''
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (rand() < skip) continue
      let shape = pick(SHAPE_NAMES)
      if (shape === last) shape = pick(SHAPE_NAMES)
      last = shape
      const r = base * (0.26 + rand() * 0.12)
      const x = (col + 0.5) * cw + (rand() - 0.5) * (cw - 2 * r) * 0.8
      const y = (row + 0.5) * ch + (rand() - 0.5) * (ch - 2 * r) * 0.8
      const angle = Math.floor(rand() * 360)
      const color = pick(palette.shapes)
      shapes += `<g transform="translate(${n(x)} ${n(y)}) rotate(${angle})">${SHAPES[shape](r, palette.outline, color)}</g>`
    }
  }

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${CARD_W}" height="${CARD_H}" viewBox="0 0 ${CARD_W} ${CARD_H}">` +
    `<rect width="${CARD_W}" height="${CARD_H}" fill="${palette.bg}"/>` +
    shapes +
    `</svg>`
  )
}
