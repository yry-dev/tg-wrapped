<script setup>
import { computed } from 'vue'
import DeckSettings from './components/editor/DeckSettings.vue'
import CardList from './components/editor/CardList.vue'
import CardEditor from './components/editor/CardEditor.vue'
import PreviewPane from './components/PreviewPane.vue'
import ExportStage from './components/ExportStage.vue'
import { deck, selectedCard, ui } from './lib/deck.js'
import { exporter } from './lib/export.js'

const card = computed(() => selectedCard())
</script>

<template>
  <div class="tgwrapped">
    <!-- style.css and embed.css style this root. The embed build scopes utilities to descendants of .tgwrapped. -->
    <header class="border-b-[3px] border-ink bg-white">
      <div class="mx-auto flex max-w-[1500px] flex-wrap items-center gap-3 px-4 py-3">
        <span class="flex gap-1" aria-hidden="true">
          <span class="h-5 w-5 rounded-full border-[3px] border-ink bg-sky" />
          <span class="h-5 w-5 rotate-12 border-[3px] border-ink bg-blush" />
          <span class="h-0 w-0 border-x-[11px] border-b-[20px] border-x-transparent border-b-ink" />
        </span>
        <h1 class="font-display text-2xl leading-none">Wrapped card maker</h1>
        <p class="text-sm font-medium">Write your own year-in-review cards. Download them as story-size PNGs.</p>
      </div>
    </header>

    <div class="mx-auto max-w-[1500px] px-4 pt-4" aria-live="polite">
      <div
        v-if="ui.saveError"
        class="mb-3 rounded-xl border-[3px] border-ink bg-hot p-3 font-bold text-white"
        role="alert"
      >
        {{ ui.saveError }}
      </div>
      <div v-if="ui.notice" class="mb-3 flex items-start gap-3 rounded-xl border-[3px] border-ink bg-sun p-3 font-bold">
        <span class="flex-1">{{ ui.notice }}</span>
        <button type="button" class="btn btn-icon h-7 w-7" aria-label="Close message" @click="ui.notice = ''">✕</button>
      </div>
    </div>

    <main class="mx-auto grid max-w-[1500px] grid-cols-1 gap-6 px-4 pb-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <!-- The fieldset disables every editor control while an export runs, so the export sees a fixed deck. -->
      <fieldset
        class="m-0 flex min-w-0 flex-col gap-5 border-0 p-0"
        :disabled="exporter.busy"
        :aria-busy="exporter.busy"
      >
        <DeckSettings />
        <CardList />
        <CardEditor v-if="card" :key="card.id" :card="card" />
      </fieldset>
      <div class="min-w-0 lg:sticky lg:top-4 lg:h-[calc(100vh-5.5rem)] lg:self-start">
        <PreviewPane v-if="card" :card="card" />
      </div>
    </main>

    <ExportStage :deck="deck" />
  </div>
</template>
