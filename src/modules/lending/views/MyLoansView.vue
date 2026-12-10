<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">My loans</h1>
      <div class="text-body-2 text-on-surface-muted">
        {{ asBorrower ? 'Money you borrowed and what you still owe.' : 'Money you lent and what is still to come back.' }}
      </div>
    </div>

    <v-card class="panel" elevation="0" rounded="lg">
      <v-data-table :headers="headers" :items="loans" :loading="loading" item-value="id" no-data-text="No loans yet">
        <template #[`item.counterparty`]="{ item }">
          <span class="font-weight-bold">{{ asBorrower ? item.lender.name : item.borrower.name }}</span>
        </template>
        <template #[`item.principal`]="{ value }">{{ formatKES(value) }}</template>
        <template #[`item.totalRepayable`]="{ value }">{{ formatKES(value) }}</template>
        <template #[`item.balance`]="{ value }"><strong>{{ formatKES(value) }}</strong></template>
        <template #[`item.dueDate`]="{ value }">{{ formatDate(value) }}</template>
        <template #[`item.status`]="{ value }"><StatusChip :status="value" /></template>
        <template #[`item.actions`]="{ item }">
          <v-btn size="small" variant="text" color="primary" class="text-none font-weight-bold" append-icon="mdi-arrow-right" @click="openDetails(item)">
            {{ asBorrower && ['ACTIVE', 'OVERDUE'].includes(item.status) ? 'Repay' : 'View' }}
          </v-btn>
        </template>
      </v-data-table>
    </v-card>

    <LoanDetailsDialog v-model="showDetails" :loan-id="selectedId" :user-id="userId" @changed="load" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import StatusChip from '@/components/StatusChip.vue'
import LoanDetailsDialog from '../components/LoanDetailsDialog.vue'
import loansApi from '../api/loansApi'
import { runAction } from '../runAction'
import AuthService from '@/modules/auth/AuthService'
import { formatDate, formatKES } from '@/utils/format'

// The same page serves borrowers and lenders; the route says which (meta.as).
const route = useRoute()
const asBorrower = computed(() => route.meta.as === 'borrower')
const userId = AuthService.user?.id

const headers = computed(() => [
  { title: asBorrower.value ? 'Lender' : 'Borrower', key: 'counterparty', sortable: false },
  { title: 'Principal', key: 'principal' },
  { title: 'Total to repay', key: 'totalRepayable' },
  { title: 'Balance', key: 'balance' },
  { title: 'Due', key: 'dueDate' },
  { title: 'Status', key: 'status' },
  { title: '', key: 'actions', sortable: false, align: 'end' },
])

const allLoans = ref([])
const loading = ref(false)
const showDetails = ref(false)
const selectedId = ref(null)

const loans = computed(() => allLoans.value.filter((loan) =>
  asBorrower.value ? loan.borrower.id === userId : loan.lender.id === userId))

async function load() {
  loading.value = true
  allLoans.value = (await runAction(() => loansApi.mine())) ?? []
  loading.value = false
}

function openDetails(loan) {
  selectedId.value = loan.id
  showDetails.value = true
}

onMounted(load)
</script>
