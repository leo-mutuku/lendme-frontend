<template>
  <v-dialog v-model="open" max-width="480">
    <v-card v-if="offer" class="pa-6" rounded="lg">
      <h2 class="text-h6 font-weight-bold mb-1">Apply to “{{ offer.title }}”</h2>
      <p class="text-body-2 text-on-surface-muted mb-4">From {{ offer.lender.name }} · {{ offer.interestRatePercent }}% flat interest</p>
      <v-form ref="form" @submit.prevent="submit">
        <v-text-field v-model.number="request.amount" type="number" label="Amount (KES)" variant="outlined" density="comfortable"
                      :rules="[inRange]" :hint="`${formatKES(offer.minAmount)} to ${formatKES(maxAllowed)}`" persistent-hint class="mb-2" />
        <v-text-field v-model.number="request.termMonths" type="number" label="Term (months)" variant="outlined" density="comfortable"
                      :rules="[termInRange]" :hint="`${offer.minTermMonths} to ${offer.maxTermMonths} months`" persistent-hint class="mb-2" />
        <v-text-field v-model.trim="request.purpose" label="What is the loan for?" variant="outlined" density="comfortable"
                      :rules="[(v) => !!v || 'Required']" />
        <v-alert v-if="request.amount > 0" type="info" variant="tonal" density="compact" class="my-2">
          Interest {{ formatKES(interest) }} · you repay <strong>{{ formatKES(request.amount + interest) }}</strong>
        </v-alert>
        <div class="d-flex justify-end ga-2 mt-2">
          <v-btn variant="text" class="text-none" @click="open = false">Cancel</v-btn>
          <v-btn type="submit" color="secondary" class="text-none font-weight-bold" elevation="0" :loading="saving">Send application</v-btn>
        </div>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import applicationsApi from '../api/applicationsApi'
import { runAction } from '../runAction'
import { formatKES } from '@/utils/format'

const props = defineProps({ offer: { type: Object, default: null } })
const emit = defineEmits(['applied'])
const open = defineModel({ type: Boolean, default: false })

const request = reactive({ amount: 0, termMonths: 1, purpose: '' })
const form = ref(null)
const saving = ref(false)

// The offer can't lend more than it has left.
const maxAllowed = computed(() => Math.min(props.offer?.maxAmount ?? 0, props.offer?.availableAmount ?? 0))
const interest = computed(() => Math.round(request.amount * (props.offer?.interestRatePercent ?? 0)) / 100)

const inRange = (v) => (v >= props.offer.minAmount && v <= maxAllowed.value) || 'Outside this offer’s range'
const termInRange = (v) => (Number.isInteger(v) && v >= props.offer.minTermMonths && v <= props.offer.maxTermMonths) || 'Outside this offer’s terms'

watch(open, (isOpen) => {
  if (isOpen && props.offer) {
    Object.assign(request, { amount: props.offer.minAmount, termMonths: props.offer.minTermMonths, purpose: '' })
  }
})

async function submit() {
  const { valid } = await form.value.validate()
  if (!valid) return
  saving.value = true
  const created = await runAction(() => applicationsApi.apply({ offerId: props.offer.id, ...request }),
      'Application sent. The lender will review it.')
  saving.value = false
  if (created) {
    open.value = false
    emit('applied', created)
  }
}
</script>
