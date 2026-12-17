<script setup>
import { computed } from 'vue'
import Panel from './Panel.vue'
import { fitStyle, fitText } from '../../lib/fit.js'

const props = defineProps({ card: Object, pal: Object })

// All items start at one size, set by the longest label. Fewer items get larger text.
// fitCard can then make a label smaller if a word in it is too wide.
const labelSize = computed(() => {
  const longest = props.card.items.reduce((a, item) => (item.label.length > a.length ? item.label : a), '')
  const max = props.card.items.length <= 5 ? 50 : 42
  return fitText(longest, { max, min: 28, chars: 26, width: 520, ratio: 0.55 })
})
</script>

<template>
  <div class="flex h-full flex-col justify-center gap-[64px]">
    <Panel v-if="card.headline" :pal="pal" tone="accent" :tilt="-2" pad="32px 48px">
      <h2
        class="font-display leading-[1.05]"
        :style="fitStyle(fitText(card.headline, { max: 110, min: 54, chars: 13, width: 800 }))"
      >
        {{ card.headline }}
      </h2>
    </Panel>
    <Panel :pal="pal" pad="40px 44px">
      <ol class="flex flex-col gap-[28px]">
        <li v-for="(item, i) in card.items" :key="i" class="flex items-center gap-[32px]">
          <span
            class="flex h-[96px] w-[96px] shrink-0 items-center justify-center rounded-full font-display text-[52px] leading-none"
            :style="{
              background: pal.shapes[i % pal.shapes.length],
              color: '#111111',
              border: `8px solid ${pal.outline}`,
            }"
            >{{ i + 1 }}</span
          >
          <span class="min-w-0 flex-1 font-bold leading-tight" :style="fitStyle(labelSize)">{{ item.label }}</span>
          <span
            v-if="item.value"
            class="max-w-[260px] shrink-0 text-right font-display leading-none"
            :style="fitStyle(fitText(item.value, { max: 56, min: 28, chars: 5, width: 240 }))"
            >{{ item.value }}</span
          >
        </li>
      </ol>
    </Panel>
  </div>
</template>
