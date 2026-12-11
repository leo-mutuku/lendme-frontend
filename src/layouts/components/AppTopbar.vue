<template>
  <v-app-bar flat height="72" color="surface" class="app-topbar">
    <v-app-bar-nav-icon class="d-md-none" color="primary" @click="$emit('toggle-menu')" />

    <router-link to="/dashboard" class="d-flex align-center ga-3 ml-4 mr-8 text-decoration-none">
      <img :src="logoMark" alt="" width="36" height="36" />
      <span class="text-h6 font-weight-bold text-primary">LendMe</span>
    </router-link>

    <span class="text-body-2 text-on-surface-muted d-none d-sm-inline">{{ workspace }}</span>

    <v-spacer />

    <span class="text-caption text-on-surface-muted d-none d-md-inline mr-4">KES · Kenya</span>

    <v-btn icon variant="text" aria-label="Notifications" class="mr-2">
      <v-badge dot color="secondary">
        <v-icon icon="mdi-bell-outline" color="on-surface" />
      </v-badge>
    </v-btn>

    <v-divider vertical class="mx-3 my-5" />

    <v-menu location="bottom end">
      <template #activator="{ props: menuProps }">
        <v-btn v-bind="menuProps" variant="text" height="56" class="text-none mr-4 px-2">
          <v-avatar color="primary-tint" size="40" class="mr-3">
            <span class="text-body-2 font-weight-bold text-primary">{{ initials(fullName) }}</span>
          </v-avatar>
          <span class="d-none d-sm-flex flex-column align-start">
            <span class="text-body-2 font-weight-bold text-on-surface">{{ fullName }}</span>
            <span class="text-caption text-on-surface-muted">{{ roleLabel }}</span>
          </span>
          <v-icon icon="mdi-chevron-down" color="on-surface" class="ml-2" />
        </v-btn>
      </template>

      <v-list density="compact" min-width="220">
        <template v-if="otherWorkspaces.length">
          <v-list-subheader>Switch to</v-list-subheader>
          <v-list-item v-for="w in otherWorkspaces" :key="w" :prepend-icon="WORKSPACES[w].icon"
                       :title="WORKSPACES[w].title" @click="switchTo(w)" />
          <v-divider class="my-1" />
        </template>
        <v-list-item to="/profile" prepend-icon="mdi-account-circle-outline" title="Profile & settings" />
        <v-list-item prepend-icon="mdi-logout" title="Sign out" @click="auth.logout()" />
      </v-list>
    </v-menu>
  </v-app-bar>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore, workspacesOf } from '@/stores/auth'
import { initials } from '@/utils/format'
import logoMark from '@/assets/images/lendme-logo-mark.svg'

const props = defineProps({
  user: { type: Object, default: null },
  workspace: { type: String, default: '' },
})
defineEmits(['toggle-menu'])

const fullName = computed(() => [props.user?.first_name, props.user?.last_name].filter(Boolean).join(' ') || 'LendMe member')
const WORKSPACES = {
  borrower: { title: 'Borrower', label: 'Borrowing', icon: 'mdi-hand-coin-outline' },
  lender: { title: 'Lender', label: 'Lending', icon: 'mdi-bank-outline' },
  admin: { title: 'Admin console', label: 'Administrator', icon: 'mdi-shield-crown-outline' },
}
const roleLabel = computed(() => WORKSPACES[props.user?.role]?.label ?? '')
const otherWorkspaces = computed(() => workspacesOf(props.user).filter((w) => w !== props.user?.role))

const auth = useAuthStore()
const router = useRouter()

async function switchTo(workspace) {
  if (await auth.switchWorkspace(workspace)) router.push({ name: 'dashboard' })
}
</script>

<style scoped>
.app-topbar {
  border-bottom: 1px solid rgb(var(--v-theme-border-subtle));
}
</style>