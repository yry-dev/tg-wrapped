<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { generatePattern, CARD_W, CARD_H } from '../lib/pattern.js'
import { paletteFor } from '../lib/palettes.js'
import { fitCard } from '../lib/fit.js'
import CoverCard from './cards/CoverCard.vue'
import BigNumberCard from './cards/BigNumberCard.vue'
import ListCard from './cards/ListCard.vue'
import StatsCard from './cards/StatsCard.vue'
import TextCard from './cards/TextCard.vue'
import PhotoCard from './cards/PhotoCard.vue'

// One card at full size: 1080 x 1920 px. Scale it with a CSS transform for previews.
const props = defineProps({
  card: { type: Object, required: true },
  deck: { type: Object, required: true },
})

const BODIES = {
  cover: CoverCard,
  bigNumber: BigNumberCard,
  list: ListCard,
  stats: StatsCard,
  text: TextCard,
  photo: PhotoCard,
}

const pal = computed(() => paletteFor(props.card, props.deck))
const pattern = computed(() =>
  generatePattern({ seed: props.card.patternSeed, density: props.card.patternDensity, palette: pal.value }),
)

// Measure the text and make it smaller where it does not fit. Run again after an edit
// and after a font loads, because a new font changes the width of the text.
const root = ref(null)
function refit() {
  if (root.value) fitCard(root.value)
}
onMounted(() => {
  refit()
  document.fonts.addEventListener('loadingdone', refit)
  document.fonts.ready.then(refit)
})
onBeforeUnmount(() => document.fonts.removeEventListener('loadingdone', refit))
watch(() => props.card, refit, { deep: true, flush: 'post' })

const tagStyle = computed(() => ({
  background: pal.value.outline,
  color: '#FFFFFF',
  border: `6px solid ${pal.value.outline}`,
}))
</script>

<template>
  <div
    ref="root"
    class="relative overflow-hidden font-body"
    :style="{ width: CARD_W + 'px', height: CARD_H + 'px', background: pal.bg, color: pal.text }"
  >
    <div class="absolute inset-0" v-html="pattern"></div>
    <div
      v-if="deck.title && card.type !== 'cover'"
      class="absolute top-[64px] left-[90px] max-w-[900px] truncate rounded-full px-[32px] py-[10px] text-[30px] font-bold tracking-[0.08em] uppercase"
      :style="tagStyle"
    >
      {{ deck.title }}
    </div>
    <div data-card-body class="absolute inset-x-[90px] top-[170px] bottom-[170px]">
      <component :is="BODIES[card.type]" :card="card" :pal="pal" />
    </div>
    <div
      v-if="deck.footer"
      class="absolute bottom-[64px] left-1/2 max-w-[900px] -translate-x-1/2 truncate rounded-full px-[36px] py-[10px] text-[32px] font-bold"
      :style="tagStyle"
    >
      {{ deck.footer }}
    </div>
  </div>
</template>
