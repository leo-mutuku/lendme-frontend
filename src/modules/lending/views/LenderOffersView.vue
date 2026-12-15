<template>
  <div>
    <div class="d-flex flex-wrap align-start justify-space-between ga-4 mb-6">
      <div>
        <h1 class="page-title mb-1">Your offers</h1>
        <div class="text-body-2 text-on-surface-muted">Borrowers can apply to your open offers.</div>
      </div>
      <v-btn color="secondary" prepend-icon="mdi-plus" class="text-none font-weight-bold" elevation="0" @click="showCreate = true">
        Create offer
      </v-btn>
    </div>

    <v-card class="panel" elevation="0" rounded="lg">
      <v-data-table :headers="headers" :items="offers" :loading="loading" item-value="id" no-data-text="No offers yet. Create your first one.">
        <template #[`item.title`]="{ item }">
          <div class="py-2">
            <div class="font-weight-bold">{{ item.title }}</div>
            <div class="text-caption text-on-surface-muted">{{ item.description }}</div>
          </div>
        </template>
        <template #[`item.amounts`]="{ item }">{{ formatKES(item.minAmount) }} – {{ formatKES(item.maxAmount) }}</template>
        <template #[`item.available`]="{ item }">{{ formatKES(item.availableAmount) }} of {{ formatKES(item.totalAmount) }}</template>
        <template #[`item.interestRatePercent`]="{ value }">{{ value }}%</template>
        <template #[`item.terms`]="{ item }">{{ item.minTermMonths }}–{{ item.maxTermMonths }} months</template>
        <template #[`item.status`]="{ value }"><StatusChip :status="value" /></template>
        <template #[`item.actions`]="{ item }">
          <v-btn v-if="item.status === 'OPEN'" size="small" variant="text" class="text-none" @click="change(item, 'pause')">Pause</v-btn>
          <v-btn v-if="item.status === 'PAUSED'" size="small" variant="text" class="text-none" @click="change(item, 'resume')">Resume</v-btn>
          <v-btn v-if="item.status !== 'CLOSED'" size="small" variant="text" color="error" class="text-none" @click="change(item, 'close')">Close</v-btn>
        </template>
      </v-data-table>
    </v-card>

    <OfferFormDialog v-model="showCreate" @created="load" />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import OfferFormDialog from '../components/OfferFormDialog.vue'
import offersApi from '../api/offersApi'
import { runAction } from '../runAction'
import { formatKES } from '@/utils/format'

const headers = [
  { title: 'Offer', key: 'title' },
  { title: 'Loan size', key: 'amounts', sortable: false },
  { title: 'Available', key: 'available', sortable: false },
  { title: 'Interest', key: 'interestRatePercent' },
  { title: 'Term', key: 'terms', sortable: false },
  { title: 'Status', key: 'status' },
  { title: '', key: 'actions', sortable: false, align: 'end' },
]

const offers = ref([])
const loading = ref(false)
const showCreate = ref(false)

async function load() {
  loading.value = true
  offers.value = (await runAction(() => offersApi.mine())) ?? []
  loading.value = false
}

const messages = { pause: 'Offer paused', resume: 'Offer is open again', close: 'Offer closed' }

async function change(offer, action) {
  if (action === 'close' && !confirm(`Close "${offer.title}" for good? Existing loans are not affected.`)) return
  if (await runAction(() => offersApi.changeStatus(offer.id, action), messages[action])) load()
}

onMounted(load)
</script>
