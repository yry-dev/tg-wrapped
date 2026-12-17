# Wrapped card maker

A single-page app that makes year-in-review story cards. You write the headings and the content. Each card is 1080 × 1920 px (9:16) and has a Memphis-style pattern background. You download the cards as PNG files.

The first deck made with it was a "Transgender Wrapped 2026":

<p>
  <img src="docs/screenshots/01-cover.png" width="200" alt="Cover card: 2026, Transgender Wrapped, a year of becoming more myself." />
  <img src="docs/screenshots/02-big-number.png" width="200" alt="Big number card: 5160 hours in a t4t relationship." />
  <img src="docs/screenshots/03-big-number.png" width="200" alt="Big number card: surgeries received, 2, and healing well." />
</p>
<p>
  <img src="docs/screenshots/04-stats.png" width="200" alt="Stats card: the paperwork era, with four numbered tiles." />
  <img src="docs/screenshots/05-list.png" width="200" alt="Ranked list card: top euphoria moments." />
  <img src="docs/screenshots/06-text.png" width="200" alt="Text card: here's to 2027, with a thank-you paragraph." />
</p>

The app has no backend. It keeps the deck in your browser's `localStorage`. Use Export JSON and Import JSON to move a deck to another browser.

## What you can do

- **Write your own cards.** Every heading, number and line of text is yours. Add, duplicate, delete and reorder cards.
- **Choose a card type.** There are six: cover, big number, ranked list, stats grid, text and photo.
- **Change the background.** Each card has its own pattern. Shuffle it for a new one, and set it to sparse, medium or busy.
- **Choose a palette.** There are six: Trans pride, Memphis primary, Sherbet pastel, After dark, Lesbian pride and Rainbow pride. Set one for the deck, or a different one for a single card.
- **Download the cards.** Download one card as a PNG, or all cards as a ZIP file. The PNG matches the preview.

The app sizes the text to fit, so a long heading or a big number stays inside its panel.

## Run it

You need Node 22 and pnpm 11.

```sh
pnpm install   # install the dependencies
pnpm dev       # start the dev server at http://localhost:5173
pnpm build     # build the static site into dist/
pnpm preview   # serve dist/ to check the build
```

## Embed build

The embed build puts the app on a page of another site, for example madelyn.sh.

```sh
pnpm build:embed   # build dist-embed/tgwrapped.iife.js and dist-embed/tgwrapped.css
```

- The bundle does not include Vue. It reads Vue from `window.Vue`, so the host page must load Vue before the bundle.
- The bundle mounts the app into `<div id="tgwrapped">`. To use another element, set `data-tgwrapped-mount="<selector>"` on the script tag.
- Every CSS rule is scoped under `.tgwrapped`, the class of the app root. The build includes Tailwind's preflight, but `build/scope-selectors.js` moves its `html` and `body` rules to `.tgwrapped`. So the stylesheet does not change the host page.
- The stylesheet holds the fonts as woff2 data URIs, so the host page needs no font files.

`vite.embed.config.js` holds the embed settings. `src/embed.js` and `src/embed.css` are its entry files. The standalone app and the embed build share `src/app.css`.

## Format and test

```sh
pnpm format        # format every file with Prettier
pnpm format:check  # fail if a file is not formatted
pnpm test          # run the unit tests (Vitest, tests/unit/)
pnpm test:e2e      # run the browser tests (Playwright, tests/e2e/)
```

Before the first browser test run, install the browsers with `pnpm exec playwright install chromium firefox webkit`.

The browser tests build the app and serve it on port 4183. They run in Firefox, WebKit and Chromium. They check that:

- each downloaded PNG matches the preview;
- the PNG keeps the shadow under each panel;
- two downloads of one card are the same;
- Download all gives one 1080 × 1920 PNG for each card;
- very wide text stays inside its panel, in the preview and in the PNG.

The unit tests cover the font-size guesses in `fit.js`, the deck checks in `validateDeck`, file names and the pattern seed. `fitCard` needs a real layout, so only the browser tests cover it.

## How it works

- `src/lib/pattern.js` makes the background. A seeded random generator (mulberry32) places one shape in each cell of a grid. The same seed always gives the same pattern, so the preview and the PNG match.
- `src/lib/palettes.js` holds the palettes.
- `src/lib/cardTypes.js` lists the card types, their fields and their default content.
- `src/lib/deck.js` is the deck store. It saves to `localStorage` on every change and checks the shape of imported decks.
- `src/lib/fit.js` sets font sizes. `fitText` and `fitLine` guess a size from the text length. Then `fitCard` measures the rendered card and makes text smaller until each line fits its panel and all panels fit the card. The preview and the PNG both use `fitCard`, so they get the same sizes.
- `src/lib/export.js` draws a card at full size off screen and turns it into a PNG with `modern-screenshot`. Download all puts every PNG in a ZIP file.
- `src/components/cards/` has one component for each card type.
- `src/components/editor/` has the editor forms.

## Add a palette

Add an entry to `PALETTES` in `src/lib/palettes.js`:

```js
ocean: {
  name: 'Ocean',
  bg: '#DFF6FF',                                  // card background
  shapes: ['#0077B6', '#00B4D8', '#FFD166', '#EF476F'], // pattern shape fills
  panel: '#FFFFFF',                               // content panels
  text: '#111111',                                // text on panels
  accent: '#FFD166',                              // highlight panels
  accentText: '#111111',                          // text on highlight panels
  outline: '#111111',                             // borders and shape outlines
  shadow: '#111111',                              // hard shadow under panels
},
```

The palette menus show the new entry at once.

## Add a card type

1. Add an entry to `CARD_TYPES` in `src/lib/cardTypes.js`. Give it a `label`, a `fields` list for the text inputs, and a `defaults()` function. The editor builds the form from `fields`.
2. Make a component in `src/components/cards/`. It gets two props: `card` and `pal` (the palette). Put text on a `Panel` so it stays readable over the pattern. For each font size, use `fitStyle(fitText(...))` or `fitStyle(fitLine(...))` from `src/lib/fit.js` in the `:style` binding. `fitCard` makes only that text smaller.
3. Add the component to `BODIES` in `src/components/CardRender.vue`.

If the new type has a list field (like `items` or `tiles`), add the editor controls in `src/components/editor/CardEditor.vue` and the checks in `validateDeck` in `src/lib/deck.js`.

## License

MIT. See [LICENSE](LICENSE).
