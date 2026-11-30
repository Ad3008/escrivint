import { ref } from 'vue'
import { usePrefs } from '../stores/prefs'

/** Regió aria-live global (es renderitza a App.vue). Si la lectura en veu alta és activa no es duplica. */
export const liveText = ref('')

export function useLive() {
  const prefs = usePrefs()
  function announce(text) {
    if (prefs.tts) return
    liveText.value = ''
    setTimeout(() => {
      liveText.value = text
    }, 30)
  }
  return { announce }
}
