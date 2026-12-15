<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Help & support</h1>
      <div class="text-body-2 text-on-surface-muted">Answers to common questions about using LendMe.</div>
    </div>

    <v-row>
      <v-col cols="12" md="8">
        <v-text-field v-model.trim="search" placeholder="Search the questions" prepend-inner-icon="mdi-magnify"
                      variant="outlined" density="compact" hide-details clearable class="mb-4" />

        <div v-for="section in sections" :key="section.title" class="mb-6">
          <div class="text-subtitle-1 font-weight-bold mb-2">{{ section.title }}</div>
          <v-expansion-panels variant="accordion" class="panel">
            <v-expansion-panel v-for="item in section.questions" :key="item.q" elevation="0">
              <v-expansion-panel-title class="font-weight-medium">{{ item.q }}</v-expansion-panel-title>
              <v-expansion-panel-text class="text-body-2 text-on-surface-muted">{{ item.a }}</v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>
        <div v-if="!sections.length" class="text-body-2 text-on-surface-muted py-8 text-center">
          No questions match “{{ search }}”.
        </div>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="panel pa-5 mb-4" elevation="0" rounded="lg">
          <div class="text-subtitle-1 font-weight-bold mb-3">What the statuses mean</div>
          <div v-for="group in statuses" :key="group.group" class="mb-4">
            <div class="text-caption font-weight-bold text-on-surface-muted mb-2">{{ group.group }}</div>
            <div v-for="[status, meaning] in group.items" :key="status" class="d-flex align-center ga-2 mb-2">
              <StatusChip :status="status" />
              <span class="text-caption">{{ meaning }}</span>
            </div>
          </div>
        </v-card>

        <v-card v-if="supportEmail" class="panel pa-5" elevation="0" rounded="lg">
          <div class="text-subtitle-1 font-weight-bold mb-1">Still need help?</div>
          <p class="text-body-2 text-on-surface-muted mb-3">Email the LendMe team and we will get back to you.</p>
          <v-btn :href="`mailto:${supportEmail}`" color="primary" variant="tonal" class="text-none" prepend-icon="mdi-email-outline">
            {{ supportEmail }}
          </v-btn>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import StatusChip from '@/components/StatusChip.vue'
import { useAuthStore } from '@/stores/auth'
import faq, { statuses } from '../faq'

const auth = useAuthStore()
const search = ref('')

// Optional: set VITE_SUPPORT_EMAIL at build time to show the contact card.
const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL

/** General questions plus the ones for the current mode (admins see everything), filtered by the search. */
const sections = computed(() => {
  const role = auth.user?.role
  const text = (search.value ?? '').toLowerCase()
  return faq
    .filter((section) => section.for === 'all' || role === 'admin' || section.for === role)
    .map((section) => ({
      ...section,
      questions: section.questions.filter((item) => !text || `${item.q} ${item.a}`.toLowerCase().includes(text)),
    }))
    .filter((section) => section.questions.length)
})
</script>
