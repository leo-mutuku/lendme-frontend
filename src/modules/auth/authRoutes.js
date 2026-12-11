import AuthLayout from '@/layouts/view/AuthLayout.vue'
import LoginView from './views/LoginView.vue'
import RegisterView from './views/RegisterView.vue'
import ForgotPasswordView from './views/ForgotPasswordView.vue'
import ChooseModeView from './views/ChooseModeView.vue'

export default [
  {
    path: '/auth',
    component: AuthLayout,
    meta: { guest: true },
    redirect: { name: 'login' },
    children: [
      {
        path: 'login',
        name: 'login',
        component: LoginView,
        meta: { title: 'Log in' },
      },
      {
        path: 'register',
        name: 'register',
        component: RegisterView,
        meta: { title: 'Create your account' },
      },
      {
        path: 'forgot-password',
        name: 'forgot-password',
        component: ForgotPasswordView,
        meta: { title: 'Reset your password' },
      },
    ],
  },
  {
    // after login, for accounts that are both borrower and lender
    path: '/choose-mode',
    component: AuthLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'choose-mode', component: ChooseModeView, meta: { title: 'How are you using LendMe today?' } },
    ],
  },
]
