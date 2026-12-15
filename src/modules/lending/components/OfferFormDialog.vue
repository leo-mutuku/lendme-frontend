<template>
  <v-dialog v-model="open" max-width="560">
    <v-card class="pa-6" rounded="lg">
      <h2 class="text-h6 font-weight-bold mb-4">Create an offer</h2>
      <v-form ref="form" @submit.prevent="submit">
        <v-text-field v-model.trim="offer.title" label="Title" :rules="[required]" :error-messages="errors.title" variant="outlined" density="comfortable" />
        <v-textarea v-model.trim="offer.description" label="Description (optional)" rows="2" auto-grow variant="outlined" density="comfortable" />
        <v-row dense>
          <v-col cols="6">
            <v-text-field v-model.number="offer.minAmount" label="Smallest loan (KES)" type="number" :rules="[positive]" :error-messages="errors.minAmount" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="6">
            <v-text-field v-model.number="offer.maxAmount" label="Largest loan (KES)" type="number" :rules="[positive, atLeastMin]" :error-messages="errors.maxAmount" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="6">
            <v-text-field v-model.number="offer.totalAmount" label="Total to lend (KES)" type="number" :rules="[positive, atLeastMax]" :error-messages="errors.totalAmount" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="6">
            <v-text-field v-model.number="offer.interestRatePercent" label="Flat interest (%)" type="number" :rules="[rate]" :error-messages="errors.interestRatePercent" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="6">
            <v-text-field v-model.number="offer.minTermMonths" label="Shortest term (months)" type="number" :rules="[months]" variant="outlined" density="comfortable" />
          </v-col>
          <v-col cols="6">
            <v-text-field v-model.number="offer.maxTermMonths" label="Longest term (months)" type="number" :rules="[months, atLeastMinTerm]" variant="outlined" density="comfortable" />
          </v-col>
        </v-row>
        <div class="d-flex justify-end ga-2 mt-2">
          <v-btn variant="text" class="text-none" @click="open = false">Cancel</v-btn>
          <v-btn type="submit" color="secondary" class="text-none font-weight-bold" elevation="0" :loading="saving">Publish offer</v-btn>
        </div>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { toast } from 'vue3-toastify'
import offersApi from '../api/offersApi'
import { errorMessage, fieldErrors } from '@/stores/auth'

const emit = defineEmits(['created'])
const open = defineModel({ type: Boolean, default: false })

const blank = () => ({
  title: '', description: '', minAmount: 1000, maxAmount: 20000, totalAmount: 100000,
  interestRatePercent: 10, minTermMonths: 1, maxTermMonths: 12,
})
const offer = reactive(blank())
const form = ref(null)
const saving = ref(false)
const errors = ref({})

const required = (v) => !!v || 'Required'
const positive = (v) => v > 0 || 'Must be more than 0'
const rate = (v) => (v >= 0 && v <= 100) || 'Between 0 and 100'
const months = (v) => (Number.isInteger(v) && v >= 1 && v <= 120) || 'Whole months, 1 to 120'
const atLeastMin = (v) => v >= offer.minAmount || 'Must be at least the smallest loan'
const atLeastMax = (v) => v >= offer.maxAmount || 'Must be at least the largest loan'
const atLeastMinTerm = (v) => v >= offer.minTermMonths || 'Must be at least the shortest term'

watch(open, (isOpen) => {
  if (isOpen) {
    Object.assign(offer, blank())
    errors.value = {}
  }
})

async function submit() {
  const { valid } = await form.value.validate()
  if (!valid) return
  saving.value = true
  try {
    const created = await offersApi.create(offer)
    toast.success('Offer published')
    emit('created', created)
    open.value = false
  } catch (error) {
    errors.value = fieldErrors(error)
    toast.error(errorMessage(error))
  } finally {
    saving.value = false
  }
}
</script>
