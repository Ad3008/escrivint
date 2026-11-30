<script setup>
import { usePrefs } from '../stores/prefs'

const prefs = usePrefs()
</script>

<template>
  <div class="page">
    <div class="page-inner text-center margin-top-large">
      <h1>{{ prefs.t('nfTitle') }}</h1>
      <p>{{ prefs.t('nfText') }}</p>
      <div class="actions center">
        <RouterLink class="paper-btn pen hi" :to="{ name: 'home' }">{{ prefs.t('nfBtn') }}</RouterLink>
      </div>
    </div>
  </div>
</template>
