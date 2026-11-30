<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  labelledby: { type: String, default: '' },
  // Si és false, Esc no tanca la finestra (preguntes que cal respondre).
  dismissible: { type: Boolean, default: true }
})
const emit = defineEmits(['update:modelValue'])
const dlg = ref(null)

function open() {
  const d = dlg.value
  if (!d || d.open) return
  try {
    d.showModal()
  } catch {
    d.setAttribute('open', '')
  }
}

watch(
  () => props.modelValue,
  (v) => {
    const d = dlg.value
    if (!d) return
    if (v) open()
    else if (d.open) d.close()
  }
)
onMounted(() => {
  if (props.modelValue) open()
})

function onCancel(e) {
  if (!props.dismissible) e.preventDefault()
}
function onClose() {
  emit('update:modelValue', false)
}
</script>

<template>
  <dialog ref="dlg" class="pen-dialog" :aria-labelledby="labelledby || undefined" @cancel="onCancel" @close="onClose">
    <slot />
  </dialog>
</template>
