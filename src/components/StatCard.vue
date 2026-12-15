<template>
  <v-card
    class="stat-card pa-6"
    elevation="0"
    rounded="lg"
    height="100%"
  >
    <v-skeleton-loader
      v-if="loading"
      type="text, heading, text"
      class="bg-transparent"
    />
    <template v-else>
      <div class="text-body-2 text-on-surface-muted mb-4">
        {{ label }}
      </div>
      <div
        class="stat-card__value mb-3"
        :class="`stat-card__value--${tone}`"
      >
        {{ value }}
      </div>
      <div
        v-if="caption"
        class="text-caption text-on-surface-muted"
      >
        {{ caption }}
      </div>
    </template>
  </v-card>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], required: true },
  caption: { type: String, default: '' },
  tone: { type: String, default: 'default' }, // 'default' | 'warning' | 'success'
  loading: { type: Boolean, default: false },
})
</script>


<style scoped>
.stat-card {
  border: 1px solid rgb(var(--v-theme-border-subtle));
}

.stat-card__value {
  font-size: 1.75rem;
  font-weight: 600;
  line-height: 1.2;
  color: rgb(var(--v-theme-primary));
}

.stat-card__value--warning {
  color: rgb(var(--v-theme-warning));
}

.stat-card__value--success {
  color: rgb(var(--v-theme-success));
}
</style>