import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toast } from 'vue3-toastify'

import client from '@/services'
import AuthService from '@/modules/auth/AuthService'
import { endpoints } from '@/stores/constants'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(AuthService.user)
  const token = ref(AuthService.token)
  const loading = ref(false)

  const isAuthenticated = computed(() => !!token.value)

  /** Saves the tokens and user from an AuthResponse (login or verify-email). */
  function setSession(data) {
    const sessionUser = toSessionUser(data.user)
    AuthService.startSession(data.accessToken, data.refreshToken, sessionUser)
    token.value = data.accessToken
    user.value = sessionUser
    return sessionUser
  }

  /**
   * Login step 1: checks the password; the backend then emails a login code.
   * Returns { ok, sentTo } so the view can open the code dialog, or { ok: false, code } on error,
   * e.g. code 'EMAIL_NOT_VERIFIED', 'INVALID_CREDENTIALS' or 'ACCOUNT_LOCKED' (backend ApiError.code).
   */
  async function login(credentials) {
    loading.value = true
    try {
      const payload = {
        identifier: credentials.login,
        password: credentials.password,
      }
      const { data } = await client.post(endpoints.login, payload)
      toast.info(data.message)
      return { ok: true, sentTo: data.sentTo }
    } catch (error) {
      toast.error(errorMessage(error))
      return { ok: false, code: error?.response?.data?.code }
    } finally {
      loading.value = false
    }
  }

  /** Login step 2: the emailed code; on success the session starts. */
  async function verifyLogin(identifier, otp) {
    try {
      const { data } = await client.post(endpoints.verifyLogin, { identifier, otp })
      const sessionUser = setSession(data)
      toast.success(`Welcome back, ${sessionUser.first_name}`)
      return true
    } catch (error) {
      toast.error(errorMessage(error))
      return false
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
      return { ok: true, errors: {} }
    } catch (error) {
      toast.error(errorMessage(error))
      return { ok: false, errors: fieldErrors(error) }
    } finally {
      loading.value = false
    }
  }

  async function verifyEmail(email, otp) {
    try {
      const { data } = await client.post(endpoints.verifyEmail, { email, otp })
      setSession(data)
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

  /** Revokes the refresh token on the server, then forgets the session on this device. */
  async function logout() {
    try {
      if (AuthService.refreshToken) {
        await client.post(endpoints.logout, { refreshToken: AuthService.refreshToken })
      }
    } catch {
      // still log out locally if the server call fails (e.g. offline)
    }
    token.value = null
    user.value = null
    AuthService.endSession()
  }

  return {
    user,
    token,
    loading,
    isAuthenticated,
    login,
    verifyLogin,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    logout,
  }
})

/**
 * Turns the backend's UserSummary into the shape the layout and dashboards use:
 * { id, first_name, last_name, email, role: 'admin' | 'lender' | 'borrower' }.
 * ADMIN is a permission (roles), borrower/lender is the account type.
 */
export function toSessionUser(user) {
  const isAdmin = user?.roles?.includes('ADMIN')
  return {
    id: user.id,
    first_name: user.firstName,
    last_name: user.lastName,
    email: user.email,
    role: isAdmin ? 'admin' : user.accountType?.toLowerCase(),
  }
}

export function errorMessage(error) {
  return error?.response?.data?.message || 'Something went wrong. Please try again.'
}

/**
 * Backend validation errors (400 VALIDATION_FAILED) as { field: message },
 * e.g. { idNumber: 'must be a valid Kenyan ID number' }, for :error-messages on inputs.
 */
export function fieldErrors(error) {
  const violations = error?.response?.data?.fieldErrors ?? []
  return Object.fromEntries(violations.map(({ field, message }) => [field, message]))
}
