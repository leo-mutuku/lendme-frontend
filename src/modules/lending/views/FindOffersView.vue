<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Find offers</h1>
      <div class="text-body-2 text-on-surface-muted">Open offers from lenders. Filter by what you need, then apply.</div>
    </div>

    <v-card class="panel pa-4 mb-6" elevation="0" rounded="lg">
      <v-row dense align="center">
        <v-col cols="12" sm="3">
          <v-text-field v-model.number="filters.amount" type="number" label="Amount I need (KES)" variant="outlined" density="compact" hide-details clearable />
        </v-col>
        <v-col cols="12" sm="3">
          <v-text-field v-model.number="filters.termMonths" type="number" label="Term (months)" variant="outlined" density="compact" hide-details clearable />
        </v-col>
        <v-col cols="12" sm="3">
          <v-text-field v-model.number="filters.maxRate" type="number" label="Highest interest (%)" variant="outlined" density="compact" hide-details clearable />
        </v-col>
        <v-col cols="12" sm="3">
          <v-btn color="primary" block class="text-none" elevation="0" :loading="loading" @click="load">Search</v-btn>
        </v-col>
      </v-row>
    </v-card>

    <v-progress-linear v-if="loading" indeterminate color="primary" class="mb-4" />
    <div v-else-if="!offers.length" class="text-body-2 text-on-surface-muted text-center py-12">No open offers match. Try different filters.</div>

    <v-row>
      <v-col v-for="offer in offers" :key="offer.id" cols="12" md="6" lg="4">
        <v-card class="panel pa-5 h-100 d-flex flex-column" elevation="0" rounded="lg">
          <div class="text-caption text-on-surface-muted mb-1">{{ offer.lender.name }}</div>
          <div class="text-subtitle-1 font-weight-bold mb-1">{{ offer.title }}</div>
          <div class="text-body-2 text-on-surface-muted mb-4">{{ offer.description }}</div>
          <div class="d-flex justify-space-between text-body-2 mb-1"><span>Interest</span><strong>{{ offer.interestRatePercent }}% flat</strong></div>
          <div class="d-flex justify-space-between text-body-2 mb-1"><span>Loan size</span><strong>{{ formatKES(offer.minAmount) }} – {{ formatKES(offer.maxAmount) }}</strong></div>
          <div class="d-flex justify-space-between text-body-2 mb-4"><span>Term</span><strong>{{ offer.minTermMonths }}–{{ offer.maxTermMonths }} months</strong></div>
          <v-spacer />
          <v-btn color="secondary" class="text-none font-weight-bold" elevation="0" @click="applyTo(offer)">Apply</v-btn>
        </v-card>
      </v-col>
    </v-row>

    <ApplyDialog v-model="showApply" :offer="selected" @applied="router.push({ name: 'borrower.applications' })" />
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import ApplyDialog from '../components/ApplyDialog.vue'
import offersApi from '../api/offersApi'
import { runAction } from '../runAction'
import { formatKES } from '@/utils/format'

const router = useRouter()
const filters = reactive({ amount: null, termMonths: null, maxRate: null })
const offers = ref([])
const loading = ref(false)
const selected = ref(null)
const showApply = ref(false)

async function load() {
  loading.value = true
  const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== null && v !== ''))
  offers.value = (await runAction(() => offersApi.browse(params))) ?? []
  loading.value = false
}

function applyTo(offer) {
  selected.value = offer
  showApply.value = true
}

onMounted(load)
</script>
