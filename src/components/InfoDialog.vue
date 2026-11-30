<script setup>
import BaseDialog from './BaseDialog.vue'
import { usePrefs } from '../stores/prefs'

const model = defineModel({ type: Boolean, default: false })
const prefs = usePrefs()
</script>

<template>
  <BaseDialog v-model="model" labelledby="infoT">
    <h2 id="infoT">{{ prefs.t('infoTitle') }}</h2>
    <p>{{ prefs.t('info1') }}</p>
    <p>{{ prefs.t('info2') }}</p>
    <p class="pen-small">{{ prefs.t('info3') }}</p>
    <div class="actions end">
      <RouterLink class="paper-btn pen" :to="{ name: 'about' }" @click="model = false">{{ prefs.t('infoMore') }}</RouterLink>
      <button class="paper-btn pen hi" type="button" @click="model = false">{{ prefs.t('close') }}</button>
    </div>
  </BaseDialog>
</template>
