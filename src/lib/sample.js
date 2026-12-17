import { createCard } from './cardTypes.js'
import { DEFAULT_PALETTE } from './palettes.js'

// The deck shown on first load and after Reset. Replace the numbers with your own.
export function sampleDeck() {
  return {
    title: 'Transgender Wrapped 2026',
    footer: '@yourname',
    palette: DEFAULT_PALETTE,
    cards: [
      createCard('cover', {
        patternSeed: 2026,
        eyebrow: '2026',
        title: 'Transgender Wrapped',
        subtitle: 'A year of becoming more myself.',
      }),
      createCard('bigNumber', {
        patternSeed: 4380,
        above: 'This year I spent',
        number: '4,380',
        below: 'hours in a t4t relationship',
      }),
      createCard('bigNumber', {
        patternSeed: 77,
        patternDensity: 'sparse',
        above: 'Surgeries received',
        number: '2',
        below: 'and healing well',
      }),
      createCard('stats', {
        patternSeed: 909,
        headline: 'The paperwork era',
        tiles: [
          { value: '7', label: 'consultations scheduled' },
          { value: '3', label: 'letters of support' },
          { value: '1', label: 'legal name change' },
          { value: '26', label: 'pharmacy pickups' },
        ],
      }),
      createCard('list', {
        patternSeed: 515,
        headline: 'Top euphoria moments',
        items: [
          { label: 'The barista got my name right', value: '' },
          { label: 'New passport, right marker', value: '' },
          { label: 'First beach day in years', value: '' },
          { label: 'A surprise party from the group chat', value: '' },
          { label: 'Smiling at a photo of myself', value: '' },
        ],
      }),
      createCard('text', {
        patternSeed: 1231,
        patternDensity: 'busy',
        headline: "Here's to 2027",
        body: 'Thank you to everyone who used my name, held my hand in waiting rooms and showed up. This year took a lot of work and gave a lot of joy. Next year: more of both.',
      }),
    ],
  }
}
