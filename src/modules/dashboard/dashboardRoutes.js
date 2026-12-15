import DashboardLayout from '@/layouts/view/DashboardLayout.vue'

// meta.roles = who may open the page. No roles = any logged-in user.
export default [
  {
    path: '/',
    component: DashboardLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', redirect: '/dashboard' },
      { path: 'dashboard', name: 'dashboard', component: () => import('./views/DashboardView.vue'), meta: { title: 'Overview' } },

      // Shared
      { path: 'transactions', name: 'transactions', component: () => import('@/modules/lending/views/TransactionsView.vue'), meta: { title: 'Transactions', roles: ['lender', 'borrower'] } },
      { path: 'profile', name: 'profile', component: () => import('@/modules/account/views/ProfileView.vue'), meta: { title: 'Profile & settings' } },
      { path: 'help', name: 'help', component: () => import('@/modules/help/views/HelpView.vue'), meta: { title: 'Help & support' } },

      // Lender
      { path: 'lender/loans', name: 'lender.loans', component: () => import('@/modules/lending/views/MyLoansView.vue'), meta: { title: 'My loans', roles: ['lender'], as: 'lender' } },
      { path: 'lender/offers', name: 'lender.offers', component: () => import('@/modules/lending/views/LenderOffersView.vue'), meta: { title: 'Offers', roles: ['lender'] } },
      { path: 'lender/requests', name: 'lender.requests', component: () => import('@/modules/lending/views/ReviewRequestsView.vue'), meta: { title: 'Review requests', roles: ['lender'] } },
      { path: 'lender/members', name: 'lender.members', component: () => import('@/modules/lending/views/LenderMembersView.vue'), meta: { title: 'Members', roles: ['lender'] } },

      // Borrower
      { path: 'borrower/loans', name: 'borrower.loans', component: () => import('@/modules/lending/views/MyLoansView.vue'), meta: { title: 'My loans', roles: ['borrower'], as: 'borrower' } },
      { path: 'borrower/offers', name: 'borrower.offers', component: () => import('@/modules/lending/views/FindOffersView.vue'), meta: { title: 'Find offers', roles: ['borrower'] } },
      { path: 'borrower/applications', name: 'borrower.applications', component: () => import('@/modules/lending/views/MyApplicationsView.vue'), meta: { title: 'My applications', roles: ['borrower'] } },

      // Admin
      { path: 'admin/members', name: 'admin.members', component: () => import('@/modules/admin/views/MembersView.vue'), meta: { title: 'Members', roles: ['admin'] } },
      { path: 'admin/verifications', name: 'admin.verifications', component: () => import('@/modules/admin/views/MembersView.vue'), meta: { title: 'Verifications', roles: ['admin'], status: 'KYC_PENDING' } },
      { path: 'admin/loans', name: 'admin.loans', component: () => import('@/modules/lending/views/AdminLoansView.vue'), meta: { title: 'Loans', roles: ['admin'] } },
      { path: 'admin/transactions', name: 'admin.transactions', component: () => import('@/modules/lending/views/TransactionsView.vue'), meta: { title: 'Transactions', roles: ['admin'], scope: 'all' } },
      { path: 'admin/reports', name: 'admin.reports', component: () => import('@/modules/admin/views/ReportsView.vue'), meta: { title: 'Reports', roles: ['admin'] } },
      { path: 'admin/settings', name: 'admin.settings', component: () => import('@/modules/admin/views/SettingsView.vue'), meta: { title: 'Settings', roles: ['admin'] } },
    ],
  },
]