<template>
  <div>
    <div class="d-flex flex-wrap align-start justify-space-between ga-4 mb-6">
      <div>
        <h1 class="page-title mb-1">Reports</h1>
        <div class="text-body-2 text-on-surface-muted">Loans started, repayments and new members for a period.</div>
      </div>
      <v-btn variant="outlined" color="primary" class="text-none" prepend-icon="mdi-download" :disabled="!report" @click="downloadCsv">
        Download CSV
      </v-btn>
    </div>

    <v-card class="panel pa-4 mb-6" elevation="0" rounded="lg">
      <div class="d-flex flex-wrap align-center ga-3">
        <v-btn-toggle v-model="preset" density="compact" variant="outlined" color="primary" mandatory="force" @update:model-value="applyPreset">
          <v-btn value="month" class="text-none">This month</v-btn>
          <v-btn value="quarter" class="text-none">Last 3 months</v-btn>
          <v-btn value="year" class="text-none">Last 12 months</v-btn>
          <v-btn value="custom" class="text-none">Custom</v-btn>
        </v-btn-toggle>
        <v-text-field v-model="from" type="date" label="From" variant="outlined" density="compact" hide-details max-width="180" @update:model-value="preset = 'custom'" />
        <v-text-field v-model="to" type="date" label="To" variant="outlined" density="compact" hide-details max-width="180" @update:model-value="preset = 'custom'" />
        <v-btn color="primary" class="text-none" elevation="0" :loading="loading" @click="load">Run report</v-btn>
      </div>
    </v-card>

    <template v-if="report">
      <v-row class="mb-2">
        <v-col v-for="card in cards" :key="card.label" cols="12" sm="6" md="3">
          <v-card class="panel pa-5 h-100" elevation="0" rounded="lg">
            <div class="text-caption text-on-surface-muted">{{ card.label }}</div>
            <div class="text-h6 font-weight-bold">{{ card.value }}</div>
            <div class="text-caption text-on-surface-muted">{{ card.caption }}</div>
          </v-card>
        </v-col>
      </v-row>

      <v-row>
        <v-col cols="12" md="5">
          <v-card class="panel pa-5 h-100" elevation="0" rounded="lg">
            <div class="text-subtitle-1 font-weight-bold mb-3">Loans by status today</div>
            <v-table density="compact">
              <thead><tr><th>Status</th><th class="text-end">Loans</th><th class="text-end">Lent</th><th class="text-end">Still owed</th></tr></thead>
              <tbody>
                <tr v-for="row in report.byStatus" :key="row.status">
                  <td><StatusChip :status="row.status" /></td>
                  <td class="text-end">{{ row.loans }}</td>
                  <td class="text-end">{{ formatKES(row.lent) }}</td>
                  <td class="text-end">{{ formatKES(row.outstanding) }}</td>
                </tr>
              </tbody>
            </v-table>
          </v-card>
        </v-col>

        <v-col cols="12" md="7">
          <v-card class="panel pa-5 h-100" elevation="0" rounded="lg">
            <div class="d-flex align-center justify-space-between mb-3">
              <div class="text-subtitle-1 font-weight-bold">Month by month</div>
              <div class="d-flex ga-3 text-caption">
                <span><span class="legend bg-secondary" /> Lent</span>
                <span><span class="legend bg-primary" /> Repaid</span>
              </div>
            </div>
            <div v-for="m in report.months" :key="m.month" class="mb-3">
              <div class="d-flex justify-space-between text-caption mb-1">
                <span class="font-weight-bold">{{ monthLabel(m.month) }}</span>
                <span class="text-on-surface-muted">{{ m.newLoans }} loans · {{ m.newMembers }} new members</span>
              </div>
              <div class="bar-row"><div class="bar bg-secondary" :style="{ width: barWidth(m.lent) }" /><span class="text-caption">{{ formatKES(m.lent) }}</span></div>
              <div class="bar-row"><div class="bar bg-primary" :style="{ width: barWidth(m.repaid) }" /><span class="text-caption">{{ formatKES(m.repaid) }}</span></div>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import reportsApi from '../api/reportsApi'
import { runAction } from '@/modules/lending/runAction'
import { formatKES } from '@/utils/format'

const iso = (date) => date.toISOString().slice(0, 10)
const today = new Date()

const preset = ref('quarter')
const from = ref('')
const to = ref(iso(today))
const report = ref(null)
const loading = ref(false)

/** The quick ranges: this month, the last 3 or 12 months (including this one). */
function applyPreset(value) {
  if (value === 'custom') return
  const months = { month: 0, quarter: 2, year: 11 }[value]
  from.value = iso(new Date(Date.UTC(today.getFullYear(), today.getMonth() - months, 1)))
  to.value = iso(today)
  load()
}

async function load() {
  loading.value = true
  report.value = await runAction(() => reportsApi.portfolio(from.value, to.value))
  loading.value = false
}

const cards = computed(() => {
  const t = report.value.totals
  return [
    { label: 'Lent', value: formatKES(t.lent), caption: `${t.loans} loans started` },
    { label: 'Repaid', value: formatKES(t.repaid), caption: `${t.percentRepaid}% of what these loans must repay` },
    { label: 'Still owed', value: formatKES(t.outstanding), caption: `${formatKES(t.overdue)} of it overdue` },
    { label: 'New members', value: t.newMembers, caption: 'joined in this period' },
  ]
})

const largest = computed(() => Math.max(1, ...report.value.months.flatMap((m) => [Number(m.lent), Number(m.repaid)])))
const barWidth = (amount) => `${Math.max(1, (Number(amount) / largest.value) * 75)}%`
const monthLabel = (ym) => new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-KE', { month: 'short', year: 'numeric' })

/** The monthly table as a CSV file, built in the browser. */
function downloadCsv() {
  const rows = [['Month', 'New loans', 'Lent (KES)', 'Repaid (KES)', 'New members'],
    ...report.value.months.map((m) => [m.month, m.newLoans, m.lent, m.repaid, m.newMembers])]
  const csv = rows.map((row) => row.join(',')).join('\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  link.download = `lendme-report-${from.value}-to-${to.value}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

onMounted(() => applyPreset(preset.value))
</script>

<style scoped>
.bar-row { display: flex; align-items: center; gap: 8px; margin-bottom: 2px; }
.bar { height: 8px; border-radius: 4px; }
.legend { display: inline-block; width: 10px; height: 10px; border-radius: 2px; vertical-align: middle; }
</style>
