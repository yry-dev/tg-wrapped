<script setup>
import { onMounted, ref } from 'vue'
import CardRender from './CardRender.vue'
import { exporter, registerStage } from '../lib/export.js'

// Holds the card being exported at full size, off screen. The PNG capture reads this element.
defineProps({ deck: { type: Object, required: true } })

const stage = ref(null)
onMounted(() => registerStage(stage.value))
</script>

<template>
  <div ref="stage" aria-hidden="true" class="pointer-events-none fixed top-0 left-[-20000px]">
    <CardRender v-if="exporter.card" :card="exporter.card" :deck="deck" />
  </div>
</template>
