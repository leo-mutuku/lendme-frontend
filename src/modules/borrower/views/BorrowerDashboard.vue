<template>
  <div>
    <!-- Header -->
    <div class="d-flex flex-wrap align-start justify-space-between ga-4 mb-8">
      <div>
        <h1 class="page-title mb-1">
          Your borrowing, at a glance
        </h1>
        <div class="text-body-2 text-on-surface-muted">
          Welcome back{{ user?.first_name ? `, ${user.first_name}` : '' }}. Here’s where your loans stand today.
        </div>
      </div>
      <v-btn
        color="secondary"
        size="large"
        prepend-icon="mdi-magnify"
        class="text-none font-weight-bold"
        elevation="0"
        to="/borrower/offers"
      >
        Find an offer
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
          label="Total borrowed"
          :value="formatKES(data?.stats.total_borrowed)"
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
          label="Outstanding balance"
          :value="formatKES(data?.stats.outstanding)"
          caption="Principal + agreed interest"
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        lg="3"
      >
        <StatCard
          :loading="loading"
          label="Next repayment"
          :value="formatKES(data?.stats.next_repayment?.amount)"
          :caption="data?.stats.next_repayment ? `Due ${formatDate(data.stats.next_repayment.date)} · ${data.stats.next_repayment.loan}` : 'Nothing due'"
        />
      </v-col>
      <v-col
        cols="12"
        sm="6"
        lg="3"
      >
        <StatCard
          :loading="loading"
          label="On-time payments"
          :value="`${data?.stats.on_time_rate ?? 0}%`"
          :caption="data?.stats.on_time_rate === 100 ? 'No missed payments' : 'Pay on time to build trust'"
        />
      </v-col>
    </v-row>

    <!-- Progress + applications -->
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
              Repayment progress
            </div>
            <div class="d-flex align-center justify-space-between mb-4">
              <div class="panel__figure">
                {{ formatKES(data?.progress.repaid) }} repaid
              </div>
              <span class="pill">{{ data?.progress.percent }}% of total</span>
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
              Every on-time payment builds your trust with lenders.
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
              Your applications
            </div>
            <div class="d-flex justify-space-between mb-3">
              <span class="text-body-2 text-on-surface-muted">Under review</span>
              <span class="text-body-2 font-weight-bold text-primary">{{ data?.applications.under_review }} request</span>
            </div>
            <div class="d-flex justify-space-between mb-5">
              <span class="text-body-2 text-on-surface-muted">Open offers for you</span>
              <span class="text-body-2 font-weight-bold text-primary">{{ data?.applications.open_offers }} offers</span>
            </div>
            <router-link
              to="/borrower/offers"
              class="panel__link"
            >Find offers →</router-link>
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
        to="/borrower/loans"
        class="panel__link"
      >View all loans →</router-link>
    </div>
    <LoansTable
      :loans="data?.loans ?? []"
      :loading="loading"
      counterparty-label="Lender"
      principal-label="Borrowed (KES)"
      action-label="Repay"
      @action="router.push('/borrower/loans')"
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
import { formatDate, formatKES } from '@/utils/format'

const router = useRouter()
const user = AuthService.user

const loading = ref(true)
const error = ref('')
const data = ref(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await DashboardApi.summary('borrower')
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