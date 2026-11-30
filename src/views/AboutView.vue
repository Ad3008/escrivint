<script setup>
import { usePrefs } from '../stores/prefs'

const prefs = usePrefs()
const team = ['Alba Montoya', 'Adrià Gabaldón', 'Duna Ibars']
</script>

<template>
  <div class="page">
    <div class="page-inner">
      <h1>{{ prefs.t('aboutTitle') }}</h1>

      <h2>{{ prefs.t('aboutConceptTitle') }}</h2>
      <p>{{ prefs.t('aboutConcept') }}</p>

      <h2>{{ prefs.t('aboutHowTitle') }}</h2>
      <p>{{ prefs.t('aboutHow') }}</p>

      <h2>{{ prefs.t('aboutDataTitle') }}</h2>
      <ul>
        <li>{{ prefs.t('aboutDataJson') }}</li>
        <li>{{ prefs.t('aboutDataApi') }}</li>
        <li>{{ prefs.t('aboutDataFb') }}</li>
      </ul>

      <h2>{{ prefs.t('aboutTeamTitle') }}</h2>
      <ul>
        <li v-for="n in team" :key="n">{{ n }}</li>
      </ul>
      <p class="pen-small">{{ prefs.t('aboutCredits') }}</p>

      <div class="actions">
        <RouterLink class="paper-btn pen hi" :to="{ name: 'home' }">{{ prefs.t('aboutBack') }}</RouterLink>
      </div>
    </div>
  </div>
</template>
