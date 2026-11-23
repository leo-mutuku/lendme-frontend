<template>
  <div>
    <p class="auth-overline mb-2">Start something good</p>
    <h1 class="auth-title mb-2">Create your account</h1>
    <p class="text-body-2 text-on-surface-muted mb-8">One account, two roles. Join a community built on trust.</p>

    <v-alert v-if="errorMessage" type="error" variant="tonal" density="compact" class="mb-6" closable @click:close="errorMessage = ''">
      {{ errorMessage }}
    </v-alert>

    <v-form ref="form" @submit.prevent="submit">
      <RoleSelector v-model="account.role" class="mb-6" />

      <v-row dense>
        <v-col cols="12" sm="6">
          <label for="first_name" class="auth-label">First name</label>
          <v-text-field id="first_name" v-model.trim="account.first_name" v-bind="fieldProps" placeholder="First name"
            autocomplete="given-name" :rules="[rules.required]" :error-messages="fieldError('first_name')" @update:model-value="clearError('first_name')" />
        </v-col>
        <v-col cols="12" sm="6">
          <label for="last_name" class="auth-label">Last name</label>
          <v-text-field id="last_name" v-model.trim="account.last_name" v-bind="fieldProps" placeholder="Last name"
            autocomplete="family-name" :rules="[rules.required]" :error-messages="fieldError('last_name')" @update:model-value="clearError('last_name')" />
        </v-col>
      </v-row>

      <label for="id_number" class="auth-label">ID number</label>
      <v-text-field id="id_number" v-model.trim="account.id_number" v-bind="fieldProps" placeholder="Enter your Kenyan national ID number"
        inputmode="numeric" :rules="[rules.required, rules.idNumber]" :error-messages="fieldError('id_number')" @update:model-value="clearError('id_number')" />

      <label for="email" class="auth-label">Email</label>
      <v-text-field id="email" v-model.trim="account.email" v-bind="fieldProps" type="email" placeholder="you@example.com"
        autocomplete="email" :rules="[rules.required, rules.email]" :error-messages="fieldError('email')" @update:model-value="clearError('email')" />

      <v-row dense>
        <v-col cols="12" sm="6">
          <label for="password" class="auth-label">Password</label>
          <v-text-field id="password" v-model="account.password" v-bind="fieldProps" :type="showPassword ? 'text' : 'password'"
            placeholder="Create password" autocomplete="new-password" :rules="[rules.required, rules.password]"
            :error-messages="fieldError('password')" @update:model-value="clearError('password')">
            <template #append-inner>
              <button type="button" class="auth-inline-btn" @click="showPassword = !showPassword">
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </template>
          </v-text-field>
        </v-col>
        <v-col cols="12" sm="6">
          <label for="password_confirmation" class="auth-label">Confirm password</label>
          <v-text-field id="password_confirmation" v-model="account.password_confirmation" v-bind="fieldProps"
            :type="showPassword ? 'text' : 'password'" placeholder="Repeat password" autocomplete="new-password"
            :rules="[rules.required, rules.matches]" />
        </v-col>
      </v-row>

      <v-checkbox v-model="account.terms" :rules="[rules.terms]" color="primary" density="compact" class="mb-4">
        <template #label>
          <span class="text-body-2">I agree to the <a href="/terms" target="_blank" class="auth-link">Terms of service</a> and
            <a href="/privacy" target="_blank" class="auth-link">Privacy policy</a>.</span>
        </template>
      </v-checkbox>

      <v-btn type="submit" color="secondary" size="large" block :loading="loading" class="text-none font-weight-bold" elevation="0">
        Create account
      </v-btn>
    </v-form>

    <GoogleAuthButton label="Sign up with Google" @click="auth.loginWithGoogle(account.role)" />

    <p class="text-body-2 text-on-surface-muted mt-6">
      Already have an account?
      <router-link :to="{ name: 'login' }" class="auth-link">Log in →</router-link>
    </p>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'
import { useAuthStore, errorMessage as apiErrorMessage, fieldErrors } from '@/stores/auth'
import RoleSelector from '../components/RoleSelector.vue'
import GoogleAuthButton from '../components/GoogleAuthButton.vue'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()

const form = ref(null)
const loading = ref(false)
const showPassword = ref(false)
const errorMessage = ref('')
const serverErrors = ref({})

const account = reactive({
  role: route.query.role === 'lender' ? 'lender' : 'borrower',
  first_name: '',
  last_name: '',
  id_number: '',
  email: '',
  password: '',
  password_confirmation: '',
  terms: false,
})

const rules = {
  required: (v) => !!v || 'This field is required',
  email: (v) => /^\S+@\S+\.\S+$/.test(v) || 'Enter a valid email address',
  idNumber: (v) => /^\d{7,8}$/.test(v) || 'Enter a valid Kenyan ID number',
  password: (v) =>
    (v.length >= 8 && /\d/.test(v) && /[^A-Za-z0-9]/.test(v)) ||
    'Use at least 8 characters, including a number and a symbol',
  matches: (v) => v === account.password || 'Passwords do not match',
  terms: (v) => v || 'You need to accept the terms to continue',
}

const fieldError = (field) => serverErrors.value[field] || []
const clearError = (field) => delete serverErrors.value[field]

async function submit() {
  errorMessage.value = ''
  serverErrors.value = {}
  const { valid } = await form.value.validate()
  if (!valid) return

  loading.value = true
  try {
    const { user } = await auth.register(account)
    toast.success('Your LendMe account is ready')
    router.replace(auth.homeFor(user))
  } catch (error) {
    serverErrors.value = fieldErrors(error)
    if (!Object.keys(serverErrors.value).length) errorMessage.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

const fieldProps = { variant: 'outlined', density: 'comfortable', color: 'primary', class: 'mt-2 mb-2' }
</script>

<style scoped>
.auth-overline {
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: rgb(var(--v-theme-primary));
}

.auth-title {
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.25;
  color: rgb(var(--v-theme-on-surface));
}

.auth-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.auth-link {
  font-weight: 600;
  color: rgb(var(--v-theme-primary));
  text-decoration: none;
}

.auth-link:hover {
  text-decoration: underline;
}

.auth-inline-btn {
  background: none;
  border: 0;
  padding: 0 4px;
  cursor: pointer;
  font-size: 0.75rem;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
}
</style>