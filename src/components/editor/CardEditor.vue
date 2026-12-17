<script setup>
import { computed, ref, useId } from 'vue'
import TextField from './TextField.vue'
import { CARD_TYPES } from '../../lib/cardTypes.js'
import { PALETTES, paletteByKey } from '../../lib/palettes.js'
import { DENSITIES, randomSeed } from '../../lib/pattern.js'
import { deck, ui } from '../../lib/deck.js'
import { imageFileToDataUrl } from '../../lib/image.js'

const props = defineProps({ card: { type: Object, required: true } })

const spec = computed(() => CARD_TYPES[props.card.type])
const index = computed(() => deck.cards.indexOf(props.card))
const densityId = useId()
const paletteId = useId()
const photoId = useId()
const photoBusy = ref(false)

function moveEntry(list, i, step) {
  const j = i + step
  if (j < 0 || j >= list.length) return
  const [entry] = list.splice(i, 1)
  list.splice(j, 0, entry)
}

async function onPhoto(event) {
  const file = event.target.files?.[0]
  event.target.value = ''
  if (!file) return
  photoBusy.value = true
  try {
    props.card.image = await imageFileToDataUrl(file)
  } catch (err) {
    ui.notice = `Photo upload failed: ${err.message}`
  } finally {
    photoBusy.value = false
  }
}
</script>

<template>
  <section class="box bg-blush" aria-labelledby="card-heading">
    <h2 id="card-heading" class="box-title">Card {{ index + 1 }}: {{ spec.label }}</h2>

    <div class="flex flex-col gap-3">
      <TextField
        v-for="field in spec.fields"
        :key="field.key"
        v-model="card[field.key]"
        :label="field.label"
        :multiline="field.multiline"
      />

      <fieldset v-if="spec.items" class="rounded-xl border-[3px] border-ink bg-white p-3">
        <legend class="px-1 text-sm font-bold">Ranked items ({{ card.items.length }} of {{ spec.items.max }})</legend>
        <ol class="flex flex-col gap-3">
          <li v-for="(item, i) in card.items" :key="i" class="flex items-end gap-2">
            <span class="mb-2 w-6 shrink-0 text-center font-display">{{ i + 1 }}</span>
            <TextField v-model="item.label" :label="`Item ${i + 1}`" class="flex-1" />
            <TextField v-model="item.value" :label="`Value ${i + 1}`" placeholder="Optional" class="w-24" />
            <div class="mb-0.5 flex shrink-0 gap-1">
              <button
                type="button"
                class="btn btn-icon"
                :disabled="i === 0"
                :aria-label="`Move item ${i + 1} up`"
                @click="moveEntry(card.items, i, -1)"
              >
                ↑
              </button>
              <button
                type="button"
                class="btn btn-icon"
                :disabled="i === card.items.length - 1"
                :aria-label="`Move item ${i + 1} down`"
                @click="moveEntry(card.items, i, 1)"
              >
                ↓
              </button>
              <button
                type="button"
                class="btn btn-icon btn-pink"
                :disabled="card.items.length <= spec.items.min"
                :aria-label="`Remove item ${i + 1}`"
                @click="card.items.splice(i, 1)"
              >
                ✕
              </button>
            </div>
          </li>
        </ol>
        <button
          type="button"
          class="btn btn-sky mt-3"
          :disabled="card.items.length >= spec.items.max"
          @click="card.items.push({ label: 'New item', value: '' })"
        >
          + Add item
        </button>
      </fieldset>

      <fieldset v-if="spec.tiles" class="rounded-xl border-[3px] border-ink bg-white p-3">
        <legend class="px-1 text-sm font-bold">Stat tiles ({{ card.tiles.length }} of {{ spec.tiles.max }})</legend>
        <ol class="flex flex-col gap-3">
          <li v-for="(tile, i) in card.tiles" :key="i" class="flex items-end gap-2">
            <TextField v-model="tile.value" :label="`Value ${i + 1}`" class="w-24" />
            <TextField v-model="tile.label" :label="`Label ${i + 1}`" class="flex-1" />
            <div class="mb-0.5 flex shrink-0 gap-1">
              <button
                type="button"
                class="btn btn-icon"
                :disabled="i === 0"
                :aria-label="`Move tile ${i + 1} up`"
                @click="moveEntry(card.tiles, i, -1)"
              >
                ↑
              </button>
              <button
                type="button"
                class="btn btn-icon"
                :disabled="i === card.tiles.length - 1"
                :aria-label="`Move tile ${i + 1} down`"
                @click="moveEntry(card.tiles, i, 1)"
              >
                ↓
              </button>
              <button
                type="button"
                class="btn btn-icon btn-pink"
                :disabled="card.tiles.length <= spec.tiles.min"
                :aria-label="`Remove tile ${i + 1}`"
                @click="card.tiles.splice(i, 1)"
              >
                ✕
              </button>
            </div>
          </li>
        </ol>
        <button
          type="button"
          class="btn btn-sky mt-3"
          :disabled="card.tiles.length >= spec.tiles.max"
          @click="card.tiles.push({ value: '0', label: 'new stat' })"
        >
          + Add tile
        </button>
      </fieldset>

      <div v-if="spec.photo" class="rounded-xl border-[3px] border-ink bg-white p-3">
        <label :for="photoId" class="label">Photo</label>
        <input
          :id="photoId"
          type="file"
          accept="image/*"
          class="field text-sm"
          :disabled="photoBusy"
          @change="onPhoto"
        />
        <p class="mt-1 text-xs">The app shrinks the photo to 1080 px wide and keeps it in this browser.</p>
        <div v-if="card.image" class="mt-2 flex items-center gap-3">
          <img :src="card.image" alt="Current photo" class="h-20 w-20 rounded-lg border-2 border-ink object-cover" />
          <button type="button" class="btn btn-pink" @click="card.image = ''">Remove photo</button>
        </div>
      </div>

      <fieldset class="rounded-xl border-[3px] border-ink bg-white p-3">
        <legend class="px-1 text-sm font-bold">Look</legend>
        <div class="grid gap-3 sm:grid-cols-2">
          <div>
            <label :for="densityId" class="label">Pattern density</label>
            <select :id="densityId" v-model="card.patternDensity" class="field">
              <option v-for="(d, key) in DENSITIES" :key="key" :value="key">{{ d.label }}</option>
            </select>
          </div>
          <div>
            <label :for="paletteId" class="label">Card palette</label>
            <select :id="paletteId" v-model="card.paletteOverride" class="field">
              <option :value="null">Same as deck ({{ paletteByKey(deck.palette).name }})</option>
              <option v-for="(p, key) in PALETTES" :key="key" :value="key">{{ p.name }}</option>
            </select>
          </div>
        </div>
        <button type="button" class="btn btn-sun mt-3" @click="card.patternSeed = randomSeed()">Shuffle pattern</button>
      </fieldset>
    </div>
  </section>
</template>
