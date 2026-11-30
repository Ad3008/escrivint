<script setup>
import { ref, watch, nextTick } from 'vue'
import { usePrefs } from '../stores/prefs'
import { useSession } from '../stores/session'
import { useContent } from '../stores/content'
import config from '../data/config.json'
import { shuffle } from '../utils'

const emit = defineEmits(['send'])
const prefs = usePrefs()
const session = useSession()
const content = useContent()

const root = ref(null)
const inputEl = ref(null)
const text = ref('')
const sugs = ref([])
const showSugs = ref(false)

function refresh() {
  sugs.value = shuffle(content.messages[prefs.lang].sugs).slice(0, 3)
}
function show() {
  if (session.phase !== 'chat' || session.locked) return
  if (!showSugs.value) {
    showSugs.value = true
    refresh()
  }
}
function hide() {
  showSugs.value = false
}
function onFocusout(e) {
  if (!root.value?.contains(e.relatedTarget)) hide()
}
function pickSug(s) {
  text.value = s
  inputEl.value.focus()
  nextTick(() => inputEl.value.setSelectionRange(s.length, s.length))
}
function submit() {
  const v = text.value.trim()
  if (!v || session.locked || session.phase !== 'chat') return
  text.value = ''
  emit('send', v)
}

watch(() => prefs.lang, () => showSugs.value && refresh())
watch(() => session.locked, (v) => v && hide())

defineExpose({
  focus: () => inputEl.value?.focus(),
  blur: () => inputEl.value?.blur(),
  hide,
  refresh
})
</script>

<template>
  <footer ref="root" class="composer" @focusout="onFocusout">
    <div v-show="showSugs && sugs.length" class="sugs">
      <button v-for="s in sugs" :key="s" type="button" class="paper-btn pen sug" @pointerdown.prevent @click="pickSug(s)">{{ s }}</button>
    </div>
    <div class="meta"><span>{{ prefs.t('count', { n: session.sent }) }}</span></div>
    <form class="compose-row" autocomplete="off" @submit.prevent="submit">
      <label class="sr" for="msg">{{ prefs.t('placeholder') }}</label>
      <input
        id="msg"
        ref="inputEl"
        v-model="text"
        class="field"
        type="text"
        :maxlength="config.maxLength"
        :placeholder="prefs.t('placeholder')"
        :readonly="session.locked"
        enterkeyhint="send"
        @focus="show"
        @input="show"
        @click="show"
      />
      <button class="paper-btn pen hi round" type="submit" :aria-label="prefs.t('send')" @pointerdown.prevent>
        <svg class="icon-send" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5.5 19.5 12 13 18.5" /></svg>
      </button>
    </form>
  </footer>
</template>
