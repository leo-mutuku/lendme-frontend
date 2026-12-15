<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">{{ route.meta.title }}</h1>
      <div class="text-body-2 text-on-surface-muted">
        Everyone registered on LendMe. Verify a member's identity (KYC) so they can lend.
      </div>
    </div>

    <div class="d-flex flex-wrap align-center ga-4 mb-4">
      <v-tabs v-model="status" color="primary" density="compact">
        <v-tab v-for="tab in tabs" :key="tab.value" :value="tab.value" class="text-none">
          {{ tab.title }}<span v-if="tab.value" class="ml-1 text-on-surface-muted">({{ counts[tab.value] ?? 0 }})</span>
        </v-tab>
      </v-tabs>
      <v-spacer />
      <v-text-field v-model.trim="search" placeholder="Search name, email, phone or ID" prepend-inner-icon="mdi-magnify"
                    variant="outlined" density="compact" hide-details clearable max-width="320" />
    </div>

    <v-card class="panel" elevation="0" rounded="lg">
      <v-data-table-server v-model:page="page" v-model:items-per-page="size" :headers="headers" :items="members"
                           :items-length="total" :loading="loading" item-value="id" no-data-text="No members found"
                           @update:options="load">
        <template #[`item.name`]="{ item }">
          <div class="py-2">
            <div class="font-weight-bold">{{ item.firstName }} {{ item.lastName }}</div>
            <div class="text-caption text-on-surface-muted">{{ item.email }}</div>
          </div>
        </template>
        <template #[`item.accountTypes`]="{ item }">
          <v-chip v-for="type in item.accountTypes" :key="type" size="x-small" variant="tonal" class="mr-1">
            {{ type === 'LENDER' ? 'Lender' : 'Borrower' }}
          </v-chip>
          <v-chip v-if="item.roles.includes('ADMIN')" size="x-small" variant="tonal" color="primary">Admin</v-chip>
        </template>
        <template #[`item.joinedAt`]="{ value }">{{ formatDate(value) }}</template>
        <template #[`item.status`]="{ value }"><StatusChip :status="value" /></template>
        <template #[`item.actions`]="{ item }">
          <v-btn v-if="item.status === 'KYC_PENDING'" size="small" color="success" variant="tonal" class="text-none"
                 prepend-icon="mdi-shield-check-outline" @click="verify(item)">Verify</v-btn>
        </template>
      </v-data-table-server>
    </v-card>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import StatusChip from '@/components/StatusChip.vue'
import membersApi from '../api/membersApi'
import { runAction } from '@/modules/lending/runAction'
import { formatDate } from '@/utils/format'

// Members (all) and Verifications (route meta.status = 'KYC_PENDING') share this page.
const route = useRoute()

const tabs = [
  { value: null, title: 'All' },
  { value: 'KYC_PENDING', title: 'Waiting for KYC' },
  { value: 'VERIFIED', title: 'Verified' },
  { value: 'EMAIL_NOT_VERIFIED', title: 'Email not confirmed' },
  { value: 'DISABLED', title: 'Disabled' },
]
const headers = [
  { title: 'Member', key: 'name', sortable: false },
  { title: 'Phone', key: 'phoneNumber', sortable: false },
  { title: 'ID number', key: 'idNumber', sortable: false },
  { title: 'Uses LendMe as', key: 'accountTypes', sortable: false },
  { title: 'Joined', key: 'joinedAt', sortable: false },
  { title: 'Status', key: 'status', sortable: false },
  { title: '', key: 'actions', sortable: false, align: 'end' },
]

const status = ref(route.meta.status ?? null)
const search = ref('')
const page = ref(1)
const size = ref(20)
const members = ref([])
const total = ref(0)
const counts = ref({})
const loading = ref(false)

async function load() {
  loading.value = true
  const result = await runAction(() => membersApi.list({ status: status.value ?? undefined, search: search.value, page: page.value - 1, size: size.value }))
  members.value = result?.content ?? []
  total.value = result?.totalElements ?? 0
  loading.value = false
}

async function loadCounts() {
  counts.value = (await runAction(() => membersApi.counts())) ?? {}
}

// A new filter starts again on page 1 (changing the page reloads through @update:options).
watch([status, search], () => {
  if (page.value === 1) load()
  else page.value = 1
})

async function verify(member) {
  if (!confirm(`Verify the identity of ${member.firstName} ${member.lastName} (ID ${member.idNumber})? They will be able to lend.`)) return
  if (await runAction(() => membersApi.verify(member.id), `${member.firstName} is verified and has been emailed.`)) {
    load()
    loadCounts()
  }
}

onMounted(loadCounts)
</script>
