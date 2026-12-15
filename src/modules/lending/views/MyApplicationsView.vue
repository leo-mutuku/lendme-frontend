<template>
  <div>
    <div class="d-flex flex-wrap align-start justify-space-between ga-4 mb-6">
      <div>
        <h1 class="page-title mb-1">My applications</h1>
        <div class="text-body-2 text-on-surface-muted">You can withdraw a request until the lender starts reviewing it.</div>
      </div>
      <v-btn color="secondary" class="text-none font-weight-bold" elevation="0" :to="{ name: 'borrower.offers' }">Find offers</v-btn>
    </div>

    <v-card class="panel" elevation="0" rounded="lg">
      <v-data-table :headers="headers" :items="applications" :loading="loading" item-value="id" no-data-text="You haven't applied yet">
        <template #[`item.offer`]="{ item }">
          <div class="py-2">
            <div class="font-weight-bold">{{ item.offer.title }}</div>
            <div class="text-caption text-on-surface-muted">{{ item.lender.name }}</div>
          </div>
        </template>
        <template #[`item.amount`]="{ item }">
          <div>{{ formatKES(item.amount) }} for {{ item.termMonths }} months</div>
          <div class="text-caption text-on-surface-muted">Repay {{ formatKES(item.totalRepayable) }} ({{ item.interestRatePercent }}%)</div>
        </template>
        <template #[`item.submittedOn`]="{ value }">{{ formatDate(value) }}</template>
        <template #[`item.status`]="{ item }">
          <StatusChip :status="item.status" />
          <div v-if="item.rejectionReason" class="text-caption text-on-surface-muted mt-1">{{ item.rejectionReason }}</div>
        </template>
        <template #[`item.actions`]="{ item }">
          <v-btn v-if="item.status === 'SUBMITTED'" size="small" variant="text" color="error" class="text-none" @click="withdraw(item)">Withdraw</v-btn>
          <v-btn v-if="item.loanId" size="small" variant="text" color="primary" class="text-none" :to="{ name: 'borrower.loans' }">View loan</v-btn>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import applicationsApi from '../api/applicationsApi'
import { runAction } from '../runAction'
import { formatDate, formatKES } from '@/utils/format'

const headers = [
  { title: 'Offer', key: 'offer', sortable: false },
  { title: 'Request', key: 'amount' },
  { title: 'Submitted', key: 'submittedOn' },
  { title: 'Status', key: 'status' },
  { title: '', key: 'actions', sortable: false, align: 'end' },
]

const applications = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  applications.value = (await runAction(() => applicationsApi.mine())) ?? []
  loading.value = false
}

async function withdraw(item) {
  if (!confirm(`Withdraw your request for ${formatKES(item.amount)}?`)) return
  if (await runAction(() => applicationsApi.withdraw(item.id), 'Application withdrawn')) load()
}

onMounted(load)
</script>
