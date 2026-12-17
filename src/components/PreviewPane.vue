<script setup>
import { computed } from 'vue'
import ScaledCard from './ScaledCard.vue'
import { CARD_TYPES } from '../lib/cardTypes.js'
import { deck, selectCard, ui } from '../lib/deck.js'
import { downloadAll, downloadCard, exporter } from '../lib/export.js'

const props = defineProps({ card: { type: Object, required: true } })

const index = computed(() => deck.cards.indexOf(props.card))

function step(delta) {
  const next = deck.cards[index.value + delta]
  if (next) selectCard(next.id)
}
</script>

<template>
  <section class="flex h-full flex-col gap-3" aria-labelledby="preview-heading">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 id="preview-heading" class="font-display text-xl">Preview</h2>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-sun" :disabled="exporter.busy" @click="downloadCard(deck, card)">
          Download card
        </button>
        <button type="button" class="btn btn-pink" :disabled="exporter.busy" @click="downloadAll(deck)">
          Download all (ZIP)
        </button>
      </div>
    </div>
    <p v-if="exporter.message" class="text-sm font-bold" role="status">{{ exporter.message }}</p>

    <div class="flex min-h-[420px] flex-1 items-center gap-3">
      <button
        type="button"
        class="btn btn-icon shrink-0"
        :disabled="index <= 0"
        aria-label="Previous card"
        @click="step(-1)"
      >
        ←
      </button>
      <div
        class="h-[75vh] min-h-[420px] min-w-0 flex-1 lg:h-full"
        :aria-label="`Card ${index + 1} of ${deck.cards.length}`"
        role="img"
      >
        <ScaledCard :card="card" :deck="deck" />
      </div>
      <button
        type="button"
        class="btn btn-icon shrink-0"
        :disabled="index >= deck.cards.length - 1"
        aria-label="Next card"
        @click="step(1)"
      >
        →
      </button>
    </div>
    <p class="text-center text-sm font-bold">Card {{ index + 1 }} of {{ deck.cards.length }}</p>

    <ol class="flex gap-3 overflow-x-auto px-1 pt-1 pb-3" aria-label="All cards">
      <li v-for="(c, i) in deck.cards" :key="c.id" class="shrink-0">
        <button
          type="button"
          class="block rounded-lg p-1 focus-visible:outline-4 focus-visible:outline-hot"
          :class="c.id === ui.selectedId ? 'bg-ink' : ''"
          :aria-label="`Show card ${i + 1}: ${CARD_TYPES[c.type].label}`"
          :aria-current="c.id === ui.selectedId ? 'true' : undefined"
          @click="selectCard(c.id)"
        >
          <ScaledCard :card="c" :deck="deck" :width="64" class="pointer-events-none" aria-hidden="true" />
        </button>
      </li>
    </ol>
  </section>
</template>
