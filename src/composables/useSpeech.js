import { usePrefs } from '../stores/prefs'

/** Lectura en veu alta (opcional, des d'Accessibilitat). */
export function useSpeech() {
  const prefs = usePrefs()

  function say(text, force = false) {
    if (!prefs.tts || !('speechSynthesis' in window)) return
    try {
      if (!force && window.speechSynthesis.pending) return
      const u = new SpeechSynthesisUtterance(text)
      u.lang = prefs.lang === 'es' ? 'es-ES' : 'ca-ES'
      window.speechSynthesis.speak(u)
    } catch {
      /* res */
    }
  }

  function cancel() {
    try {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    } catch {
      /* res */
    }
  }

  return { say, cancel }
}
