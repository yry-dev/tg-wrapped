import fs from 'node:fs'

// The full-size card inside the preview. Its layout box is 1080 x 1920; a CSS transform scales it.
export function previewCard(page) {
  return page.locator('[role=img] [data-card-body]').locator('..')
}

export function thumbnails(page) {
  return page.getByRole('list', { name: 'All cards' }).getByRole('button')
}

// Replaces the saved deck before the app loads. Runs only on the first load of the page.
export async function seedDeck(context, deck) {
  await context.addInitScript((text) => {
    if (sessionStorage.getItem('seeded')) return
    localStorage.setItem('wrapped-card-maker.deck.v1', text)
    sessionStorage.setItem('seeded', '1')
  }, JSON.stringify(deck))
}

// Opens card `index`, waits for it to draw, and returns a screenshot of the preview card.
export async function showCard(page, index) {
  await thumbnails(page).nth(index).click()
  await page.waitForTimeout(300)
  // Clip to the exact card box. An element screenshot rounds the box outward and takes in
  // part of the dark border around the preview.
  const box = await previewCard(page).boundingBox()
  return page.screenshot({ clip: box })
}

// Clicks "Download card" and returns the PNG bytes.
export async function downloadCard(page, testInfo, name) {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download card' }).click(),
  ])
  const file = testInfo.outputPath(name)
  await download.saveAs(file)
  return fs.readFileSync(file)
}

// Compares two PNGs and returns the mean color difference (0 to 255).
// Both images are reduced to 270 x 480 px by averaging blocks of pixels. This hides the
// antialiasing and the sub-pixel crop of the scaled preview, but a text shift of 10 px or more
// on the full-size card still shows. It also tries whole-pixel shifts of up to 1 px, so a crop
// offset in the preview screenshot does not count.
export async function meanDifference(page, a, b) {
  return page.evaluate(
    async ({ a, b }) => {
      const W = 540
      const H = 960
      const reduce = async (s) => {
        const img = new Image()
        img.src = 'data:image/png;base64,' + s
        await img.decode()
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        const src = ctx.getImageData(0, 0, img.width, img.height).data
        const sum = new Float64Array(W * H * 3)
        const count = new Float64Array(W * H)
        for (let y = 0; y < img.height; y++) {
          const by = Math.floor((y * H) / img.height)
          for (let x = 0; x < img.width; x++) {
            const k = (y * img.width + x) * 4
            const bin = by * W + Math.floor((x * W) / img.width)
            sum[bin * 3] += src[k]
            sum[bin * 3 + 1] += src[k + 1]
            sum[bin * 3 + 2] += src[k + 2]
            count[bin]++
          }
        }
        for (let bin = 0; bin < W * H; bin++) for (let c = 0; c < 3; c++) sum[bin * 3 + c] /= count[bin]
        return sum
      }
      const [pa, pb] = await Promise.all([reduce(a), reduce(b)])
      let best = Infinity
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          let total = 0
          for (let y = 0; y < H; y++) {
            const ya = Math.min(H - 1, Math.max(0, y + dy))
            for (let x = 0; x < W; x++) {
              const xa = Math.min(W - 1, Math.max(0, x + dx))
              const ka = (ya * W + xa) * 3
              const kb = (y * W + x) * 3
              total += Math.abs(pa[ka] - pb[kb]) + Math.abs(pa[ka + 1] - pb[kb + 1]) + Math.abs(pa[ka + 2] - pb[kb + 2])
            }
          }
          best = Math.min(best, total / 3 / (W * H))
        }
      }
      return best
    },
    { a: a.toString('base64'), b: b.toString('base64') },
  )
}

// Counts the pixels whose color differs by more than `tolerance` between two PNGs of the same size.
export async function changedPixels(page, a, b, tolerance) {
  return page.evaluate(
    async ({ a, b, tolerance }) => {
      const read = async (s) => {
        const img = new Image()
        img.src = 'data:image/png;base64,' + s
        await img.decode()
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0)
        return ctx.getImageData(0, 0, img.width, img.height).data
      }
      const [pa, pb] = await Promise.all([read(a), read(b)])
      let count = 0
      for (let k = 0; k < pa.length; k += 4) {
        const d = Math.max(Math.abs(pa[k] - pb[k]), Math.abs(pa[k + 1] - pb[k + 1]), Math.abs(pa[k + 2] - pb[k + 2]))
        if (d > tolerance) count++
      }
      return count
    },
    { a: a.toString('base64'), b: b.toString('base64'), tolerance },
  )
}

// Returns the RGB color of one pixel of a PNG.
export async function pixelAt(page, png, x, y) {
  return page.evaluate(
    async ({ s, x, y }) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + s
      await img.decode()
      const canvas = document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      return [...ctx.getImageData(x, y, 1, 1).data.slice(0, 3)]
    },
    { s: png.toString('base64'), x, y },
  )
}

// Width and height from the IHDR chunk of a PNG.
export function pngSize(bytes) {
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
}
