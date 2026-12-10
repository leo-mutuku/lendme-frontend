<template>
  <div>
    <h1 class="auth-title mb-2">
      Create your account
    </h1>

    <v-form
      ref="form"
      @submit.prevent="submit"
    >
      <RoleSelector
        v-model="account.role"
        class="mb-6"
      />

      <v-row dense>
        <v-col
          cols="12"
          sm="6"
        >
          <label
            for="firstName"
            class="auth-label"
          >
            First name
          </label>
          <v-text-field
            id="firstName"
            v-model.trim="account.firstName"
            variant="outlined"
            density="comfortable"
            color="primary"
            class="mt-2 mb-2"
            placeholder="First name"
            autocomplete="given-name"
            :rules="[rules.required]"
          />
        </v-col>

        <v-col
          cols="12"
          sm="6"
        >
          <label
            for="lastName"
            class="auth-label"
          >
            Last name
          </label>
          <v-text-field
            id="lastName"
            v-model.trim="account.lastName"
            variant="outlined"
            density="comfortable"
            color="primary"
            class="mt-2 mb-2"
            placeholder="Last name"
            autocomplete="family-name"
            :rules="[rules.required]"
          />
        </v-col>
      </v-row>

      <v-row dense>
        <v-col
          cols="12"
          sm="6"
        >
          <label
            for="idNumber"
            class="auth-label"
          >ID number</label>
          <v-text-field
            id="idNumber"
            v-model.trim="account.idNumber"
            variant="outlined"
            density="comfortable"
            color="primary"
            class="mt-2 mb-2"
            placeholder="National ID number"
            inputmode="numeric"
            :rules="[rules.required, rules.idNumber]"
          />
        </v-col>

        <v-col
          cols="12"
          sm="6"
        >
          <label
            for="phoneNumber"
            class="auth-label"
          >Phone number</label>
          <v-text-field
            id="phoneNumber"
            v-model.trim="account.phoneNumber"
            variant="outlined"
            density="comfortable"
            color="primary"
            class="mt-2 mb-2"
            type="tel"
            placeholder="+254712345678"
            autocomplete="tel"
            inputmode="tel"
            :rules="[rules.required, rules.phone]"
          />
        </v-col>
      </v-row>

      <label
        for="email"
        class="auth-label"
      >Email</label>
      <v-text-field
        id="email"
        v-model.trim="account.email"
        variant="outlined"
        density="comfortable"
        color="primary"
        class="mt-2 mb-2"
        type="email"
        placeholder="you@example.com"
        autocomplete="email"
        :rules="[rules.required, rules.email]"
      />

      <v-row dense>
        <v-col
          cols="12"
          sm="6"
        >
          <label
            for="password"
            class="auth-label"
          >
            Password
          </label>
          <v-text-field
            id="password"
            v-model="account.password"
            variant="outlined"
            density="comfortable"
            color="primary"
            class="mt-2 mb-2"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Create password"
            autocomplete="new-password"
            :rules="[rules.required, rules.password]"
          >
            <template #append-inner>
              <button
                type="button"
                class="auth-inline-btn"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? 'Hide' : 'Show' }}
              </button>
            </template>
          </v-text-field>
        </v-col>
        <v-col
          cols="12"
          sm="6"
        >
          <label
            for="passwordConfirmation"
            class="auth-label"
          >Confirm password</label>
          <v-text-field
            id="passwordConfirmation"
            v-model="account.passwordConfirmation"
            variant="outlined"
            density="comfortable"
            color="primary"
            class="mt-2 mb-2"
            :type="showPassword ? 'text' : 'password'"
            placeholder="Repeat password"
            autocomplete="new-password"
            :rules="[rules.required, rules.matches]"
          />
        </v-col>
      </v-row>

      <v-checkbox
        v-model="account.terms"
        :rules="[rules.terms]"
        color="primary"
        density="compact"
        class="mb-4"
      >
        <template #label>
          <span class="text-body-2">I agree to the <a
            href="/terms"
            target="_blank"
            class="auth-link"
          >Terms of service</a> and
            <a
              href="/privacy"
              target="_blank"
              class="auth-link"
            >Privacy policy</a>.</span>
        </template>
      </v-checkbox>

      <v-btn
        type="submit"
        color="secondary"
        size="large"
        block
        :loading="loading"
        class="text-none font-weight-bold"
        elevation="0"
      >
        Create account
      </v-btn>
    </v-form>

    <GoogleAuthButton
      label="Sign up with Google"
      @click="auth.loginWithGoogle(account.role)"
    />

    <OtpVerificationDialog
      v-model="showOtp"
      :email="registeredEmail"
      @verified="onVerified"
    />

    <p class="text-body-2 text-on-surface-muted mt-6">
      Already have an account?
      <router-link
        :to="{ name: 'login' }"
        class="auth-link"
      >Log in →</router-link>
    </p>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import RoleSelector from '../components/RoleSelector.vue'
import GoogleAuthButton from '../components/GoogleAuthButton.vue'
import OtpVerificationDialog from '../components/OtpVerificationDialog.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const form = ref(null)
const showPassword = ref(false)

const account = reactive({
  role:'borrower',
  firstName: '',
  lastName: '',
  idNumber: '',
  phoneNumber: '',
  email: '',
  password: '',
  passwordConfirmation: '',
  terms: false,
})

const rules = {
  required: (v) => !!v || 'This field is required',
  email: (v) => /^\S+@\S+\.\S+$/.test(v) || 'Enter a valid email address',
  idNumber: (v) => /^\d{7,8}$/.test(v) || 'Enter a valid Kenyan ID number',
  phone: (v) => /^\+[1-9]\d{7,11}$/.test(v) || 'Use the international format, e.g. +254712345678',
  password: (v) =>
    (v.length >= 8 && /\d/.test(v) && /[^A-Za-z0-9]/.test(v)) ||
    'Use at least 8 characters, including a number and a symbol',
  matches: (v) => v === account.password || 'Passwords do not match',
  terms: (v) => v || 'You need to accept the terms to continue',
}


const loading = computed(() => auth.loading)

const showOtp = ref(false)
const registeredEmail = ref('')

const submit = async () => {
  const { valid } = await form.value.validate()
  if (!valid) return;

  const created = await auth.register(account)
  if (created) {
    registeredEmail.value = account.email
    showOtp.value = true
  }
}

// Verified: the store has already saved the tokens, so go to the app.
const onVerified = () => router.push({ name: 'dashboard' })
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