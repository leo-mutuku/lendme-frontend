<template>
  <v-dialog
    v-model="open"
    max-width="460"
    persistent
  >
    <v-card
      class="pa-6 pa-sm-8"
      rounded="lg"
    >
      <div class="d-flex align-start justify-space-between mb-6">
        <v-avatar
          color="primary-tint"
          rounded="lg"
          size="48"
        >
          <v-icon
            icon="mdi-email-check-outline"
            color="primary"
          />
        </v-avatar>
        <v-btn
          icon="mdi-close"
          variant="text"
          size="small"
          aria-label="Close"
          @click="open = false"
        />
      </div>

      <h2 class="otp-title mb-2">
        Verify your email
      </h2>
      <p class="text-body-2 text-on-surface-muted mb-6">
        We sent a 6-digit code to <strong>{{ email }}</strong>. It expires in 10 minutes.
      </p>

      <v-form @submit.prevent="submit">
        <v-otp-input
          v-model="otp"
          length="6"
          type="number"
          variant="outlined"
          color="primary"
          :disabled="verifying"
          class="mb-6"
          @finish="submit"
        />

        <v-btn
          type="submit"
          color="secondary"
          size="large"
          block
          :loading="verifying"
          :disabled="otp.length !== 6"
          class="text-none font-weight-bold"
          elevation="0"
        >
          Verify email
        </v-btn>
      </v-form>

      <p class="text-body-2 text-on-surface-muted mt-6 mb-0">
        Didn’t get it?
        <button
          type="button"
          class="otp-inline-btn"
          :disabled="cooldown > 0 || resending"
          @click="resend"
        >
          {{ cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code' }}
        </button>
      </p>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  email: { type: String, required: true },
})
const emit = defineEmits(['verified'])
const open = defineModel({ type: Boolean, default: false })

const RESEND_COOLDOWN_SECONDS = 60 // matches lendme.security.otp.resend-cooldown

const auth = useAuthStore()
const otp = ref('')
const verifying = ref(false)
const resending = ref(false)
const cooldown = ref(0)
let timer = null

function startCooldown() {
  clearInterval(timer)
  cooldown.value = RESEND_COOLDOWN_SECONDS
  timer = setInterval(() => {
    cooldown.value -= 1
    if (cooldown.value <= 0) clearInterval(timer)
  }, 1000)
}

async function submit() {
  if (otp.value.length !== 6 || verifying.value) return
  verifying.value = true
  const ok = await auth.verifyEmail(props.email, otp.value)
  verifying.value = false

  if (ok) {
    open.value = false
    emit('verified')
  } else {
    otp.value = ''
  }
}

async function resend() {
  resending.value = true
  const ok = await auth.resendVerification(props.email)
  resending.value = false
  if (ok) {
    otp.value = ''
    startCooldown()
  }
}

watch(open, (isOpen) => {
  if (isOpen) {
    otp.value = ''
    startCooldown()
  } else {
    clearInterval(timer)
  }
}, { immediate: true })

onBeforeUnmount(() => clearInterval(timer))
</script>

<style scoped>
.otp-title {
  font-size: 1.5rem;
  font-weight: 600;
  line-height: 1.3;
  color: rgb(var(--v-theme-on-surface));
}

.otp-inline-btn {
  background: none;
  border: 0;
  padding: 0 4px;
  cursor: pointer;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
}

.otp-inline-btn:disabled {
  cursor: default;
  opacity: 0.6;
}
</style>
