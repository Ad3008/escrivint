<script setup>
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import gsap from 'gsap'
import InfoDialog from './components/InfoDialog.vue'
import SettingsDialog from './components/SettingsDialog.vue'
import { usePrefs } from './stores/prefs'
import { liveText } from './composables/useLive'

const prefs = usePrefs()
const route = useRoute()
const showInfo = ref(false)
const showSet = ref(false)

// El títol de la pestanya canvia amb la ruta i amb l'idioma.
watch(
  () => [route.name, prefs.lang],
  () => {
    const key = route.meta.title
    if (key) document.title = prefs.t(key)
  },
  { immediate: true, flush: 'post' }
)

function skip() {
  document.getElementById('main')?.focus()
}

// Transicions de ruta amb GSAP (en mode "reduir moviment" només s'esvaeix).
function onEnter(el, done) {
  gsap.fromTo(el, { opacity: 0, y: prefs.calm ? 0 : 14 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', onComplete: done })
}
function onLeave(el, done) {
  gsap.to(el, { opacity: 0, duration: 0.25, ease: 'power1.in', onComplete: done })
}
</script>

<template>
  <div id="app-shell">
    <button class="skip-link paper-btn pen" type="button" @click="skip">{{ prefs.t('skip') }}</button>

    <header class="nav">
      <div class="tools">
        <button class="paper-btn pen round" type="button" aria-haspopup="dialog" :aria-label="prefs.t('infoBtn')" @click="showInfo = true">i</button>
        <button class="paper-btn pen round" type="button" aria-haspopup="dialog" :aria-label="prefs.t('setBtn')" @click="showSet = true">Aa</button>
      </div>
      <RouterLink class="logo" :to="{ name: 'home' }" :aria-label="prefs.t('logoLabel')">
        Escrivint<span class="dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
      </RouterLink>
    </header>

    <main id="main" class="main" tabindex="-1">
      <RouterView v-slot="{ Component }">
        <Transition :css="false" mode="out-in" @enter="onEnter" @leave="onLeave">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <div class="sr" aria-live="polite" role="status">{{ liveText }}</div>

    <InfoDialog v-model="showInfo" />
    <SettingsDialog v-model="showSet" />
  </div>
</template>
