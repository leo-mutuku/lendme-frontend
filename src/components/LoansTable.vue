<template>
  <v-card
    class="loans-table"
    elevation="0"
    rounded="lg"
  >
    <v-data-table
      :headers="headers"
      :items="loans"
      :loading="loading"
      item-value="id"
      density="comfortable"
      hide-default-footer
      no-data-text="No loans yet"
    >
      <template #item.counterparty="{ item }">
        <div class="py-2">
          <div class="text-body-2 font-weight-bold text-on-surface">
            {{ item.counterparty }}
          </div>
          <div class="text-caption text-on-surface-muted">
            {{ item.id }} · {{ item.title }}
          </div>
        </div>
      </template>
      <template #item.principal="{ value }">
        {{ formatNumber(value) }}
      </template>
      <template #item.to_repay="{ value }">
        {{ formatNumber(value) }}
      </template>
      <template #item.next_payment_date="{ item }">
        <template v-if="item.status === 'repaid'">
          Fully repaid
        </template>
        <template v-else>
          <div class="text-body-2">
            {{ formatDate(item.next_payment_date) }}
          </div>
          <div
            class="text-caption"
            :class="item.status === 'overdue' ? 'text-warning' : 'text-on-surface-muted'"
          >
            {{ formatKES(item.next_payment_amount) }}{{ item.status === 'overdue' ? ' overdue' : '' }}
          </div>
        </template>
      </template>
      <template #item.status="{ value }">
        <StatusChip :status="value" />
      </template>
      <template #item.action="{ item }">
        <v-btn
          variant="text"
          size="small"
          color="primary"
          class="text-none font-weight-bold"
          append-icon="mdi-arrow-right"
          @click="$emit('action', item)"
        >
          {{ item.status === 'repaid' ? 'View' : actionLabel }}
        </v-btn>
      </template>
      <template #bottom>
        <div class="loans-table__footer text-caption text-on-surface-muted px-4 py-3">
          Showing {{ loans.length }} loan{{ loans.length === 1 ? '' : 's' }} · All amounts in KES
        </div>
      </template>
    </v-data-table>
  </v-card>
</template>

<script setup>
import { computed } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import { formatDate, formatKES, formatNumber } from '@/utils/format'

const props = defineProps({
  loans: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  counterpartyLabel: { type: String, default: 'Borrower' }, // "Lender" on the borrower dashboard
  principalLabel: { type: String, default: 'Lent (KES)' },
  actionLabel: { type: String, default: 'View' },
})

defineEmits(['action'])

const headers = computed(() => [
  { title: `${props.counterpartyLabel} / Loan`, key: 'counterparty', sortable: false },
  { title: props.principalLabel, key: 'principal' },
  { title: 'To repay (KES)', key: 'to_repay' },
  { title: 'Interest', key: 'interest', sortable: false },
  { title: 'Next payment', key: 'next_payment_date' },
  { title: 'Status', key: 'status', sortable: false },
  { title: 'Action', key: 'action', sortable: false, align: 'end' },
])
</script>


<style scoped>
.loans-table {
  border: 1px solid rgb(var(--v-theme-border-subtle));
  overflow: hidden;
}

.loans-table :deep(thead th) {
  background: rgb(var(--v-theme-background)) !important;
  font-size: 0.75rem !important;
  font-weight: 600 !important;
  color: rgb(var(--v-theme-on-surface-muted)) !important;
}

.loans-table__footer {
  background: rgb(var(--v-theme-background));
  border-top: 1px solid rgb(var(--v-theme-border-subtle));
}
</style>