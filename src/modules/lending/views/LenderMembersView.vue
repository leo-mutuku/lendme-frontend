<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Members</h1>
      <div class="text-body-2 text-on-surface-muted">Members who borrowed from you or sent a request to your offers.</div>
    </div>

    <v-card class="panel" elevation="0" rounded="lg">
      <div class="pa-4">
        <v-text-field v-model.trim="search" placeholder="Search by name" prepend-inner-icon="mdi-magnify"
                      variant="outlined" density="compact" hide-details clearable max-width="320" />
      </div>
      <v-data-table :headers="headers" :items="members" :search="search" :loading="loading" item-value="id"
                    no-data-text="No one has sent you a request yet.">
        <template #[`item.name`]="{ item }">
          <div class="py-2 d-flex align-center ga-2">
            <span class="font-weight-bold">{{ item.name }}</span>
            <v-icon v-if="item.kycVerified" icon="mdi-shield-check" color="success" size="16" title="Identity verified" />
          </div>
        </template>
        <template #[`item.requestsCount`]="{ item }">
          <div>{{ item.requestsCount }}</div>
          <div v-if="item.lastRequestOn" class="text-caption text-on-surface-muted">last {{ formatDate(item.lastRequestOn) }}</div>
        </template>
        <template #[`item.totalLent`]="{ value }">{{ formatKES(value) }}</template>
        <template #[`item.outstanding`]="{ value }"><strong>{{ formatKES(value) }}</strong></template>
        <template #[`item.percentRepaid`]="{ item }">
          <div class="d-flex align-center ga-2" style="min-width: 120px">
            <v-progress-linear :model-value="item.percentRepaid" color="primary" height="6" rounded />
            <span class="text-caption">{{ item.percentRepaid }}%</span>
          </div>
        </template>
        <template #[`item.onTimeRate`]="{ value }">{{ value }}%</template>
        <template #[`item.standing`]="{ item }">
          <StatusChip v-if="item.standing" :status="item.standing" />
          <span v-else class="text-caption text-on-surface-muted">No loan yet</span>
        </template>
        <template #[`item.actions`]="{ item }">
          <v-btn v-if="item.requestsAwaiting" size="small" color="primary" variant="tonal" class="text-none"
                 :to="{ name: 'lender.requests' }">
            Review {{ item.requestsAwaiting }} request{{ item.requestsAwaiting > 1 ? 's' : '' }}
          </v-btn>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import lenderMembersApi from '../api/lenderMembersApi'
import { runAction } from '../runAction'
import { formatDate, formatKES } from '@/utils/format'

const headers = [
  { title: 'Member', key: 'name' },
  { title: 'Requests', key: 'requestsCount' },
  { title: 'Loans', key: 'loansCount' },
  { title: 'Lent', key: 'totalLent' },
  { title: 'Still owed', key: 'outstanding' },
  { title: 'Repaid', key: 'percentRepaid' },
  { title: 'On time', key: 'onTimeRate' },
  { title: 'Standing', key: 'standing' },
  { title: '', key: 'actions', sortable: false, align: 'end' },
]

const members = ref([])
const search = ref('')
const loading = ref(false)

async function load() {
  loading.value = true
  const borrowers = (await runAction(() => lenderMembersApi.mine())) ?? []
  members.value = borrowers.map((b) => ({ ...b, name: `${b.firstName} ${b.lastName}` }))
  loading.value = false
}

onMounted(load)
</script>
