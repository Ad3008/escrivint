import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import contacts from '../data/contacts.json'
import replies from '../data/replies.json'
import { useContent } from './content'
import { fetchRecentMovie } from '../services/movies'
import { pick } from '../utils'

/** Minúscules, sense accents ni signes: "T'estimo!" → "t estimo". */
function normalize(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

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
    return fill(line, lang)
  }

  function fill(line, lang) {
    return line
      .replaceAll('{nom}', name.value)
      .replaceAll('{peli}', film.value.title)
      .replaceAll('{data}', film.value.date ? formatDate(film.value.date, lang) : '')
  }

  /**
   * Resposta que té en compte el que ha escrit la persona (src/data/replies.json).
   * Nivell 0: t'escolten. Nivell 1: t'escolten a mitges i canvien de tema. Nivell 2 o més: ja no t'escolten (null).
   * Retorna null si cap tema hi encaixa; aleshores es fa servir pickLine.
   */
  function pickReply(text, tier, lang) {
    if (tier > 1) return null
    const temes = replies[lang]?.temes || []
    const words = ` ${normalize(text)} `
    const tema =
      temes.find((t) => t.claus.some((k) => words.includes(` ${normalize(k)} `))) ||
      (text.includes('?') ? temes.find((t) => t.id === 'pregunta') : null)
    if (!tema) return null
    const pool = tier === 0 ? tema.escolta : tema.mig
    const key = `r${lang}${tier}${tema.id}`
    const used = usedLines[key] || (usedLines[key] = [])
    let free = pool.filter((l) => !used.includes(l))
    if (!free.length) {
      used.length = 0
      free = pool
    }
    const line = pick(free)
    used.push(line)
    return fill(line, lang)
  }

  return {
    name, sent, locked, phase, film, ended, bubbles, fadeLevel, rects,
    reset, start, addBubble, removeBubble, pickLine, pickReply
  }
})
