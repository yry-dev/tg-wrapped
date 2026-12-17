<script setup>
import Panel from './Panel.vue'
import { fitStyle, fitText } from '../../lib/fit.js'

defineProps({ card: Object, pal: Object })
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center gap-[70px] text-center">
    <Panel v-if="card.eyebrow" :pal="pal" tone="accent" :tilt="-4" pad="20px 56px">
      <div
        class="font-display leading-none"
        :style="fitStyle(fitText(card.eyebrow, { max: 150, min: 56, chars: 5, width: 760 }))"
      >
        {{ card.eyebrow }}
      </div>
    </Panel>
    <Panel v-if="card.title" :pal="pal" class="w-full" pad="48px 48px">
      <h1
        class="font-display leading-[1.02]"
        :style="fitStyle(fitText(card.title, { max: 150, min: 60, chars: 11, width: 800 }))"
      >
        {{ card.title }}
      </h1>
    </Panel>
    <Panel v-if="card.subtitle" :pal="pal" :tilt="2" class="max-w-[860px]" pad="28px 44px">
      <p
        class="font-bold leading-tight"
        :style="fitStyle(fitText(card.subtitle, { max: 58, min: 30, chars: 36, width: 760, ratio: 0.55 }))"
      >
        {{ card.subtitle }}
      </p>
    </Panel>
  </div>
</template>
