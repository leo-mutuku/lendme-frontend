<template>
  <component
    :is="dashboard"
    v-if="dashboard"
  />

  <v-alert
    v-else
    type="warning"
    variant="tonal"
    title="We couldn’t load your dashboard"
  >
    Your account has no role assigned. Please sign out and back in, or contact support.
  </v-alert>
</template>

<script setup>
import { defineAsyncComponent } from 'vue'
import { useAuthStore } from '@/stores/auth'

// Each role gets its own dashboard; only the one needed is downloaded.
const dashboards = {
  admin: defineAsyncComponent(() => import('@/modules/admin/views/AdminDashboard.vue')),
  lender: defineAsyncComponent(() => import('@/modules/lender/views/LenderDashboard.vue')),
  borrower: defineAsyncComponent(() => import('@/modules/borrower/views/BorrowerDashboard.vue')),
}

const role = useAuthStore().user?.role
const dashboard = dashboards[role]
</script>

