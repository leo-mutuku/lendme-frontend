<template>
  <AppTopbar
    :user="user"
    :workspace="menu.workspace"
    @toggle-menu="drawer = !drawer"
  />

  <AppSidebar
    v-model="drawer"
    :menu="menu"
    :permanent="mdAndUp"
  />

  <v-main class="bg-background">
    <div class="dashboard-layout__page pa-6 pa-md-8">
      <router-view v-slot="{ Component }">
        <v-fade-transition mode="out-in">
          <component :is="Component" :key="`${user?.role}:${$route.fullPath}`" />
        </v-fade-transition>
      </router-view>
    </div>
  </v-main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth'
import navigation from '@/layouts/navigation'
import AppSidebar from '@/layouts/components/AppSidebar.vue'
import AppTopbar from '@/layouts/components/AppTopbar.vue'

const { mdAndUp } = useDisplay()
const drawer = ref(mdAndUp.value)

const auth = useAuthStore()
const user = computed(() => auth.user)  // reactive: the menu changes when the user switches workspace
const menu = computed(() => navigation[user.value?.role] ?? navigation.borrower)
</script>

<style scoped>
.dashboard-layout__page {
  max-width: 1600px;
  margin-inline: auto;
}
</style>