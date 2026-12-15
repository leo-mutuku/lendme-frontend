<template>
  <div class="d-flex flex-column align-center justify-center text-center py-16">
    <v-avatar
      color="primary-tint"
      size="64"
      class="mb-6"
    >
      <v-icon
        icon="mdi-hammer-wrench"
        color="primary"
        size="32"
      />
    </v-avatar>
    <h1 class="text-h5 font-weight-bold text-on-surface mb-2">
      {{ route.meta.title }}
    </h1>
    <p class="text-body-2 text-on-surface-muted mb-6">
      This page is still being built.
    </p>
    <v-btn
      to="/dashboard"
      color="primary"
      variant="tonal"
      class="text-none"
    >
      Back to overview
    </v-btn>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

