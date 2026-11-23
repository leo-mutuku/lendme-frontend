
<template>
  <div>
    <h1 class="auth-title mb-6">Welcome back</h1>

    <v-form ref="form" @submit.prevent="submit">
      <label for="login" class="auth-label">Email or phone number</label>
      <v-text-field
        id="login"
        v-model.trim="credentials.login"
        :rules="[rules.required, rules.login]"
        placeholder="you@example.com or +254..."
        autocomplete="username"
        variant="outlined"
        density="comfortable"
        color="primary"
        class="mt-2 mb-2"
      />

      <label for="password" class="auth-label">Password</label>
      <v-text-field
        id="password"
        v-model="credentials.password"
        :rules="[rules.required]"
        :type="showPassword ? 'text' : 'password'"
        placeholder="Enter your password"
        autocomplete="current-password"
        variant="outlined"
        density="comfortable"
        color="primary"
        class="mt-2"
      >
        <template #append-inner>
          <button type="button"
           class="auth-inline-btn"
            @click="showPassword = !showPassword">
            {{ showPassword ? 'Hide' : 'Show' }}
          </button>
        </template>
      </v-text-field>

      <div class="d-flex align-center justify-space-between mb-6">
        <v-checkbox v-model="credentials.remember" 
        label="Keep me signed in" 
        density="compact" 
        color="primary" 
        hide-details 
        />
        <router-link :to="{ name: 'auth.forgot-password' }" 
        class="auth-link">
        Forgot password?
      </router-link>
      </div>

      <v-btn type="submit"
      color="secondary"
      size="large"
      block
      :loading="auth.loading"
      class="text-none font-weight-bold"
      elevation="0">
        Log in
        <template #loader>
          <v-progress-circular indeterminate size="20" width="2" class="mr-2" />
          Logging in…
        </template>
      </v-btn>
    </v-form>

    <GoogleAuthButton @click="auth.loginWithGoogle()" />

    <p class="text-body-2 text-on-surface-muted mt-6">
      New to LendMe?
      <router-link :to="{ name: 'auth.register' }"
       class="auth-link">Create an account
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import GoogleAuthButton from '../components/GoogleAuthButton.vue'

const auth = useAuthStore()
const route = useRoute()

const form = ref(null)
const showPassword = ref(false)

const credentials = reactive({
  login: '',
  password: '',
  remember: false,
})

const rules = {
  required: (v) => !!v || 'This field is required',
  login: (v) =>
    /^\S+@\S+\.\S+$/.test(v) || /^\+?\d{9,13}$/.test(v) || 'Enter a valid email or phone number',
}

async function submit() {
  const { valid } = await form.value.validate()
  if (!valid) return

  await auth.login(credentials, route.query.redirect)
}
</script>

<style scoped>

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