<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Review requests</h1>
      <div class="text-body-2 text-on-surface-muted">Applications to your offers. Approving one creates the loan.</div>
    </div>

    <v-tabs v-model="tab" color="primary" class="mb-4">
      <v-tab value="waiting" class="text-none">Waiting for you ({{ waiting.length }})</v-tab>
      <v-tab value="decided" class="text-none">Decided</v-tab>
    </v-tabs>

    <v-card class="panel" elevation="0" rounded="lg">
      <v-data-table :headers="headers" :items="tab === 'waiting' ? waiting : decided" :loading="loading" item-value="id"
                    no-data-text="Nothing here yet">
        <template #[`item.applicant`]="{ item }">
          <div class="py-2">
            <div class="font-weight-bold">{{ item.applicant.name }}</div>
            <div class="text-caption text-on-surface-muted">{{ item.offer.title }}</div>
          </div>
        </template>
        <template #[`item.amount`]="{ item }">
          <div>{{ formatKES(item.amount) }} for {{ item.termMonths }} months</div>
          <div class="text-caption text-on-surface-muted">Repays {{ formatKES(item.totalRepayable) }}</div>
        </template>
        <template #[`item.submittedOn`]="{ value }">{{ formatDate(value) }}</template>
        <template #[`item.status`]="{ item }">
          <StatusChip :status="item.status" />
          <div v-if="item.rejectionReason" class="text-caption text-on-surface-muted mt-1">{{ item.rejectionReason }}</div>
        </template>
        <template #[`item.actions`]="{ item }">
          <template v-if="item.status === 'SUBMITTED' || item.status === 'UNDER_REVIEW'">
            <v-btn v-if="item.status === 'SUBMITTED'" size="small" variant="text" class="text-none" @click="startReview(item)">Start review</v-btn>
            <v-btn size="small" variant="text" color="success" class="text-none" @click="approving = item">Approve</v-btn>
            <v-btn size="small" variant="text" color="error" class="text-none" @click="rejecting = item">Reject</v-btn>
          </template>
        </template>
      </v-data-table>
    </v-card>

    <v-dialog :model-value="!!approving" max-width="520" @update:model-value="approving = null">
      <v-card class="pa-6" rounded="lg">
        <h2 class="text-h6 font-weight-bold mb-2">Approve and record the disbursement</h2>
        <p class="text-body-2 text-on-surface-muted mb-4">
          First send <strong>{{ formatKES(approving?.amount) }}</strong> to {{ approving?.applicant.name }}
          (for example by M-Pesa), then enter the receipt. The loan starts today and
          {{ formatKES(approving?.totalRepayable) }} is due in {{ approving?.termMonths }} months.
        </p>
        <v-form ref="approveForm" @submit.prevent="approve">
          <PaymentReceiptFields v-model="receipt" />
          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn variant="text" class="text-none" @click="approving = null">Cancel</v-btn>
            <v-btn type="submit" color="success" class="text-none" elevation="0" :loading="saving">Approve loan</v-btn>
          </div>
        </v-form>
      </v-card>
    </v-dialog>

    <v-dialog :model-value="!!rejecting" max-width="440" @update:model-value="rejecting = null">
      <v-card class="pa-6" rounded="lg">
        <h2 class="text-h6 font-weight-bold mb-2">Reject this request?</h2>
        <p class="text-body-2 text-on-surface-muted mb-4">{{ rejecting?.applicant.name }} will receive your reason by email.</p>
        <v-textarea v-model.trim="reason" label="Reason" rows="2" auto-grow variant="outlined" />
        <div class="d-flex justify-end ga-2">
          <v-btn variant="text" class="text-none" @click="rejecting = null">Cancel</v-btn>
          <v-btn color="error" class="text-none" elevation="0" :disabled="!reason" @click="reject">Reject</v-btn>
        </div>
      </v-card>
    </v-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import PaymentReceiptFields from '../components/PaymentReceiptFields.vue'
import applicationsApi from '../api/applicationsApi'
import { runAction } from '../runAction'
import { formatDate, formatKES } from '@/utils/format'

const headers = [
  { title: 'Borrower', key: 'applicant', sortable: false },
  { title: 'Request', key: 'amount' },
  { title: 'Purpose', key: 'purpose', sortable: false },
  { title: 'Submitted', key: 'submittedOn' },
  { title: 'Status', key: 'status' },
  { title: '', key: 'actions', sortable: false, align: 'end' },
]

const applications = ref([])
const loading = ref(false)
const tab = ref('waiting')
const rejecting = ref(null)
const reason = ref('')
const approving = ref(null)
const approveForm = ref(null)
const receipt = ref({ method: 'MPESA', reference: '' })
const saving = ref(false)

const isWaiting = (a) => a.status === 'SUBMITTED' || a.status === 'UNDER_REVIEW'
const waiting = computed(() => applications.value.filter(isWaiting))
const decided = computed(() => applications.value.filter((a) => !isWaiting(a)))

watch(rejecting, () => { reason.value = '' })
watch(approving, () => { receipt.value = { method: 'MPESA', reference: '' } })

async function load() {
  loading.value = true
  applications.value = (await runAction(() => applicationsApi.received())) ?? []
  loading.value = false
}

async function startReview(item) {
  if (await runAction(() => applicationsApi.startReview(item.id), 'Marked as under review')) load()
}

async function approve() {
  if (!(await approveForm.value.validate()).valid) return
  saving.value = true
  const done = await runAction(() => applicationsApi.approve(approving.value.id, receipt.value),
    'Approved – the loan is now active and the borrower has the receipt')
  saving.value = false
  if (done) {
    approving.value = null
    load()
  }
}

async function reject() {
  const item = rejecting.value
  if (await runAction(() => applicationsApi.reject(item.id, reason.value), 'Request rejected')) {
    rejecting.value = null
    load()
  }
}

onMounted(load)
</script>
