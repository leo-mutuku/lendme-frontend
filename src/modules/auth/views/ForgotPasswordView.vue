<template>
  <div>
  
    <h1 class="auth-title mb-2">
      Let’s get you back in
    </h1>
    <p class="text-body-2 text-on-surface-muted mb-8">
      Enter the email linked to your account and we’ll send you a link to reset your password.
    </p>

    <v-alert
      v-if="errorMessage"
      type="error"
      variant="tonal"
      density="compact"
      class="mb-6"
    >
      {{ errorMessage }}
    </v-alert>

    <v-alert
      v-if="sent"
      type="success"
      variant="tonal"
      density="compact"
      class="mb-6"
    >
      If an account exists for <strong>{{ email }}</strong>, a reset link is on its way. It expires in 60 minutes.
    </v-alert>

    <v-form
      ref="form"
      @submit.prevent="submit"
    >
      <label
        for="email"
        class="auth-label"
      >Email</label>
      <v-text-field
        id="email"
        v-model.trim="email"
        type="email"
        placeholder="you@example.com"
        autocomplete="email"
        :rules="[rules.required, rules.email]"
        variant="outlined"
        density="comfortable"
        color="primary"
        class="mt-2 mb-2"
        @update:model-value="sent = false"
      />

      <v-btn
        type="submit"
        color="secondary"
        size="large"
        block
        :loading="loading"
        :disabled="loading || cooldown > 0"
        class="text-none font-weight-bold"
        elevation="0"
      >
        <template v-if="cooldown > 0">
          Resend available in {{ cooldown }}s
        </template>
        <template v-else>
          {{ sent ? 'Resend reset link' : 'Send reset link' }}
        </template>
      </v-btn>
    </v-form>

    <router-link
      :to="{ name: 'login' }"
      class="auth-link d-inline-block mt-6"
    >← Back to log in</router-link>

    <v-divider
      color="border-subtle"
      class="my-8 opacity-100"
    />

    <p class="text-body-2 font-weight-bold text-on-surface mb-1">
      Can’t access your email?
    </p>
    <p class="text-body-2 text-on-surface-muted">
      Contact <a
        href="mailto:support@lendme.co.ke"
        class="auth-link"
      >support@lendme.co.ke</a> and we’ll help verify your identity.
    </p>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'
import { useAuthStore, errorMessage as apiErrorMessage } from '@/stores/auth'

const auth = useAuthStore()

const form = ref(null)
const email = ref('')
const loading = ref(false)
const sent = ref(false)
const errorMessage = ref('')
const cooldown = ref(0)
let timer = null

const rules = {
  required: (v) => !!v || 'This field is required',
  email: (v) => /^\S+@\S+\.\S+$/.test(v) || 'Enter a valid email address',
}

function startCooldown(seconds = 60) {
  cooldown.value = seconds
  clearInterval(timer)
  timer = setInterval(() => {
    if (cooldown.value <= 1) {
      cooldown.value = 0
      clearInterval(timer)
    } else {
      cooldown.value--
    }
  }, 1000)
}

async function submit() {
  if (cooldown.value > 0) return
  errorMessage.value = ''
  const { valid } = await form.value.validate() 
  if (!valid) return

  loading.value = true
  try {
    await auth.forgotPassword(email.value)
    sent.value = true
    startCooldown(60)
  } catch (error) {
    errorMessage.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

onBeforeUnmount(() => {
  clearInterval(timer)
})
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
</style>