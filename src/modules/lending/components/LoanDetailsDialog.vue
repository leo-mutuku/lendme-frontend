<template>
  <v-dialog v-model="open" max-width="560">
    <v-card class="pa-6" rounded="lg">
      <v-progress-linear v-if="!loan" indeterminate color="primary" />
      <template v-else>
        <div class="d-flex align-start justify-space-between mb-4">
          <div>
            <h2 class="text-h6 font-weight-bold">{{ isBorrower ? `Loan from ${loan.lender.name}` : `Loan to ${loan.borrower.name}` }}</h2>
            <div class="text-body-2 text-on-surface-muted">Due {{ formatDate(loan.dueDate) }}</div>
          </div>
          <StatusChip :status="loan.status" />
        </div>

        <div class="d-flex justify-space-between text-body-2 mb-1"><span>Principal</span><span>{{ formatKES(loan.principal) }}</span></div>
        <div class="d-flex justify-space-between text-body-2 mb-1"><span>Interest ({{ loan.interestRatePercent }}% flat)</span><span>{{ formatKES(loan.interestAmount) }}</span></div>
        <div class="d-flex justify-space-between text-body-2 mb-3"><span>Total to repay</span><span>{{ formatKES(loan.totalRepayable) }}</span></div>
        <v-progress-linear :model-value="percentRepaid" color="primary" height="8" rounded class="mb-1" />
        <div class="d-flex justify-space-between text-caption text-on-surface-muted mb-5">
          <span>{{ percentRepaid }}% repaid</span><span>Balance <strong>{{ formatKES(loan.balance) }}</strong></span>
        </div>

        <div class="text-subtitle-2 font-weight-bold mb-2">Repayments</div>
        <div v-if="!loan.repayments.length" class="text-body-2 text-on-surface-muted mb-4">None yet.</div>
        <div v-for="r in loan.repayments" :key="r.id" class="d-flex justify-space-between text-body-2 mb-1">
          <span>{{ formatDate(r.paidOn) }}</span><span>{{ formatKES(r.amount) }}</span>
        </div>

        <v-form v-if="canRepay" class="d-flex ga-2 align-start mt-5" @submit.prevent="repay">
          <v-text-field v-model.number="amount" type="number" label="Amount to repay (KES)" variant="outlined" density="compact"
                        :rules="[(v) => (v > 0 && v <= loan.balance) || `Between 1 and ${formatKES(loan.balance)}`]" />
          <v-btn type="submit" color="secondary" class="text-none font-weight-bold" elevation="0" height="40" :loading="paying">Repay</v-btn>
        </v-form>

        <div class="d-flex justify-end mt-4">
          <v-btn variant="text" class="text-none" @click="open = false">Close</v-btn>
        </div>
      </template>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import loansApi from '../api/loansApi'
import { runAction } from '../runAction'
import { formatDate, formatKES } from '@/utils/format'

const props = defineProps({
  loanId: { type: String, default: null },
  userId: { type: String, required: true },
})
const emit = defineEmits(['changed'])
const open = defineModel({ type: Boolean, default: false })

const loan = ref(null)
const amount = ref(null)
const paying = ref(false)

const isBorrower = computed(() => loan.value?.borrower.id === props.userId)
const canRepay = computed(() => isBorrower.value && ['ACTIVE', 'OVERDUE'].includes(loan.value?.status))
const percentRepaid = computed(() => {
  if (!loan.value) return 0
  const paid = loan.value.totalRepayable - loan.value.balance
  return Math.round((paid / loan.value.totalRepayable) * 100)
})

watch(open, async (isOpen) => {
  if (!isOpen || !props.loanId) return
  loan.value = null
  loan.value = await runAction(() => loansApi.get(props.loanId))
  amount.value = loan.value?.balance ?? null
})

async function repay() {
  if (!(amount.value > 0 && amount.value <= loan.value.balance)) return
  paying.value = true
  const updated = await runAction(() => loansApi.repay(props.loanId, amount.value), 'Repayment recorded. The lender has been notified.')
  paying.value = false
  if (updated) {
    loan.value = updated
    amount.value = updated.balance
    emit('changed')
  }
}
</script>
