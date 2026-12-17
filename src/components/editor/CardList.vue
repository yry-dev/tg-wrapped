<script setup>
import { ref, useId } from 'vue'
import { CARD_TYPES } from '../../lib/cardTypes.js'
import { addCard, deck, deleteCard, duplicateCard, moveCard, selectCard, ui } from '../../lib/deck.js'

const newType = ref('bigNumber')
const typeId = useId()

// A short line that names the card in the list.
function summary(card) {
  const text = card.title || card.headline || card.below || card.number || card.above || ''
  return text.trim() || '(empty)'
}

function onDelete(card, index) {
  if (window.confirm(`Delete card ${index + 1}?`)) deleteCard(card.id)
}
</script>

<template>
  <section class="box" aria-labelledby="cards-heading">
    <h2 id="cards-heading" class="box-title">Cards</h2>
    <ol class="flex flex-col gap-2">
      <li
        v-for="(card, i) in deck.cards"
        :key="card.id"
        class="flex items-center gap-2 rounded-xl border-[3px] border-ink p-1.5"
        :class="card.id === ui.selectedId ? 'bg-sun' : 'bg-cream'"
      >
        <button
          type="button"
          class="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 py-1 text-left focus-visible:outline-4 focus-visible:outline-hot"
          :aria-current="card.id === ui.selectedId ? 'true' : undefined"
          @click="selectCard(card.id)"
        >
          <span
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-white font-display text-sm"
            >{{ i + 1 }}</span
          >
          <span class="min-w-0">
            <span class="block text-xs font-bold uppercase">{{ CARD_TYPES[card.type].label }}</span>
            <span class="block truncate text-sm">{{ summary(card) }}</span>
          </span>
        </button>
        <div class="flex shrink-0 gap-1">
          <button
            type="button"
            class="btn btn-icon"
            :disabled="i === 0"
            :aria-label="`Move card ${i + 1} up`"
            title="Move up"
            @click="moveCard(card.id, -1)"
          >
            ↑
          </button>
          <button
            type="button"
            class="btn btn-icon"
            :disabled="i === deck.cards.length - 1"
            :aria-label="`Move card ${i + 1} down`"
            title="Move down"
            @click="moveCard(card.id, 1)"
          >
            ↓
          </button>
          <button
            type="button"
            class="btn btn-icon"
            :aria-label="`Duplicate card ${i + 1}`"
            title="Duplicate"
            @click="duplicateCard(card.id)"
          >
            ⧉
          </button>
          <button
            type="button"
            class="btn btn-icon btn-pink"
            :disabled="deck.cards.length <= 1"
            :aria-label="`Delete card ${i + 1}`"
            title="Delete"
            @click="onDelete(card, i)"
          >
            ✕
          </button>
        </div>
      </li>
    </ol>
    <div class="mt-4 flex flex-wrap items-end gap-2">
      <div class="min-w-40 flex-1">
        <label :for="typeId" class="label">New card type</label>
        <select :id="typeId" v-model="newType" class="field">
          <option v-for="(t, key) in CARD_TYPES" :key="key" :value="key">{{ t.label }}</option>
        </select>
      </div>
      <button type="button" class="btn btn-sky h-[46px]" @click="addCard(newType)">+ Add card</button>
    </div>
  </section>
</template>
