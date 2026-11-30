import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import texts from '../data/texts.json'

function lsGet(key, fallback) {
  try {
    const v = localStorage.getItem('esc_' + key)
    return v === null ? fallback : JSON.parse(v)
  } catch {
    return fallback
  }
}
function lsSet(key, value) {
  try {
    localStorage.setItem('esc_' + key, JSON.stringify(value))
  } catch {
    /* sense emmagatzematge: no passa res */
  }
}

/** Preferències de comoditat (idioma, mida, so, moviment). El nom de la persona no es guarda mai aquí. */
export const usePrefs = defineStore('prefs', () => {
  const browserLang = (navigator.language || '').slice(0, 2)
  const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  const lang = ref(lsGet('lang', browserLang === 'es' ? 'es' : 'ca'))
  const scale = ref(lsGet('scale', 1))
  const vol = ref(lsGet('vol', 0.6))
  const mute = ref(lsGet('mute', false))
  const tts = ref(lsGet('tts', false))
  const calm = ref(lsGet('calm', reduced))

  watch(lang, (v) => lsSet('lang', v))
  watch(scale, (v) => lsSet('scale', v))
  watch(vol, (v) => lsSet('vol', v))
  watch(mute, (v) => lsSet('mute', v))
  watch(tts, (v) => lsSet('tts', v))
  watch(calm, (v) => lsSet('calm', v))

  watch(
    [lang, scale, calm],
    () => {
      const root = document.documentElement
      root.lang = lang.value
      root.style.setProperty('--scale', scale.value)
      root.classList.toggle('calm', calm.value)
    },
    { immediate: true }
  )

  /** Text traduït (llegeix `lang`, per tant és reactiu a les plantilles). */
  function t(key, vars) {
    let s = texts[lang.value]?.[key] ?? key
    if (vars) for (const k in vars) s = s.replaceAll(`{${k}}`, vars[k])
    return s
  }

  return { lang, scale, vol, mute, tts, calm, t }
})
