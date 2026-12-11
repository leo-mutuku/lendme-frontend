import { createRouter, createWebHistory } from 'vue-router'
import FallbackPage from '@/components/FallbackPage.vue'
import authRoutes from '@/modules/auth/authRoutes'
import dashboardRoutes from '@/modules/dashboard/dashboardRoutes'
import AuthService from '@/modules/auth/AuthService'

const routes = [
  ...authRoutes,
  ...dashboardRoutes, // '/' redirects to /dashboard; the guard below sends guests to login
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

/**
 * Runs before every page change.
 * - requiresAuth pages: not logged in → login (and come back afterwards)
 * - guest pages (login, register...): already logged in → dashboard
 * - logged in with both account types but no mode chosen yet → choose-mode
 * - meta.roles: page is for other roles (e.g. a borrower opening /lender/offers) → dashboard
 */
router.beforeEach((to) => {
  const loggedIn = AuthService.check()
  const role = AuthService.user?.role

  if (to.matched.some((r) => r.meta.requiresAuth) && !loggedIn) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
  if (to.matched.some((r) => r.meta.guest) && loggedIn) {
    return { name: 'dashboard' }
  }
  if (loggedIn && !role && to.name !== 'choose-mode') {
    return { name: 'choose-mode', query: { redirect: to.fullPath } }
  }
  const allowed = to.meta.roles
  if (allowed && !allowed.includes(role)) {
    return { name: 'dashboard' }
  }
})

export default router
