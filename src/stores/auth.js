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
      const payload = {
        identifier: credentials.login,
        password: credentials.password,
      }
      const { data } = await client.post(endpoints.login, payload)
      setSession(data.accessToken, { id: data.userId })
      toast.success('Welcome back!')
     // await router.replace(redirect || homeFor())
      return { ok: true }
    } catch (error) {
      toast.error(errorMessage(error))
      // e.g. 'EMAIL_NOT_VERIFIED', 'INVALID_CREDENTIALS', 'ACCOUNT_LOCKED' (backend ApiError.code)
      return { ok: false, code: error?.response?.data?.code }
    } finally {
      loading.value = false
    }
  }

  async function register(account) {
    loading.value = true
    try {
      const payload = {
        firstName: account.firstName,
        lastName: account.lastName,
        idNumber: account.idNumber,
        accountType: account.role.toUpperCase(), // 'borrower' → 'BORROWER' (Java enum names are case-sensitive)
        phoneNumber: account.phoneNumber,
        email: account.email,
        password: account.password,
      }
      
      const { data } = await client.post(endpoints.register, payload)
      toast.success(data.message)
      return true
    } catch (error) {
      toast.error(errorMessage(error))
      return false
    } finally {
      loading.value = false
    }
  }

  async function verifyEmail(email, otp) {
    try {
      const { data } = await client.post(endpoints.verifyEmail, { email, otp })
      setSession(data.accessToken, { id: data.userId, email })
      toast.success('Email verified. Welcome to LendMe!')
      return true
    } catch (error) {
      toast.error(errorMessage(error))
      return false
    }
  }

  async function resendVerification(email) {
    try {
      const { data } = await client.post(endpoints.resendVerification, { email })
      toast.info(data.message)
      return true
    } catch (error) {
      toast.error(errorMessage(error))
      return false
    }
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
    verifyEmail,
    resendVerification,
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
