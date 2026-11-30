<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { usePrefs } from '../stores/prefs'
import { useSession } from '../stores/session'
import { useSpeech } from '../composables/useSpeech'
import { useTimers } from '../composables/useTimers'

const router = useRouter()
const prefs = usePrefs()
const session = useSession()
const speech = useSpeech()
const { later } = useTimers()

const on = ref(false)
const finalOn = ref(false)
const actionsOn = ref(false)

// Mateix ritme que l'obra original: el buit apareix, després la frase, al final el botó.
onMounted(() => {
  later(() => (on.value = true), 300)
  later(() => {
    finalOn.value = true
    speech.say(prefs.t('final'), true)
  }, 6500)
  later(() => (actionsOn.value = true), 15500)
})
onBeforeUnmount(() => speech.cancel())

function restart() {
  session.reset()
  router.push({ name: 'home' })
}
</script>

<template>
  <section class="void-screen" :class="{ on }" aria-live="polite">
    <p class="void-final" :class="{ on: finalOn }">{{ finalOn ? prefs.t('final') : '' }}</p>
    <div class="void-actions" :class="{ on: actionsOn }">
      <button class="paper-btn pen hi" type="button" @click="restart">{{ prefs.t('restart') }}</button>
    </div>
  </section>
</template>
