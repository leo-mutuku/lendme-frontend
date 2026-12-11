<template>
  <div>
    <h1 class="auth-title mb-2">Hi {{ auth.user?.first_name }}, what are you doing today?</h1>
    <p class="text-body-2 text-on-surface-muted mb-6">
      Your account can borrow and lend. Pick one for this session; you can switch any time from the menu at the top right.
    </p>

    <RoleSelector v-model="mode" class="mb-6" />

    <v-btn block color="secondary" size="large" class="text-none font-weight-bold" elevation="0" :loading="saving" @click="next">
      Continue as {{ mode }}
    </v-btn>
    <v-btn block variant="text" class="text-none mt-2" @click="auth.logout()">Sign out</v-btn>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RoleSelector from '../components/RoleSelector.vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const mode = ref('borrower')
const saving = ref(false)

async function next() {
  saving.value = true
  const ok = await auth.chooseMode(mode.value)
  saving.value = false
  if (ok) router.replace(route.query.redirect || { name: 'dashboard' })
}
</script>

<style scoped>
.auth-title {
  font-size: 2rem;
  font-weight: 600;
  line-height: 1.25;
  color: rgb(var(--v-theme-on-surface));
}
</style>
