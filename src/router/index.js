import { createRouter, createWebHashHistory } from 'vue-router'
import { useSession } from '../stores/session'

// Historial amb hash (#/ruta): el mateix build funciona a GitHub Pages i a Firebase Hosting sense configurar rewrites.
const routes = [
  { path: '/', name: 'home', component: () => import('../views/ChatView.vue'), meta: { title: 'titleChat' } },
  { path: '/buit', name: 'void', component: () => import('../views/VoidView.vue'), meta: { title: 'titleVoid' } },
  { path: '/sobre', name: 'about', component: () => import('../views/AboutView.vue'), meta: { title: 'titleAbout' } },
  { path: '/:pathMatch(.*)*', name: 'notfound', component: () => import('../views/NotFoundView.vue'), meta: { title: 'titleNotFound' } }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// No es pot arribar al buit sense haver parat d'escriure.
router.beforeEach((to) => {
  if (to.name === 'void' && !useSession().ended) return { name: 'home' }
})

export default router
