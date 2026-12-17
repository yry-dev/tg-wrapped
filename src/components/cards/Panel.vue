<script setup>
import { computed } from 'vue'

// A solid content block with a thick outline and a hard offset shadow.
// tone "accent" uses the palette accent color; "panel" uses the panel color.
const props = defineProps({
  pal: { type: Object, required: true },
  tone: { type: String, default: 'panel' },
  tilt: { type: Number, default: 0 },
  pad: { type: String, default: '36px 48px' },
})

const style = computed(() => ({
  background: props.tone === 'accent' ? props.pal.accent : props.pal.panel,
  color: props.tone === 'accent' ? props.pal.accentText : props.pal.text,
  border: `10px solid ${props.pal.outline}`,
  borderRadius: '28px',
  // A drop-shadow filter, not box-shadow: in an SVG image, WebKit (Safari) does not always
  // draw the part of a box-shadow that is outside the box, so the PNG lost part of the shadow.
  // The panel is opaque, so the filter gives the same shape as a box-shadow.
  filter: `drop-shadow(18px 18px 0 ${props.pal.shadow})`,
  padding: props.pad,
  transform: props.tilt ? `rotate(${props.tilt}deg)` : undefined,
  overflowWrap: 'anywhere',
}))
</script>

<template>
  <div :style="style"><slot /></div>
</template>
