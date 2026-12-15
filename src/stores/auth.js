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

  /** Saves the tokens and user from an AuthResponse (login, verify-email or choose mode). */
  function setSession(data, workspace) {
    const sessionUser = toSessionUser(data.user, workspace)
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
      if (data.otpRequired === false) {          // demo account exempt from the code: already signed in
        const sessionUser = setSession(data.session)
        toast.success(`Welcome back, ${sessionUser.first_name}`)
        return { ok: true, signedIn: true }
      }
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

  /**
   * Act as a borrower or a lender: the backend swaps the tokens for ones in that mode.
   * Called after login (when the account is both) and from the topbar switcher.
   */
  async function chooseMode(mode) {
    try {
      const { data } = await client.post(endpoints.chooseMode, {
        mode: mode.toUpperCase(),
        refreshToken: AuthService.refreshToken,
      })
      setSession(data, mode)
      return true
    } catch (error) {
      toast.error(errorMessage(error))
      return false
    }
  }

  /** Workspaces are the user's account types, plus 'admin' for admins. Only borrower/lender change the token. */
  async function switchWorkspace(workspace) {
    if (workspace !== 'admin') return chooseMode(workspace)
    saveUser({ ...user.value, role: 'admin' })
    return true
  }

  /** Settings: turn borrowing or lending on or off. */
  async function setAccountType(type, on) {
    try {
      const request = on ? client.post(endpoints.accountType(type)) : client.delete(endpoints.accountType(type))
      const { data } = await request
      saveUser({ ...toSessionUser(data), role: user.value.role })
      toast.success(`${on ? 'Turned on' : 'Turned off'} ${type === 'lender' ? 'lending' : 'borrowing'}.`)
      return true
    } catch (error) {
      toast.error(errorMessage(error))
      return false
    }
  }

  function saveUser(sessionUser) {
    AuthService.setUser(sessionUser)
    user.value = sessionUser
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
    chooseMode,
    switchWorkspace,
    setAccountType,
    register,
    verifyEmail,
    resendVerification,
    forgotPassword,
    logout,
  }
})

/**
 * Turns the backend's UserSummary into the shape the layout and pages use:
 *   accountTypes  what the user may do: ['borrower'], ['lender'] or both
 *   mode          what the session acts as (from the token); null until chosen
 *   role          the workspace on screen: the mode, or 'admin'. null = must choose a mode first
 *
 * Admins start in the admin workspace and can switch to their account types.
 */
export function toSessionUser(user, workspace) {
  const isAdmin = user?.roles?.includes('ADMIN')
  const mode = user.mode?.toLowerCase() ?? null
  return {
    id: user.id,
    first_name: user.firstName,
    last_name: user.lastName,
    email: user.email,
    accountTypes: user.accountTypes.map((type) => type.toLowerCase()),
    mode,
    isAdmin,
    kycVerified: user.kycVerified,
    role: workspace ?? (isAdmin ? 'admin' : mode),
  }
}

/** The workspaces a user can switch between, e.g. ['borrower', 'lender', 'admin']. */
export function workspacesOf(user) {
  return [...(user?.accountTypes ?? []), ...(user?.isAdmin ? ['admin'] : [])]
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
