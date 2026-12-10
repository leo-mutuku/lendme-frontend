<template>
  <v-navigation-drawer
    v-model="open"
    :permanent="permanent"
    color="primary"
    width="248"
    class="app-sidebar"
  >
    <div class="pa-4">
      <!-- Workspace card -->
      <div class="app-sidebar__workspace pa-4 mb-4">
        <p class="app-sidebar__overline">
          Your workspace
        </p>
        <p class="text-body-1 font-weight-bold">
          {{ menu.account }}
        </p>
      </div>

      <!-- Menu -->
      <v-list
        nav
        density="comfortable"
        bg-color="transparent"
        class="pa-0"
      >
        <v-list-item
          v-for="item in menu.items"
          :key="item.to"
          :to="item.to"
          :prepend-icon="item.icon"
          :title="item.title"
          :exact="item.to === '/dashboard'"
          rounded="lg"
          active-class="app-sidebar__item--active"
          class="app-sidebar__item mb-1"
        >
          <template #append>
            <span class="app-sidebar__dot" />
          </template>
        </v-list-item>
      </v-list>

      <!-- Trust card -->
      <div class="app-sidebar__workspace pa-4 mt-6">
        <v-icon
          icon="mdi-shield-check-outline"
          color="secondary"
          class="mb-2"
        />
        <p class="text-body-2 font-weight-bold mb-1">
          Built on trust.
        </p>
        <p class="text-caption app-sidebar__muted">
          Clear terms. Verified members. Every shilling accounted for.
        </p>
      </div>

      <v-btn
        variant="text"
        size="small"
        class="text-none mt-4 px-1 app-sidebar__muted"
        append-icon="mdi-logout"
        @click="AuthService.logout()"
      >
        Sign out
      </v-btn>
    </div>
  </v-navigation-drawer>
</template>

<script setup>
import AuthService from '@/modules/auth/AuthService'

defineProps({
  menu: { type: Object, required: true }, // one entry from layouts/navigation.js
  permanent: { type: Boolean, default: true },
})

const open = defineModel({ type: Boolean, default: true })
</script>

<style scoped>
.app-sidebar__workspace {
  background: rgba(0, 0, 0, 0.18);
  border-radius: 10px;
}

.app-sidebar__overline {
  font-size: 0.6875rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.7;
}

.app-sidebar__muted {
  opacity: 0.8;
}

.app-sidebar__item {
  font-size: 0.875rem;
  opacity: 0.85;
}

.app-sidebar__item :deep(.v-list-item-title) {
  font-size: 0.875rem;
}

.app-sidebar__dot {
  display: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgb(var(--v-theme-secondary));
}

.app-sidebar__item--active {
  opacity: 1;
  background: rgb(var(--v-theme-primary-light));
  font-weight: 600;
}

.app-sidebar__item--active :deep(.v-list-item__overlay) {
  opacity: 0;
}

.app-sidebar__item--active .app-sidebar__dot {
  display: block;
}
</style>