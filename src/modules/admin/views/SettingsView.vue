<template>
  <div>
    <div class="mb-6">
      <h1 class="page-title mb-1">Settings</h1>
      <div class="text-body-2 text-on-surface-muted">
        The rules LendMe is running with. They are set in the server configuration
        (<code>application.yaml</code> and environment variables), so they are shown here read-only.
      </div>
    </div>

    <v-progress-linear v-if="!settings" indeterminate color="primary" />
    <v-row v-else>
      <v-col v-for="group in groups" :key="group.title" cols="12" md="4">
        <v-card class="panel pa-5 h-100" elevation="0" rounded="lg">
          <div class="d-flex align-center ga-2 mb-4">
            <v-icon :icon="group.icon" color="primary" />
            <span class="text-subtitle-1 font-weight-bold">{{ group.title }}</span>
          </div>
          <div v-for="[label, value] in group.rows" :key="label" class="d-flex justify-space-between ga-4 text-body-2 py-2 border-b">
            <span class="text-on-surface-muted">{{ label }}</span>
            <span class="font-weight-medium text-end">{{ value }}</span>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import reportsApi from '../api/reportsApi'
import { runAction } from '@/modules/lending/runAction'

const settings = ref(null)

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/** "0 5 0 * * *" → "Every day at 00:05" (the only shape we use); anything else is shown as is. */
function describeCron(cron) {
  const [sec, min, hour, ...rest] = cron.split(' ')
  return sec === '0' && rest.join(' ') === '* * *' ? `Every day at ${hour.padStart(2, '0')}:${min.padStart(2, '0')}` : cron
}

const groups = computed(() => {
  const { loans, security, email } = settings.value
  return [
    {
      title: 'Loans', icon: 'mdi-cash-clock',
      rows: [
        ['Overdue', 'The day after the due date'],
        ['Defaulted', `${plural(loans.defaultAfterDays, 'day')} after the due date`],
        ['Status check', describeCron(loans.statusJobCron)],
        ['Time zone', loans.timeZone],
        ['Interest', 'Flat rate, set by each lender'],
        ['Payments', 'Outside LendMe; receipt recorded (M-Pesa, bank, cash)'],
      ],
    },
    {
      title: 'Sign-in & security', icon: 'mdi-shield-lock-outline',
      rows: [
        ['Login code', `Every login, valid ${plural(security.otpMinutes, 'minute')}`],
        ['Wrong codes allowed', security.otpMaxAttempts],
        ['New code after', plural(security.otpResendSeconds, 'second')],
        ['Wrong passwords before lock', security.maxFailedLogins],
        ['Lock lasts', plural(security.lockMinutes, 'minute')],
        ['Session refresh', `Every ${plural(security.accessTokenMinutes, 'minute')}`],
        ['Stay signed in for', plural(security.refreshTokenDays, 'day')],
      ],
    },
    {
      title: 'Email', icon: 'mdi-email-outline',
      rows: [
        ['Delivery', email.channel],
        ['Sent from', email.from],
        ['Emails', 'Codes, decisions, repayments, overdue/default, KYC'],
      ],
    },
  ]
})

onMounted(async () => {
  settings.value = await runAction(() => reportsApi.settings())
})
</script>
