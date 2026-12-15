<template>
  <div>
    <!-- Header -->
    <div class="d-flex flex-wrap align-start justify-space-between ga-4 mb-8">
      <div>
        <h1 class="page-title mb-1">
          Platform overview
        </h1>
        <div class="text-body-2 text-on-surface-muted">
          Welcome back{{ user?.first_name ? `, ${user.first_name}` : '' }}. Here’s how LendMe is doing today.
        </div>
      </div>
      <v-btn
        color="secondary"
        size="large"
        prepend-icon="mdi-file-chart-outline"
        class="text-none font-weight-bold"
        elevation="0"
        to="/admin/reports"
      >
        View reports
      </v-btn>
    </div>

    <v-alert
      v-if="error"
      type="error"
      variant="tonal"
      class="mb-6"
    >
      {{ error }}
      <template #append>
        <v-btn
          variant="text"
          class="text-none"
          @click="load"
        >
          Try again
        </v-btn>
      </template>
    </v-alert>

    <!-- Stats -->
    <v-row class="mb-2">
      <v-col
        cols="12"
        sm="6"
        lg="3"
      >
        <StatCard
          :loading="loading"
          label="Members"
          :value="formatNumber(data?.stats.members)"
          :caption="`${data?.stats.lenders ?? 0} lenders · ${data?.stats.borrowers ?? 0} borrowers`"
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        lg="3"
      >
        <StatCard
          :loading="loading"
          label="Total disbursed"
          :value="formatKES(data?.stats.total_disbursed)"
          :caption="`Across ${data?.stats.loans_count ?? 0} loans`"
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        lg="3"
      >
        <StatCard
          :loading="loading"
          label="Outstanding portfolio"
          :value="formatKES(data?.stats.outstanding)"
          :caption="`${formatKES(data?.stats.fees_earned)} in platform fees`"
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        lg="3"
      >
        <StatCard
          :loading="loading"
          label="Overdue"
          :value="formatKES(data?.stats.overdue_amount)"
          :tone="data?.stats.overdue_amount ? 'warning' : 'default'"
          :caption="`${data?.stats.overdue_rate ?? 0}% of the portfolio`"
        />
      </v-col>
    </v-row>

    <v-row>
      <!-- Pending verifications -->
      <v-col
        cols="12"
        md="5"
      >
        <v-card
          class="panel pa-6"
          elevation="0"
          rounded="lg"
          height="100%"
        >
          <div class="d-flex align-center justify-space-between mb-4">
            <div class="text-subtitle-1 font-weight-bold text-on-surface">
              Pending verifications
            </div>
            <span
              v-if="!loading"
              class="count"
            >{{ data?.verifications.length }}</span>
          </div>

          <v-skeleton-loader
            v-if="loading"
            type="list-item-avatar-two-line@4"
            class="bg-transparent"
          />

          <div
            v-else-if="!data?.verifications.length"
            class="text-body-2 text-on-surface-muted"
          >
            All caught up. No members waiting.
          </div>

          <div v-else>
            <div
              v-for="member in data.verifications"
              :key="member.id"
              class="member-row d-flex align-center ga-3 py-3"
            >
              <v-avatar
                color="primary-tint"
                size="40"
              >
                <span class="text-caption font-weight-bold text-primary">{{ initials(member.name) }}</span>
              </v-avatar>
              <div class="flex-grow-1">
                <div class="text-body-2 font-weight-bold text-on-surface">
                  {{ member.name }}
                </div>
                <div class="text-caption text-on-surface-muted">
                  {{ member.role === 'lender' ? 'Lender' : 'Borrower' }} · ID submitted {{ timeAgo(member.submitted_at) }}
                </div>
              </div>
              <v-btn
                size="small"
                variant="outlined"
                color="primary"
                class="text-none"
                :to="`/admin/verifications`"
              >
                Review
              </v-btn>
            </div>
          </div>

          <router-link
            to="/admin/verifications"
            class="panel__link d-inline-block mt-4"
          >All verifications →</router-link>
        </v-card>
      </v-col>

      <!-- Recent transactions -->
      <v-col
        cols="12"
        md="7"
      >
        <v-card
          class="panel"
          elevation="0"
          rounded="lg"
          height="100%"
        >
          <div class="d-flex align-center justify-space-between pa-6 pb-2">
            <div class="text-subtitle-1 font-weight-bold text-on-surface">
              Recent M-PESA transactions
            </div>
            <router-link
              to="/admin/transactions"
              class="panel__link"
            >View all →</router-link>
          </div>

          <v-skeleton-loader
            v-if="loading"
            type="table-tbody"
            class="bg-transparent"
          />

          <v-table
            v-else
            density="comfortable"
            class="transactions"
          >
            <thead>
              <tr>
                <th>Reference</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="tx in data?.transactions"
                :key="tx.ref"
              >
                <td>
                  <div class="text-body-2 font-weight-bold text-on-surface">
                    {{ tx.ref }}
                  </div>
                  <div class="text-caption text-on-surface-muted">
                    {{ formatDate(tx.date) }}
                  </div>
                </td>
                <td>
                  <div class="text-body-2">
                    {{ tx.type }}
                  </div>
                  <div class="text-caption text-on-surface-muted">
                    {{ tx.member }}
                  </div>
                </td>
                <td class="text-body-2 font-weight-bold">
                  {{ formatKES(tx.amount) }}
                </td>
                <td><StatusChip :status="tx.status" /></td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import AuthService from '@/modules/auth/AuthService'
import DashboardApi from '@/modules/dashboard/DashboardApi'
import StatCard from '@/components/StatCard.vue'
import StatusChip from '@/components/StatusChip.vue'
import { formatDate, formatKES, formatNumber, initials } from '@/utils/format'

const user = AuthService.user

const loading = ref(true)
const error = ref('')
const data = ref(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await DashboardApi.summary('admin')
  } catch {
    error.value = 'We couldn’t load the platform overview. Check your connection and try again.'
  } finally {
    loading.value = false
  }
}

/** "2026-11-23T09:12:00" → "3h ago" */
function timeAgo(value) {
  const minutes = Math.round((Date.now() - new Date(value)) / 60000)
  if (minutes < 60) return `${Math.max(minutes, 1)}m ago`
  if (minutes < 1440) return `${Math.round(minutes / 60)}h ago`
  return `${Math.round(minutes / 1440)}d ago`
}

onMounted(load)
</script>


<style scoped>
.page-title {
  font-size: 1.75rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.panel {
  border: 1px solid rgb(var(--v-theme-border-subtle));
}

.panel__link {
  font-size: 0.875rem;
  font-weight: 600;
  color: rgb(var(--v-theme-primary));
  text-decoration: none;
}

.panel__link:hover {
  text-decoration: underline;
}

.count {
  min-width: 28px;
  padding: 2px 8px;
  border-radius: 12px;
  text-align: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: rgb(var(--v-theme-warning));
  background: rgb(var(--v-theme-warning-soft));
}

.member-row + .member-row {
  border-top: 1px solid rgb(var(--v-theme-border-subtle));
}

.transactions :deep(tbody td) {
  padding-top: 12px !important;
  padding-bottom: 12px !important;
}

.transactions :deep(thead th) {
  background: rgb(var(--v-theme-background)) !important;
  font-size: 0.75rem !important;
  font-weight: 600 !important;
  color: rgb(var(--v-theme-on-surface-muted)) !important;
}
</style>