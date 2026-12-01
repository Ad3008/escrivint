<script setup>
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import gsap from 'gsap'
import BaseDialog from '../components/BaseDialog.vue'
import ChatBubble from '../components/ChatBubble.vue'
import ChatComposer from '../components/ChatComposer.vue'
import { usePrefs } from '../stores/prefs'
import { useSession } from '../stores/session'
import { useAudio } from '../composables/useAudio'
import { useSpeech } from '../composables/useSpeech'
import { useLive } from '../composables/useLive'
import { useTimers } from '../composables/useTimers'
import { useContent } from '../stores/content'
import { rand, shuffle } from '../utils'

const router = useRouter()
const prefs = usePrefs()
const session = useSession()
const content = useContent()
const audio = useAudio()
const speech = useSpeech()
const live = useLive()
const { later, clear } = useTimers()

const area = ref(null)
const composer = ref(null)
const nameIn = ref(null)
const nameValue = ref('')
const showName = ref(false)
const showCont = ref(false)
const showRef = ref(false)
let alive = true

/* ---------- Bafarades en posicions aleatòries (sense solapar-se si hi ha lloc) ---------- */
function place(b, el) {
  const A = area.value.getBoundingClientRect()
  const w = el.offsetWidth
  const h = el.offsetHeight
  const mx = Math.max(0, A.width - w)
  const my = Math.max(0, A.height - h)
  let best = null
  let bs = Infinity
  for (let i = 0; i < 40; i++) {
    const x = Math.random()
    const y = Math.random()
    const r = { l: x * mx, t: y * my, r: x * mx + w, b: y * my + h }
    let s = 0
    for (const q of session.rects) {
      const ox = Math.min(r.r, q.r) - Math.max(r.l, q.l)
      const oy = Math.min(r.b, q.b) - Math.max(r.t, q.t)
      if (ox > 0 && oy > 0) s += ox * oy
    }
    if (s < bs) {
      bs = s
      best = { x, y, r }
    }
    if (s === 0) break
  }
  session.rects.push(best.r)
  Object.assign(b, { x: best.x, y: best.y, w, h, placed: true })
}

async function addBubble(text, who, hue, mine) {
  const b = session.addBubble({
    text, who, hue, mine,
    wclass: 'w' + (1 + Math.floor(Math.random() * 3)),
    rot: rand(-3, 3),
    size: rand(0.88, 1.3),
    x: 0, y: 0, w: 0, h: 0, placed: false
  })
  await nextTick()
  const el = area.value?.querySelector(`[data-bid="${b.id}"]`)
  if (!el) return
  place(b, el)
  await nextTick()
  // Entrada amb GSAP (en "reduir moviment" només s'esvaeix)
  gsap.fromTo(
    el,
    { opacity: 0, scale: prefs.calm ? 1 : 0.6 },
    { opacity: 1, scale: 1, duration: prefs.calm ? 0.3 : 0.5, ease: 'back.out(2.2)' }
  )
  if (!mine) audio.blip(rand(620, 880), rand(900, 1200), 1)
}

/* ---------- Enviament i respostes del sistema ---------- */
// Si es passa el missatge de la persona, es busca una resposta que hi tingui relació (replies.json).
function reply(tier, delay, who, said = '') {
  later(() => {
    if (session.phase !== 'chat') return
    const text = (said && session.pickReply(said, tier, prefs.lang)) || session.pickLine(tier, prefs.lang)
    addBubble(text, who.name, who.hue, false)
    speech.say(`${who.name}: ${text}`)
    live.announce(`${who.name}: ${text}`)
  }, delay)
}

function onSend(text) {
  if (session.locked || session.phase !== 'chat') return
  audio.resume()
  session.sent++
  addBubble(text, session.name, 210, true)
  audio.blip(330, 440, 0.7)

  const tier = Math.min(3, Math.floor((session.sent - 1) / 5))
  const who = shuffle(content.profiles).slice(0, 3)
  reply(tier, 700, who[0], text)
  reply(tier, 1600, who[1])
  if (tier >= 2) reply(tier, 2300, who[2])

  if (session.sent % 5 === 0) {
    session.locked = true
    composer.value?.hide()
    later(() => {
      if (session.sent >= 20) showRef.value = true
      else showCont.value = true
    }, tier >= 2 ? 3300 : 2600)
  } else {
    composer.value?.refresh()
  }
}

