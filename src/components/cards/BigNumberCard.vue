<script setup>
import Panel from './Panel.vue'
import { fitLine, fitStyle, fitText } from '../../lib/fit.js'

defineProps({ card: Object, pal: Object })
</script>

<template>
  <div class="flex h-full flex-col items-center justify-center gap-[64px] text-center">
    <Panel v-if="card.above" :pal="pal" :tilt="-2" class="max-w-full" pad="28px 48px">
      <p
        class="font-bold leading-tight"
        :style="fitStyle(fitText(card.above, { max: 64, min: 34, chars: 24, width: 800, ratio: 0.55 }))"
      >
        {{ card.above }}
      </p>
    </Panel>
    <Panel v-if="card.number" :pal="pal" tone="accent" class="w-full" pad="56px 40px 72px">
      <div
        class="font-display leading-none whitespace-nowrap"
        :style="fitStyle(fitLine(card.number, { max: 420, min: 80, width: 820 }))"
      >
        {{ card.number }}
      </div>
    </Panel>
    <Panel v-if="card.below" :pal="pal" :tilt="2" class="max-w-full" pad="32px 48px">
      <p
        class="font-display leading-[1.05]"
        :style="fitStyle(fitText(card.below, { max: 96, min: 44, chars: 14, width: 780 }))"
      >
        {{ card.below }}
      </p>
    </Panel>
  </div>
</template>
