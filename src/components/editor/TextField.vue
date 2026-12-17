<script setup>
import { useId } from 'vue'

defineProps({
  label: { type: String, required: true },
  multiline: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
})
const model = defineModel({ type: String, default: '' })
const id = useId()
</script>

<template>
  <div>
    <label :for="id" class="label">{{ label }}</label>
    <textarea v-if="multiline" :id="id" v-model="model" rows="3" class="field resize-y" :placeholder="placeholder" />
    <input v-else :id="id" v-model="model" type="text" class="field" :placeholder="placeholder" />
  </div>
</template>
