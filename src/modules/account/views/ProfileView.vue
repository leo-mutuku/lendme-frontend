<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Profile & settings</h1>
      <div class="text-body-2 text-on-surface-muted">Your details and how you use LendMe.</div>
    </div>

    <v-row>
      <v-col cols="12" md="5">
        <v-card class="panel pa-6 h-100" elevation="0" rounded="lg">
          <div class="text-subtitle-1 font-weight-bold mb-4">Your details</div>
          <div class="d-flex justify-space-between text-body-2 mb-2"><span class="text-on-surface-muted">Name</span><span>{{ user.first_name }} {{ user.last_name }}</span></div>
          <div class="d-flex justify-space-between text-body-2 mb-2"><span class="text-on-surface-muted">Email</span><span>{{ user.email }}</span></div>
          <div class="d-flex justify-space-between align-center text-body-2">
            <span class="text-on-surface-muted">Identity (KYC)</span>
            <v-chip size="small" :color="user.kycVerified ? 'success' : 'warning'" variant="tonal">
              {{ user.kycVerified ? 'Verified' : 'Not verified yet' }}
            </v-chip>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" md="7">
        <v-card class="panel pa-6 h-100" elevation="0" rounded="lg">
          <div class="text-subtitle-1 font-weight-bold mb-1">How you use LendMe</div>
          <p class="text-body-2 text-on-surface-muted mb-4">
            Turn on both to borrow and lend from one account. You pick one each time you log in,
            and can switch from the menu at the top right.
          </p>

          <div v-for="option in options" :key="option.type" class="d-flex align-center justify-space-between py-3 border-t">
            <div>
              <div class="text-body-1 font-weight-bold">{{ option.title }}</div>
              <div class="text-caption text-on-surface-muted">{{ blocked(option.type) ?? option.description }}</div>
            </div>
            <v-switch :model-value="has(option.type)" :disabled="!!blocked(option.type) || saving" :loading="saving"
                      color="primary" hide-details inset @update:model-value="(on) => toggle(option.type, on)" />
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const user = computed(() => auth.user)
const saving = ref(false)

const options = [
  { type: 'borrower', title: 'Borrow', description: 'Find offers, apply for loans and repay them.' },
  { type: 'lender', title: 'Lend', description: 'Publish offers and fund members’ requests.' },
]

const has = (type) => user.value.accountTypes.includes(type)

/** Why a switch can't be changed now, or null if it can. The backend checks the same rules. */
function blocked(type) {
  if (type === user.value.mode) return 'In use now. Switch mode before turning it off.'
  if (has(type) && user.value.accountTypes.length === 1) return 'You need to keep at least one.'
  if (type === 'lender' && !has(type) && !user.value.kycVerified) return 'Verify your identity (KYC) before you can lend.'
  return null
}

async function toggle(type, on) {
  saving.value = true
  await auth.setAccountType(type, on)
  saving.value = false
}
</script>