/* ---------- Finestres ---------- */
function submitName() {
  const n = nameValue.value.trim()
  if (!n) return
  session.start(n, prefs.lang)
  audio.resume()
  showName.value = false
  later(() => composer.value?.focus(), 150)
}
function yes() {
  session.locked = false
  showCont.value = false
  later(() => composer.value?.focus(), 50)
}
function no() {
  showCont.value = false
  startFade()
}
function refRestart() {
  showRef.value = false
  restart()
}

// Les finestres que cal respondre es tornen a obrir si es tanquen amb Esc.
watch(showName, (v) => {
  if (!v && session.phase === 'welcome') nextTick(() => (showName.value = true))
})
watch([showCont, showRef], ([c, r]) => {
  if (!c && !r && session.locked && session.phase === 'chat') {
    nextTick(() => {
      if (session.sent >= 20) showRef.value = true
      else showCont.value = true
    })
  }
})
// Nivell de la pregunta: 1 (5 missatges), 2 (10) o 3 (15).
const contStep = computed(() => Math.min(3, Math.max(1, Math.floor(session.sent / 5))))
watch(showCont, (v) => v && speech.say(prefs.t(`cont${contStep.value}Text`, { n: session.sent, nom: session.name }), true))
/* ---------- FINAL 2 (20 missatges): la pantalla es fon a negre i hi apareix la pregunta ---------- */
const refTextOn = ref(false)
const refBtnOn = ref(false)
const refBtn = ref(null)
watch(showRef, (v) => {
  if (!v) {
    refTextOn.value = false
    refBtnOn.value = false
    return
  }
  composer.value?.blur()
  document.body.classList.add('ending', 'blackout')
  later(() => {
    refTextOn.value = true
    speech.say(prefs.t('refText'), true)
  }, prefs.calm ? 1200 : 3000)
  later(() => {
    refBtnOn.value = true
    nextTick(() => refBtn.value?.focus())
  }, prefs.calm ? 2400 : 6000)
})

/* ---------- FINAL 1: deixar d'escriure ----------
   a) S'esvaeixen només els missatges dels altres; els de la persona es queden.
   b) Uns segons després, la pantalla es torna negra a poc a poc.
   c) Sobre el negre apareix la reflexió final (VoidView). */
function startFade() {
  session.phase = 'fading'
  session.locked = true
  composer.value?.hide()
  composer.value?.blur()
  document.body.classList.add('ending')

  const els = shuffle([...area.value.querySelectorAll('.bubble:not(.mine)')])
  const total = els.length
  if (!total) return toBlack()
  const step = Math.min(300, 8000 / total)
  let remaining = total

  els.forEach((el, i) => {
    later(() => {
      if (!alive) return
      session.fadeLevel = Math.max(0, remaining / total)
      audio.blip(rand(300, 420), rand(240, 320), 0.8)
      const calm = prefs.calm
      gsap.to(el, {
        opacity: 0,
        scale: 0.9,
        x: calm ? 0 : rand(-60, 60),
        y: calm ? 0 : rand(-90, -20),
        rotation: calm ? gsap.getProperty(el, 'rotation') : gsap.getProperty(el, 'rotation') * 4,
        duration: calm ? 0.7 : rand(1.4, 2.4),
        ease: 'power2.in',
        onComplete: () => {
          if (!alive) return
          el.style.display = 'none'
          remaining--
          if (remaining === 0) {
            session.fadeLevel = 0
            toBlack()
          }
        }
      })
    }, 400 + i * step + rand(0, step * 0.5))
  })
}

// Només queden els missatges de la persona: es deixen veure uns segons i la pantalla es fon a negre.
function toBlack() {
  later(() => {
    if (!alive) return
    document.body.classList.add('blackout')
    later(toVoid, prefs.calm ? 1200 : 3200)
  }, 2800)
}

function toVoid() {
  session.phase = 'ended'
  session.ended = true
  router.push({ name: 'void' })
}

/* ---------- FINAL 2 (20 missatges): tornar a començar des de zero ---------- */
function restart() {
  clear()
  speech.cancel()
  document.body.classList.remove('ending', 'blackout')
  session.reset()
  nameValue.value = ''
  showName.value = true
  later(() => nameIn.value?.focus(), 100)
}

