import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import contacts from '../data/contacts.json'
import { useContent } from './content'
import { fetchRecentMovie } from '../services/movies'
import { pick } from '../utils'

/** Estat temporal d'una visita. Tot desapareix en reiniciar o tancar la pestanya. */
export const useSession = defineStore('session', () => {
  const name = ref('')
  const sent = ref(0)
  const locked = ref(false)
  const phase = ref('welcome') // welcome | chat | fading | ended
  const film = ref({ title: '', date: null }) // pel·lícula de l'API (o del JSON si no hi ha API)
  const ended = ref(false)
  const bubbles = ref([])
  const fadeLevel = ref(1)
  const rects = shallowRef([])
  let usedLines = {}
  let nextId = 1

  function reset() {
    name.value = ''
    sent.value = 0
    locked.value = false
    phase.value = 'welcome'
    film.value = { title: '', date: null }
    ended.value = false
    bubbles.value = []
    fadeLevel.value = 1
    rects.value = []
    usedLines = {}
    nextId = 1
  }

  function start(n, lang) {
    if (ended.value) reset()
    name.value = n
    if (phase.value === 'welcome') {
      phase.value = 'chat'
      film.value = { title: pick(contacts.films), date: null }
      // API externa: si respon, substitueix la pel·lícula del JSON per una d'estrena recent.
      fetchRecentMovie(lang).then((m) => {
        if (m) film.value = m
      })
    }
  }

  function addBubble(data) {
    bubbles.value.push({ id: nextId++, ...data })
    return bubbles.value[bubbles.value.length - 1]
  }

  function removeBubble(id) {
    bubbles.value = bubbles.value.filter((b) => b.id !== id)
  }

  function formatDate(iso, lang) {
    const d = new Date(`${iso}T00:00:00`)
    if (Number.isNaN(d.getTime())) return ''
    return d.toLocaleDateString(lang === 'es' ? 'es-ES' : 'ca-ES', { day: 'numeric', month: 'long' })
  }

  function pickLine(tier, lang) {
    const all = useContent().messages[lang].tiers[tier]
    // Les línies amb {data} només surten si l'API ha donat una data d'estrena.
    const pool = film.value.date ? all : all.filter((l) => !l.includes('{data}'))
    const key = lang + tier
    const used = usedLines[key] || (usedLines[key] = [])
    let free = pool.filter((l) => !used.includes(l))
    if (!free.length) {
      used.length = 0
      free = pool
    }
    const line = pick(free)
    used.push(line)
    return line
      .replaceAll('{nom}', name.value)
      .replaceAll('{peli}', film.value.title)
      .replaceAll('{data}', film.value.date ? formatDate(film.value.date, lang) : '')
  }

  return {
    name, sent, locked, phase, film, ended, bubbles, fadeLevel, rects,
    reset, start, addBubble, removeBubble, pickLine
  }
})
