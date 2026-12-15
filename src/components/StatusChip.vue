<template>
  <span
    class="status-chip"
    :class="[`text-${style[1]}`, `bg-${style[2]}`]"
  >
    <span class="status-chip__dot" />
    {{ style[0] }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, required: true },
})

// status → [label, text colour, background colour]. Backend statuses arrive in UPPER_CASE.
const styles = {
  open: ['Open', 'success', 'success-soft'],
  approved: ['Approved', 'success', 'success-soft'],
  submitted: ['Submitted', 'warning', 'warning-soft'],
  paused: ['Paused', 'on-surface-muted', 'border-subtle'],
  closed: ['Closed', 'on-surface-muted', 'border-subtle'],
  exhausted: ['Fully lent', 'on-surface-muted', 'border-subtle'],
  withdrawn: ['Withdrawn', 'on-surface-muted', 'border-subtle'],
  rejected: ['Rejected', 'error', 'warning-soft'],
  defaulted: ['Defaulted', 'error', 'warning-soft'],
  active: ['Active', 'success', 'success-soft'],
  repaid: ['Repaid', 'success', 'success-soft'],
  confirmed: ['Confirmed', 'success', 'success-soft'],
  completed: ['Completed', 'success', 'success-soft'],
  overdue: ['Overdue', 'warning', 'warning-soft'],
  pending: ['Pending', 'warning', 'warning-soft'],
  under_review: ['Under review', 'warning', 'warning-soft'],
  failed: ['Failed', 'error', 'warning-soft'],
  // members (admin)
  kyc_pending: ['Waiting for KYC', 'warning', 'warning-soft'],
  verified: ['Verified', 'success', 'success-soft'],
  email_not_verified: ['Email not confirmed', 'on-surface-muted', 'border-subtle'],
  disabled: ['Disabled', 'error', 'warning-soft'],
}

const style = computed(() => styles[props.status.toLowerCase()] ?? [props.status, 'on-surface-muted', 'border-subtle'])
</script>


<style scoped>
.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  font-weight: 600;
  white-space: nowrap;
}

.status-chip__dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: currentColor;
}
</style>