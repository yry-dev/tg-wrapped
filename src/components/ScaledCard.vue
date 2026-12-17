<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import CardRender from './CardRender.vue'
import { CARD_H, CARD_W } from '../lib/pattern.js'

// Shows a full-size card scaled down.
// With a `width` prop the card has that width. Without it, the card fits its parent box.
const props = defineProps({
  card: { type: Object, required: true },
  deck: { type: Object, required: true },
  width: { type: Number, default: 0 },
})

const host = ref(null)
const box = ref({ w: 0, h: 0 })
let observer = null

onMounted(() => {
  if (props.width) return
  observer = new ResizeObserver(([entry]) => {
    box.value = { w: entry.contentRect.width, h: entry.contentRect.height }
  })
  observer.observe(host.value)
})
onBeforeUnmount(() => observer?.disconnect())

const scale = computed(() => {
  if (props.width) return props.width / CARD_W
  if (!box.value.w || !box.value.h) return 0
  return Math.min(box.value.w / CARD_W, box.value.h / CARD_H)
})
</script>

<template>
  <div
    ref="host"
    :class="width ? 'inline-block' : 'flex h-full w-full min-w-0 items-center justify-center overflow-hidden p-2'"
  >
    <div
      class="relative overflow-hidden rounded-[6px] border-[3px] border-ink shadow-hard"
      :style="{ width: CARD_W * scale + 'px', height: CARD_H * scale + 'px', boxSizing: 'content-box' }"
    >
      <div v-if="scale" :style="{ transform: `scale(${scale})`, transformOrigin: 'top left', width: CARD_W + 'px' }">
        <CardRender :card="card" :deck="deck" />
      </div>
    </div>
  </div>
</template>
