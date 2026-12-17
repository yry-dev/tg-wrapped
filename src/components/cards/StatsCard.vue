<script setup>
import Panel from './Panel.vue'
import { fitLine, fitStyle, fitText } from '../../lib/fit.js'

defineProps({ card: Object, pal: Object })
</script>

<template>
  <div class="flex h-full flex-col justify-center gap-[64px]">
    <Panel v-if="card.headline" :pal="pal" :tilt="-2" pad="32px 48px">
      <h2
        class="font-display leading-[1.05]"
        :style="fitStyle(fitText(card.headline, { max: 110, min: 54, chars: 13, width: 800 }))"
      >
        {{ card.headline }}
      </h2>
    </Panel>
    <div class="grid grid-cols-2 gap-[48px]">
      <Panel
        v-for="(tile, i) in card.tiles"
        :key="i"
        :pal="pal"
        :tone="(Math.floor(i / 2) + i) % 2 === 0 ? 'accent' : 'panel'"
        pad="32px 32px 36px"
        class="flex flex-col justify-center"
      >
        <div
          class="font-display leading-none whitespace-nowrap"
          :style="fitStyle(fitLine(tile.value, { max: 150, min: 48, width: 340 }))"
        >
          {{ tile.value }}
        </div>
        <div
          class="mt-[16px] font-bold leading-tight"
          :style="fitStyle(fitText(tile.label, { max: 42, min: 26, chars: 22, width: 340, ratio: 0.55 }))"
        >
          {{ tile.label }}
        </div>
      </Panel>
    </div>
  </div>
</template>
