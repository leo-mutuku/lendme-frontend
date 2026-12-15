<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Transactions</h1>
      <div class="text-body-2 text-on-surface-muted">{{ subtitle }} Payments are simulated; no real money moves.</div>
    </div>

    <v-row class="mb-2">
      <v-col v-for="card in cards" :key="card.label" cols="12" sm="6">
        <v-card class="panel pa-5" elevation="0" rounded="lg">
          <div class="text-caption text-on-surface-muted">{{ card.label }}</div>
          <div class="text-h6 font-weight-bold" :class="card.color">{{ formatKES(card.value) }}</div>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="panel" elevation="0" rounded="lg">
      <v-data-table :headers="headers" :items="transactions" :loading="loading" item-value="id" no-data-text="No transactions yet">
        <template #[`item.date`]="{ value }">{{ formatDate(value) }}</template>
        <template #[`item.type`]="{ value }">
          <v-chip size="small" variant="tonal" :color="value === 'REPAYMENT' ? 'primary' : 'secondary'">
            {{ value === 'REPAYMENT' ? 'Repayment' : 'Loan paid out' }}
          </v-chip>
        </template>
        <template #[`item.details`]="{ item }">
          <span v-if="isAdmin">{{ item.from }} → {{ item.to }}</span>
          <span v-else>{{ item.direction === 'IN' ? `From ${item.from}` : `To ${item.to}` }}</span>
        </template>
        <template #[`item.receipt`]="{ value }"><span class="text-no-wrap">{{ describeReceipt(value) }}</span></template>
        <template #[`item.amount`]="{ item }">
          <strong v-if="isAdmin">{{ formatKES(item.amount) }}</strong>
          <strong v-else :class="item.direction === 'IN' ? 'text-success' : 'text-error'">
            {{ item.direction === 'IN' ? '+' : '−' }} {{ formatKES(item.amount) }}
          </strong>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import transactionsApi from '../api/transactionsApi'
import { runAction } from '../runAction'
import { describeReceipt } from '../payment'
import { formatDate, formatKES } from '@/utils/format'

// One page for members (their own, in the current mode) and admins (all, route meta.scope = 'all').
const route = useRoute()
const isAdmin = computed(() => route.meta.scope === 'all')

const headers = [
  { title: 'Date', key: 'date' },
  { title: 'Type', key: 'type' },
  { title: 'Details', key: 'details', sortable: false },
  { title: 'Receipt', key: 'receipt', sortable: false },
  { title: 'Amount', key: 'amount', align: 'end' },
]

const transactions = ref([])
const loading = ref(false)

const sum = (list) => list.reduce((total, t) => total + Number(t.amount), 0)
const ofType = (type) => transactions.value.filter((t) => t.type === type)
const going = (direction) => transactions.value.filter((t) => t.direction === direction)

const subtitle = computed(() => (isAdmin.value
  ? 'Every loan paid out and every repayment on LendMe.'
  : 'Money paid out to or by you, and repayments.'))

const cards = computed(() => (isAdmin.value
  ? [
      { label: 'Total lent', value: sum(ofType('DISBURSEMENT')), color: 'text-on-surface' },
      { label: 'Total repaid', value: sum(ofType('REPAYMENT')), color: 'text-on-surface' },
    ]
  : [
      { label: 'Money in', value: sum(going('IN')), color: 'text-success' },
      { label: 'Money out', value: sum(going('OUT')), color: 'text-error' },
    ]))

async function load() {
  loading.value = true
  const api = isAdmin.value ? transactionsApi.all : transactionsApi.mine
  transactions.value = (await runAction(() => api())) ?? []
  loading.value = false
}

onMounted(load)
</script>
