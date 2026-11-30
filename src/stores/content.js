import { defineStore } from 'pinia'
import { ref } from 'vue'
import contactsLocal from '../data/contacts.json'
import messagesLocal from '../data/messages.json'
import { fbConfigured, fetchCollection } from '../services/firebase'

const isTexts = (a) => Array.isArray(a) && a.length > 0 && a.every((s) => typeof s === 'string' && s)

/** Converteix els documents de Firestore a la mateixa forma que el JSON local. Retorna null si no són vàlids. */
function fromFirestore(perfils, missatges) {
  const profiles = perfils
    .filter((p) => typeof p.name === 'string' && p.name && Number.isFinite(p.hue))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((p) => ({ name: p.name, hue: p.hue }))
  if (profiles.length < 3) return null

  const messages = {}
  for (const lang of ['ca', 'es']) {
    const d = missatges.find((m) => m.id === lang)
    const tiers = d && [d.t0, d.t1, d.t2, d.t3]
    if (!d || !isTexts(d.sugs) || !tiers.every(isTexts)) return null
    messages[lang] = { sugs: d.sugs, tiers }
  }
  return { profiles, messages }
}

function withTimeout(promise, ms) {
  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))])
}

/**
 * Perfils i missatges de l'obra. Comença amb el JSON propi (l'obra ja pot funcionar) i, si Firebase
 * està configurat i respon amb dades vàlides, el substitueix per les dades de Firestore.
 */
export const useContent = defineStore('content', () => {
  const profiles = ref(contactsLocal.profiles)
  const messages = ref(messagesLocal)
  const source = ref('json') // 'json' | 'firebase'

  async function load() {
    if (!fbConfigured || source.value === 'firebase') return
    try {
      const [perfils, missatges] = await withTimeout(
        Promise.all([fetchCollection('perfils'), fetchCollection('missatges')]),
        4000
      )
      const data = fromFirestore(perfils, missatges)
      if (data) {
        profiles.value = data.profiles
        messages.value = data.messages
        source.value = 'firebase'
      }
    } catch {
      /* es manté el JSON local */
    }
  }

  return { profiles, messages, source, load }
})
