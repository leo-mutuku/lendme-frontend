<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Loans</h1>
      <div class="text-body-2 text-on-surface-muted">Admin tools for loans.</div>
    </div>

    <v-card class="panel pa-6" elevation="0" rounded="lg" max-width="640">
      <div class="text-subtitle-1 font-weight-bold mb-1">Daily status check</div>
      <p class="text-body-2 text-on-surface-muted mb-4">
        Runs every night at 00:05: active loans past their due date become <strong>overdue</strong>, and loans still
        overdue 30 days after the due date become <strong>defaulted</strong>. Borrowers and lenders are emailed.
        Run it now, or for a future date to demonstrate it.
      </p>
      <div class="d-flex ga-2 align-start">
        <v-text-field v-model="date" type="date" label="Check as of" variant="outlined" density="compact" hide-details />
        <v-btn color="primary" class="text-none" elevation="0" height="40" :loading="running" @click="run">Run check</v-btn>
      </div>
      <v-alert v-if="result" type="success" variant="tonal" class="mt-4">
        {{ result.loansChanged }} loan{{ result.loansChanged === 1 ? '' : 's' }} changed status as of {{ formatDate(result.date) }}.
      </v-alert>
    </v-card>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import loansApi from '../api/loansApi'
import { runAction } from '../runAction'
import { formatDate } from '@/utils/format'

const date = ref(new Date().toISOString().slice(0, 10))
const running = ref(false)
const result = ref(null)

async function run() {
  running.value = true
  result.value = await runAction(() => loansApi.runStatusCheck(date.value || undefined))
  running.value = false
}
</script>
