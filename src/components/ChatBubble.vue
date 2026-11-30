<script setup>
import { computed, onMounted, ref } from 'vue'
import gsap from 'gsap'

const props = defineProps({ bubble: { type: Object, required: true } })
const el = ref(null)

const style = computed(() => {
  const b = props.bubble
  return {
    left: `calc((100% - ${b.w}px) * ${b.x.toFixed(4)})`,
    top: `calc((100% - ${b.h}px) * ${b.y.toFixed(4)})`,
    fontSize: `${b.size.toFixed(2)}rem`,
    '--h': b.hue,
    visibility: b.placed ? 'visible' : 'hidden'
  }
})

// La rotació la gestiona GSAP (no CSS) perquè les animacions d'entrada i sortida no la trepitgin.
onMounted(() => gsap.set(el.value, { rotation: props.bubble.rot }))
</script>

<template>
  <div ref="el" class="bubble" :class="[bubble.wclass, { mine: bubble.mine }]" :data-bid="bubble.id" :style="style">
    <span class="who">{{ bubble.who }}</span>
    <span>{{ bubble.text }}</span>
  </div>
</template>
