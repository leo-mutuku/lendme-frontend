<template>
  <div>
    <p class="auth-label mb-2">
      I want to
    </p>

    <v-item-group
      v-model="role"
      mandatory
      class="role-selector"
      role="radiogroup"
      aria-label="Account type"
    >
      <v-item
        v-for="option in options"
        :key="option.value"
        v-slot="{ isSelected, toggle }"
        :value="option.value"
      >
        <button
          type="button"
          role="radio"
          :aria-checked="isSelected"
          class="role-card d-flex align-center ga-3 pa-4 text-left"
          :class="{ 'role-card--selected': isSelected }"
          @click="toggle"
        >
          <v-icon
            :icon="isSelected ? 'mdi-radiobox-marked' : 'mdi-radiobox-blank'"
            :color="isSelected ? 'primary' : 'border-subtle'"
            size="20"
          />
          <span>
            <span class="d-block text-body-2 font-weight-bold text-on-surface">{{ option.title }}</span>
            <span class="d-block text-caption text-on-surface-muted">{{ option.description }}</span>
          </span>
        </button>
      </v-item>
    </v-item-group>
  </div>
</template>

<script setup>
const role = defineModel({ type: String, default: 'borrower' })

const options = [
  { value: 'borrower', title: 'Borrow', description: 'Get support from verified lenders' },
  { value: 'lender', title: 'Lend', description: 'Support members and earn fair returns' },
]
</script>

<style scoped>
.auth-label {
  display: block;
  font-size: 0.8125rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
}

.role-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.role-card {
  width: 100%;
  border: 1px solid rgb(var(--v-theme-border-subtle));
  border-radius: 8px;
  background: rgb(var(--v-theme-surface));
  transition: border-color 0.15s, background-color 0.15s;
}

.role-card:hover {
  border-color: rgb(var(--v-theme-primary-light));
}

.role-card:focus-visible {
  outline: 2px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}

.role-card--selected {
  border: 2px solid rgb(var(--v-theme-primary));
  background: rgb(var(--v-theme-primary-tint));
}

@media (max-width: 480px) {
  .role-selector {
    grid-template-columns: 1fr;
  }
}
</style>
