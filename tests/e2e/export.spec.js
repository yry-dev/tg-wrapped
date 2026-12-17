import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import JSZip from 'jszip'
import {
  changedPixels,
  downloadCard,
  meanDifference,
  pixelAt,
  pngSize,
  previewCard,
  seedDeck,
  showCard,
  thumbnails,
} from './helpers.js'

// Mean color difference between preview and PNG must stay below this.
// A correct export scores about 2 to 6; dense small text scores highest.
// The old Firefox margin fault scored 15 or more on the cover card.
const MAX_DIFFERENCE = 7.5

test.describe('sample deck', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(thumbnails(page).first()).toBeVisible()
  })

  test('each downloaded PNG matches the preview', async ({ page }, testInfo) => {
    const count = await thumbnails(page).count()
    for (let i = 0; i < count; i++) {
      const preview = await showCard(page, i)
      const png = await downloadCard(page, testInfo, `card-${i + 1}.png`)
      expect(pngSize(png)).toEqual({ width: 1080, height: 1920 })
      const diff = await meanDifference(page, preview, png)
      expect(diff, `card ${i + 1}: mean difference ${diff.toFixed(2)}`).toBeLessThan(MAX_DIFFERENCE)
    }
  })

  test('the PNG keeps the shadow under a panel', async ({ page }, testInfo) => {
    // Card 4 is the stats card. Its tiles are not rotated, so the shadow position is exact.
    await showCard(page, 3)
    const tile = await previewCard(page).evaluate((root) => {
      const panel = root.querySelector('.grid > div')
      let x = 0
      let y = 0
      for (let el = panel; el && el !== root; el = el.offsetParent) {
        x += el.offsetLeft
        y += el.offsetTop
      }
      return { x, y, w: panel.offsetWidth, h: panel.offsetHeight }
    })
    const png = await downloadCard(page, testInfo, 'stats.png')
    // The shadow is 18 px down and right of the panel. Test a point 9 px below its bottom edge.
    const [r, g, b] = await pixelAt(page, png, Math.round(tile.x + tile.w / 2), Math.round(tile.y + tile.h + 9))
    expect(Math.max(r, g, b), 'shadow pixel is dark').toBeLessThan(60)
  })

  test('two downloads of one card are the same', async ({ page }, testInfo) => {
    const a = await downloadCard(page, testInfo, 'first.png')
    const b = await downloadCard(page, testInfo, 'second.png')
    // WebKit sometimes draws a few pixels one color level apart. A missing font or a
    // layout change would change thousands of pixels by much more.
    expect(await changedPixels(page, a, b, 8)).toBe(0)
  })

  test('Download all gives one 1080 x 1920 PNG per card', async ({ page }, testInfo) => {
    const count = await thumbnails(page).count()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Download all/ }).click(),
    ])
    expect(download.suggestedFilename()).toBe('transgender-wrapped-2026.zip')
    const file = testInfo.outputPath('deck.zip')
    await download.saveAs(file)
    const zip = await JSZip.loadAsync(fs.readFileSync(file))
    const names = Object.keys(zip.files).sort()
    expect(names).toHaveLength(count)
    expect(names[0]).toBe('01-cover.png')
    for (const name of names) {
      const bytes = await zip.file(name).async('nodebuffer')
      expect(pngSize(bytes), name).toEqual({ width: 1080, height: 1920 })
    }
  })
})

const W8 = 'WWWWWWWW'
const HEADLINE = 'MMMM mmmm MMMM mmmm MMMM mmmmm'
const wideDeck = {
  title: 'W'.repeat(40),
  footer: '@' + 'W'.repeat(35),
  palette: 'trans',
  cards: [
    { type: 'cover', patternSeed: 1, eyebrow: W8, title: HEADLINE, subtitle: 'Supercalifragilisticexpialidocious' },
    { type: 'bigNumber', patternSeed: 2, above: HEADLINE, number: '1,000,000', below: HEADLINE },
    { type: 'bigNumber', patternSeed: 3, above: 'This year I spent', number: W8, below: 'W'.repeat(14) },
    {
      type: 'stats',
      patternSeed: 4,
      headline: HEADLINE,
      tiles: [
        { value: '1,000,000', label: 'MMMM mmmm MMMM mmmm' },
        { value: W8, label: 'W'.repeat(20) },
        { value: 'MMMM', label: 'legal name change' },
        { value: '100%', label: 'x' },
        { value: '26', label: 'pharmacy pickups' },
        { value: '7', label: 'MMMM mmmm MMMM mmmm MMMM mmmm' },
      ],
    },
    {
      type: 'list',
      patternSeed: 5,
      headline: HEADLINE,
      items: Array.from({ length: 8 }, (_, i) => ({
        label: i % 2 ? 'W'.repeat(26) : 'MMMM mmmm MMMM mmmm MMMM mmmm MMMM',
        value: i % 3 ? '1,000,000' : '',
      })),
    },
    { type: 'text', patternSeed: 6, headline: HEADLINE, body: 'MMMM mmmm WWWW wwww '.repeat(30).trim() },
  ],
}

test.describe('wide text', () => {
  test.beforeEach(async ({ page, context }) => {
    await seedDeck(context, wideDeck)
    await page.goto('/')
    await expect(thumbnails(page)).toHaveCount(wideDeck.cards.length)
  })

  test('text stays inside its panel and the card body', async ({ page }) => {
    for (let i = 0; i < wideDeck.cards.length; i++) {
      await showCard(page, i)
      const problems = await previewCard(page).evaluate((root) => {
        const out = []
        for (const el of root.querySelectorAll('[style*="--fit-base"]')) {
          if (el.scrollWidth > el.clientWidth + 1) {
            out.push(`"${el.textContent.trim().slice(0, 20)}" is ${el.scrollWidth}px wide in ${el.clientWidth}px`)
          }
        }
        const body = root.querySelector('[data-card-body]')
        if (body.scrollHeight > body.clientHeight + 1) {
          out.push(`the card body is ${body.scrollHeight}px tall in ${body.clientHeight}px`)
        }
        return out
      })
      expect(problems, `card ${i + 1}`).toEqual([])
    }
  })

  test('the PNG of a shrunk card matches the preview', async ({ page }, testInfo) => {
    for (const i of [2, 3, 4]) {
      const preview = await showCard(page, i)
      const png = await downloadCard(page, testInfo, `wide-${i + 1}.png`)
      const diff = await meanDifference(page, preview, png)
      expect(diff, `card ${i + 1}: mean difference ${diff.toFixed(2)}`).toBeLessThan(MAX_DIFFERENCE)
    }
  })

  test('typing a wide number in the editor shrinks it to fit', async ({ page }) => {
    await showCard(page, 1)
    await page.getByLabel('Number', { exact: true }).fill('WWWWWWWWWW')
    const number = previewCard(page).getByText('WWWWWWWWWW', { exact: true })
    await expect.poll(() => number.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true)
  })
})
