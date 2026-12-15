<template>
  <div class="d-flex flex-wrap ga-2">
    <v-select v-model="receipt.method" :items="paymentMethods" label="Paid by" variant="outlined" density="compact"
              max-width="170" hide-details="auto" />
    <v-text-field v-model="receipt.reference" :label="method.value === 'MPESA' ? 'M-Pesa receipt' : 'Receipt / reference'"
                  :hint="method.hint" persistent-hint variant="outlined" density="compact" class="flex-grow-1"
                  :rules="[validReference]" @update:model-value="(v) => (receipt.reference = (v ?? '').toUpperCase())" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { methodOf, paymentMethods } from '../payment'

/** { method, reference } — edited in place by the parent's v-model. */
const receipt = defineModel({ type: Object, required: true })

const method = computed(() => methodOf(receipt.value.method))
const validReference = (v) => method.value.pattern.test((v ?? '').trim()) || method.value.hint
</script>
