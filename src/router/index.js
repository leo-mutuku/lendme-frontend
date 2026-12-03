import { createRouter, createWebHistory } from 'vue-router'
import FallbackPage from '@/components/FallbackPage.vue'
import authRoutes from '@/modules/auth/authRoutes'

const routes = [
  {
    path: '/',
    redirect: { name: 'login' },
  },
  ...authRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: FallbackPage,
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
})

export default router
