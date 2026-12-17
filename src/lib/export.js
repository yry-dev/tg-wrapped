import { nextTick, reactive } from 'vue'
import { createContext, destroyContext, domToPng } from 'modern-screenshot'
import JSZip from 'jszip'
import { CARD_H, CARD_W } from './pattern.js'
import { typeSlug } from './cardTypes.js'
import { fitCard } from './fit.js'

// ExportStage renders exporter.card at full size, off screen.
// The capture functions below set the card, wait for it to render, then take the PNG.
export const exporter = reactive({ card: null, busy: false, message: '' })

let stageEl = null
export function registerStage(el) {
  stageEl = el
}

const FONTS = ['400 100px "Bowlby One"', '500 40px "Space Grotesk"', '700 40px "Space Grotesk"']

async function captureCard(card) {
  exporter.card = card
  await nextTick()
  const node = stageEl?.firstElementChild
  if (!node) throw new Error('The export area is not ready.')
  // Give the card text, so the browser loads every font subset the card uses, not only Latin.
  const text = node.textContent || 'A'
  await Promise.all(FONTS.map((f) => document.fonts.load(f, text)))
  await document.fonts.ready
  // Fit the text again now that every font is ready, so the PNG gets the sizes the preview shows.
  fitCard(node)
  await Promise.all([...node.querySelectorAll('img')].map((img) => img.decode().catch(() => {})))
  const context = await createContext(node, { width: CARD_W, height: CARD_H, scale: 1 })
  context.sandbox = await standardsSandbox()
  try {
    return await domToPng(context)
  } finally {
    // This also removes the sandbox frame.
    destroyContext(context)
  }
}

// modern-screenshot copies to the clone only the styles that differ from the browser defaults.
// It reads the defaults from a hidden frame. Its own frame starts as an about:blank page in
// quirks mode, and it reads that page before the real page loads. In quirks mode, Firefox
// gives the only child of body (for example an h1, h2, p or ol) a zero top and bottom margin.
// So the library thinks zero is the default, drops the zero margins that Tailwind sets, and
// the PNG shows the browser's default margins. This frame is in standards mode before the
// library uses it.
function standardsSandbox() {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe')
    frame.width = '0'
    frame.height = '0'
    frame.style.visibility = 'hidden'
    frame.style.position = 'fixed'
    frame.addEventListener('load', () => resolve(frame), { once: true })
    frame.srcdoc = '<!DOCTYPE html><meta charset="UTF-8"><title></title><body>'
    document.body.appendChild(frame)
  })
}

export function cardFileName(card, index) {
  return `${String(index + 1).padStart(2, '0')}-${typeSlug(card.type)}.png`
}

export function slugify(text) {
  const slug = (text || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'wrapped'
}

export function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl)
  return res.blob()
}

async function run(task) {
  if (exporter.busy) return
  exporter.busy = true
  exporter.message = ''
  try {
    await task()
  } catch (err) {
    exporter.message = `Export failed: ${err?.message || err}`
  } finally {
    exporter.card = null
    exporter.busy = false
  }
}

export function downloadCard(deck, card) {
  return run(async () => {
    const index = deck.cards.indexOf(card)
    exporter.message = 'Drawing the card…'
    const png = await captureCard(card)
    downloadBlob(await dataUrlToBlob(png), cardFileName(card, index))
    exporter.message = 'Card downloaded.'
  })
}

export function downloadAll(deck) {
  return run(async () => {
    const zip = new JSZip()
    const cards = [...deck.cards]
    for (const [index, card] of cards.entries()) {
      exporter.message = `Drawing card ${index + 1} of ${cards.length}…`
      const png = await captureCard(card)
      zip.file(cardFileName(card, index), png.split(',')[1], { base64: true })
    }
    exporter.message = 'Making the ZIP file…'
    const blob = await zip.generateAsync({ type: 'blob' })
    downloadBlob(blob, `${slugify(deck.title)}.zip`)
    exporter.message = `${cards.length} cards downloaded.`
  })
}

export function downloadDeckJson(deck) {
  const blob = new Blob([JSON.stringify(deck, null, 2)], { type: 'application/json' })
  downloadBlob(blob, `${slugify(deck.title)}.json`)
}
