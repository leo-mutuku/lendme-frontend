
<template>
  <div>
    <!-- Header -->
    <div class="d-flex flex-wrap align-start justify-space-between ga-4 mb-8">
      <div>
        <h1 class="page-title mb-1">
          Your lending, at a glance
        </h1>
        <div class="text-body-2 text-on-surface-muted">
          Welcome back{{ user?.first_name ? `, ${user.first_name}` : '' }}. Here’s where your support stands today.
        </div>
      </div>
      <v-btn
        color="secondary"
        size="large"
        prepend-icon="mdi-plus"
        class="text-none font-weight-bold"
        elevation="0"
        to="/lender/offers"
      >
        Create offer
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
          label="Total lent"
          :value="formatKES(data?.stats.total_lent)"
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
          label="Outstanding principal"
          :value="formatKES(data?.stats.outstanding_principal)"
          caption="Principal still to be repaid"
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        lg="3"
      >
        <StatCard
          :loading="loading"
          label="Expected repayments"
          :value="formatKES(data?.stats.expected_repayments)"
          caption="Remaining principal + interest"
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
          :caption="data?.stats.overdue_count ? `${data.stats.overdue_count} payment needs attention` : 'Everything is on track'"
        />
      </v-col>
    </v-row>

    <!-- Progress + review queue -->
    <v-row class="mb-6">
      <v-col
        cols="12"
        md="8"
      >
        <v-card
          class="panel pa-6"
          elevation="0"
          rounded="lg"
          height="100%"
        >
          <v-skeleton-loader
            v-if="loading"
            type="heading, text, text"
            class="bg-transparent"
          />
          <template v-else>
            <div class="text-subtitle-1 font-weight-bold text-on-surface mb-4">
              Portfolio progress
            </div>
            <div class="d-flex align-center justify-space-between mb-4">
              <div class="panel__figure">
                {{ formatKES(data?.progress.repaid) }} repaid
              </div>
              <span class="pill">{{ data?.progress.percent }}% of principal</span>
            </div>
            <v-progress-linear
              :model-value="data?.progress.percent"
              color="primary"
              bg-color="border-subtle"
              bg-opacity="1"
              height="8"
              rounded
              class="mb-4"
            />
            <div class="text-caption text-on-surface-muted">
              Your support is helping {{ data?.progress.members_helped }} member{{ data?.progress.members_helped === 1 ? '' : 's' }} take their next step.
            </div>
          </template>
        </v-card>
      </v-col>
      <v-col
        cols="12"
        md="4"
      >
        <v-card
          class="panel panel--warm pa-6"
          elevation="0"
          rounded="lg"
          height="100%"
        >
          <v-skeleton-loader
            v-if="loading"
            type="heading, list-item, list-item"
            class="bg-transparent"
          />
          <template v-else>
            <div class="text-subtitle-1 font-weight-bold text-on-surface mb-4">
              Your review queue
            </div>
            <div class="d-flex justify-space-between mb-3">
              <span class="text-body-2 text-on-surface-muted">Awaiting review</span>
              <span class="text-body-2 font-weight-bold text-primary">{{ data?.review_queue.awaiting }} request{{ data?.review_queue.awaiting === 1 ? '' : 's' }}</span>
            </div>
            <div class="d-flex justify-space-between mb-5">
              <span class="text-body-2 text-on-surface-muted">Ready for a decision</span>
              <span class="text-body-2 font-weight-bold text-primary">{{ data?.review_queue.verified }} verified</span>
            </div>
            <router-link
              to="/lender/requests"
              class="panel__link"
            >Review requests →</router-link>
          </template>
        </v-card>
      </v-col>
    </v-row>

    <!-- Loans -->
    <div class="d-flex align-center justify-space-between mb-4">
      <h2 class="text-h6 font-weight-bold text-on-surface">
        Your loans
      </h2>
      <router-link
        to="/lender/loans"
        class="panel__link"
      >View all loans →</router-link>
    </div>
    <LoansTable
      :loans="data?.loans ?? []"
      :loading="loading"
      counterparty-label="Borrower"
      principal-label="Lent (KES)"
      @action="router.push('/lender/loans')"
    />
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AuthService from '@/modules/auth/AuthService'
import DashboardApi from '@/modules/dashboard/DashboardApi'
import StatCard from '@/components/StatCard.vue'
import LoansTable from '@/components/LoansTable.vue'
import { formatKES } from '@/utils/format'

const router = useRouter()
const user = AuthService.user

const loading = ref(true)
const error = ref('')
const data = ref(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await DashboardApi.summary('lender')
  } catch {
    error.value = 'We couldn’t load your dashboard. Check your connection and try again.'
  } finally {
    loading.value = false
  }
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

.panel--warm {
  background: rgb(var(--v-theme-warning-soft));
}

.panel__figure {
  font-size: 1.5rem;
  font-weight: 600;
  color: rgb(var(--v-theme-primary));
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

.pill {
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  color: rgb(var(--v-theme-success));
  background: rgb(var(--v-theme-success-soft));
}
</style>