<script setup>
import Panel from './Panel.vue'
import { fitStyle, fitText } from '../../lib/fit.js'

defineProps({ card: Object, pal: Object })
</script>

<template>
  <div class="flex h-full flex-col justify-center gap-[64px]">
    <Panel v-if="card.headline" :pal="pal" tone="accent" :tilt="-2" pad="32px 48px">
      <h2
        class="font-display leading-[1.05]"
        :style="fitStyle(fitText(card.headline, { max: 120, min: 54, chars: 12, width: 800 }))"
      >
        {{ card.headline }}
      </h2>
    </Panel>
    <Panel v-if="card.body" :pal="pal" pad="48px 52px">
      <p
        class="leading-[1.3] font-medium whitespace-pre-line"
        :style="fitStyle(fitText(card.body, { max: 60, min: 30, chars: 200, width: 780, ratio: 0.5 }))"
      >
        {{ card.body }}
      </p>
    </Panel>
  </div>
</template>