/* ---------- Cicle de vida ---------- */
onMounted(() => {
  if (session.phase === 'ended') return router.replace({ name: 'void' })
  if (session.phase === 'welcome') {
    showName.value = true
    later(() => nameIn.value?.focus(), 100)
  } else if (session.phase === 'fading') {
    startFade()
  } else if (session.locked) {
    // Tornem d'una altra pàgina enmig d'una pregunta pendent.
    if (session.sent >= 20) showRef.value = true
    else showCont.value = true
  }
})

onBeforeUnmount(() => {
  alive = false
  speech.cancel()
  document.body.classList.remove('ending')
  if (showRef.value) document.body.classList.remove('blackout')
  if (area.value) gsap.killTweensOf(area.value.querySelectorAll('.bubble'))
})
</script>

<template>
  <section class="chat-root" style="flex: 1; min-height: 0; display: flex; flex-direction: column">
    <div class="stage">
      <div ref="area" class="area" role="log" :aria-label="prefs.t('areaLabel')">
        <ChatBubble v-for="b in session.bubbles" :key="b.id" :bubble="b" />
      </div>
      <div class="hint" :class="{ off: session.sent > 0 || session.phase !== 'chat' || showName }" aria-hidden="true">
        <p>{{ prefs.t('hint') }}</p>
        <svg viewBox="0 0 48 96"><path d="M24 4 C 12 24, 36 44, 24 88" /><path d="M33 80 L 24 88 L 20 77" /></svg>
      </div>
    </div>

    <ChatComposer ref="composer" @send="onSend" />

    <!-- Nom de la persona (obligatori, no es pot tancar amb Esc) -->
    <BaseDialog v-model="showName" labelledby="nameT" :dismissible="false">
      <form @submit.prevent="submitName">
        <h2 id="nameT">{{ prefs.t('nameTitle') }}</h2>
        <p>{{ prefs.t('nameText') }}</p>
        <label class="sr" for="nameIn">{{ prefs.t('nameLabel') }}</label>
        <input id="nameIn" ref="nameIn" v-model="nameValue" class="field" type="text" required maxlength="24" :placeholder="prefs.t('namePh')" autocomplete="given-name" />
        <div class="actions between">
          <RouterLink class="pen-small" :to="{ name: 'about' }" @click="showName = false">{{ prefs.t('aboutLink') }}</RouterLink>
          <button class="paper-btn pen hi" type="submit">{{ prefs.t('nameBtn') }}</button>
        </div>
      </form>
    </BaseDialog>

    <!-- Vols continuar? (cada 5 missatges). Cada vegada és més dur, i a partir de la 2a el botó destacat és parar. -->
    <BaseDialog v-model="showCont" labelledby="contT" :dismissible="false">
      <h2 id="contT">{{ prefs.t(`cont${contStep}Title`) }}</h2>
      <p>{{ prefs.t(`cont${contStep}Text`, { n: session.sent, nom: session.name }) }}</p>
      <div class="actions">
        <template v-if="contStep === 1">
          <button class="paper-btn pen hi" type="button" @click="yes">{{ prefs.t('cont1Yes') }}</button>
          <button class="paper-btn pen" type="button" @click="no">{{ prefs.t('cont1No') }}</button>
        </template>
        <template v-else>
          <button class="paper-btn pen hi" type="button" @click="no">{{ prefs.t(`cont${contStep}No`) }}</button>
          <button class="paper-btn pen" type="button" @click="yes">{{ prefs.t(`cont${contStep}Yes`) }}</button>
        </template>
      </div>
    </BaseDialog>

    <!-- FINAL 2: als 20 missatges, pantalla negra amb la pregunta; només es pot tornar a començar -->
    <!-- Teleport al <body> perquè quedi per sobre de la capa negra (body::after) -->
    <Teleport to="body">
      <section v-if="showRef" class="void-screen on" style="background: transparent" role="dialog" aria-modal="true" aria-labelledby="refT" aria-live="polite">
        <h2 id="refT" class="sr">{{ prefs.t('refTitle') }}</h2>
        <p class="void-final" :class="{ on: refTextOn }">{{ prefs.t('refText') }}</p>
        <div class="void-actions" :class="{ on: refBtnOn }">
          <button ref="refBtn" class="paper-btn pen hi" type="button" @click="refRestart">{{ prefs.t('refRestart') }}</button>
        </div>
      </section>
    </Teleport>
  </section>
</template>
