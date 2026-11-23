import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toast } from 'vue3-toastify'

import client from '@/services'
import { apiBaseUrl } from '@/environments'
import AuthService from '@/modules/auth/AuthService'
import router from '@/router'
import { endpoints } from '@/stores/constants'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(AuthService.user)
  const token = ref(AuthService.token)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)

  function setSession(newToken, newUser) {
    AuthService.login(newToken, newUser)
    token.value = newToken
    user.value = newUser
  }

  async function login(credentials, redirect) {
    loading.value = true
    try {
      const { data } = await client.post(endpoints.login, credentials)
      setSession(data.token, data.user)
      toast.success(`Welcome back, ${data.user?.first_name ?? ''}`.trim())
      await router.replace(redirect || homeFor(data.user))
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      loading.value = false
    }
  }

  async function register(account) {
    const { data } = await client.post(endpoints.register, account)
    setSession(data.token, data.user)
    return data
  }

  async function forgotPassword(email) {
    const { data } = await client.post(endpoints.forgotPassword, { email })
    return data
  }

  function loginWithGoogle(role) {
    const query = role ? `?role=${encodeURIComponent(role)}` : ''
    window.location.href = `${apiBaseUrl}${endpoints.googleRedirect}${query}`
  }

  async function logout() {
    try {
      await client.post(endpoints.logout)
    } catch {
    }
    token.value = null
    user.value = null
    AuthService.logout()
  }

  function homeFor() {
    return '/'
  }

  return {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    register,
    forgotPassword,
    loginWithGoogle,
    logout,
    homeFor,
  }
})

export function errorMessage(error) {
  return error?.response?.data?.message || 'Something went wrong. Please try again.'
}

export function fieldErrors(error) {
  return error?.response?.status === 422 ? { ...error.response.data.errors } : {}
}
