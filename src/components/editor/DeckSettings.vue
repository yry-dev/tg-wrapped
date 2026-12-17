<script setup>
import { ref, useId } from 'vue'
import TextField from './TextField.vue'
import { PALETTES, paletteByKey } from '../../lib/palettes.js'
import { deck, replaceDeck, resetDeck, ui, validateDeck } from '../../lib/deck.js'
import { downloadDeckJson } from '../../lib/export.js'

const paletteId = useId()
const fileInput = ref(null)

function onReset() {
  if (window.confirm('Replace your deck with the sample deck? You lose every change you made.')) {
    resetDeck()
    ui.notice = 'The sample deck is back.'
  }
}

async function onImport(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  let data
  try {
    data = JSON.parse(await file.text())
  } catch {
    ui.notice = 'Import failed: the file is not valid JSON.'
    return
  }
  let result
  try {
    result = validateDeck(data)
  } catch (err) {
    result = { error: `The app could not read the deck (${err?.message || err}).` }
  }
  if (result.error) {
    ui.notice = `Import failed: ${result.error}`
    return
  }
  replaceDeck(result.deck)
  ui.notice = [
    `Imported "${result.deck.title || 'Untitled'}" with ${result.deck.cards.length} cards.`,
    ...result.warnings,
  ].join(' ')
}
</script>

<template>
  <section class="box bg-sky" aria-labelledby="deck-heading">
    <h2 id="deck-heading" class="box-title">Deck</h2>
    <div class="grid gap-3 sm:grid-cols-2">
      <TextField v-model="deck.title" label="Deck title" class="sm:col-span-2" />
      <TextField v-model="deck.footer" label="Footer (name or handle)" placeholder="Leave empty to hide" />
      <div>
        <label :for="paletteId" class="label">Palette</label>
        <select :id="paletteId" v-model="deck.palette" class="field">
          <option v-for="(p, key) in PALETTES" :key="key" :value="key">{{ p.name }}</option>
        </select>
      </div>
    </div>
    <div class="mt-2 flex gap-1" aria-hidden="true">
      <span
        v-for="color in [paletteByKey(deck.palette).bg, ...paletteByKey(deck.palette).shapes]"
        :key="color"
        class="h-5 w-5 rounded-full border-2 border-ink"
        :style="{ background: color }"
      />
    </div>
    <div class="mt-4 flex flex-wrap gap-2">
      <button type="button" class="btn" @click="downloadDeckJson(deck)">Export JSON</button>
      <button type="button" class="btn" @click="fileInput.click()">Import JSON</button>
      <input
        ref="fileInput"
        type="file"
        accept="application/json,.json"
        class="hidden"
        aria-label="Deck JSON file"
        @change="onImport"
      />
      <button type="button" class="btn btn-pink" @click="onReset">Reset</button>
    </div>
  </section>
</template>
