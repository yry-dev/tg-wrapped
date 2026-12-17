<script setup>
import Panel from './Panel.vue'
import { fitStyle, fitText } from '../../lib/fit.js'

defineProps({ card: Object, pal: Object })
</script>

<template>
  <div class="flex h-full flex-col justify-center gap-[56px]">
    <Panel v-if="card.headline" :pal="pal" tone="accent" :tilt="-2" pad="28px 48px">
      <h2
        class="font-display leading-[1.05]"
        :style="fitStyle(fitText(card.headline, { max: 104, min: 50, chars: 13, width: 800 }))"
      >
        {{ card.headline }}
      </h2>
    </Panel>
    <Panel :pal="pal" pad="20px" class="flex min-h-0 flex-1 flex-col" :tilt="1">
      <img
        v-if="card.image"
        :src="card.image"
        alt=""
        class="block h-full min-h-0 w-full flex-1 rounded-[12px] object-cover"
      />
      <div v-else class="flex flex-1 items-center justify-center font-display text-[64px] opacity-60">No photo yet</div>
    </Panel>
    <Panel v-if="card.caption" :pal="pal" pad="28px 44px">
      <p
        class="font-bold leading-tight"
        :style="fitStyle(fitText(card.caption, { max: 52, min: 28, chars: 40, width: 780, ratio: 0.55 }))"
      >
        {{ card.caption }}
      </p>
    </Panel>
  </div>
</template>
