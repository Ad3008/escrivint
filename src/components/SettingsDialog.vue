<script setup>
import { computed } from 'vue'
import BaseDialog from './BaseDialog.vue'
import { usePrefs } from '../stores/prefs'
import { useAudio } from '../composables/useAudio'

const model = defineModel({ type: Boolean, default: false })
const prefs = usePrefs()
const audio = useAudio()

const langs = [
  { v: 'ca', label: 'Català' },
  { v: 'es', label: 'Castellano' }
]
const sizes = [
  { v: 1, k: 's1' },
  { v: 1.25, k: 's2' },
  { v: 1.5, k: 's3' }
]
const volPct = computed({
  get: () => Math.round(prefs.vol * 100),
  set: (v) => {
    prefs.vol = Number(v) / 100
  }
})
</script>

<template>
  <BaseDialog v-model="model" labelledby="setT">
    <h2 id="setT">{{ prefs.t('setTitle') }}</h2>

    <fieldset class="set">
      <legend>{{ prefs.t('lang') }}</legend>
      <div class="seg">
        <template v-for="l in langs" :key="l.v">
          <input :id="'l-' + l.v" v-model="prefs.lang" type="radio" name="lang" :value="l.v" />
          <label class="paper-btn pen" :for="'l-' + l.v">{{ l.label }}</label>
        </template>
      </div>
    </fieldset>

    <fieldset class="set">
      <legend>{{ prefs.t('size') }}</legend>
      <div class="seg">
        <template v-for="s in sizes" :key="s.v">
          <input :id="'s-' + s.v" v-model="prefs.scale" type="radio" name="size" :value="s.v" />
          <label class="paper-btn pen" :for="'s-' + s.v">{{ prefs.t(s.k) }}</label>
        </template>
      </div>
    </fieldset>

    <fieldset class="set">
      <legend>{{ prefs.t('sound') }}</legend>
      <label for="vol" class="pen-small block">{{ prefs.t('volume') }}</label>
      <input id="vol" v-model="volPct" type="range" min="0" max="100" step="5" @input="audio.blip(500, 700, 1, false)" />
      <label class="chk"><input id="mute" v-model="prefs.mute" type="checkbox" /><span>{{ prefs.t('mute') }}</span></label>
    </fieldset>

    <label class="chk"><input id="tts" v-model="prefs.tts" type="checkbox" /><span>{{ prefs.t('tts') }}</span></label>
    <label class="chk"><input id="calm" v-model="prefs.calm" type="checkbox" /><span>{{ prefs.t('calm') }}</span></label>

    <div class="actions end">
      <button class="paper-btn pen hi" type="button" @click="model = false">{{ prefs.t('close') }}</button>
    </div>
  </BaseDialog>
</template>
