import { createApp } from 'vue'
import { createPinia } from 'pinia'
import 'papercss/dist/paper.min.css'
import '@fontsource/kalam/400.css'
import '@fontsource/kalam/700.css'
import '@fontsource/patrick-hand/400.css'
import './assets/main.css'
import App from './App.vue'
import router from './router'
import { useContent } from './stores/content'

const pinia = createPinia()
const app = createApp(App).use(pinia).use(router)

// Perfils i missatges: JSON propi des del primer moment; Firebase els substitueix quan respon.
useContent(pinia).load()

app.mount('#app')
