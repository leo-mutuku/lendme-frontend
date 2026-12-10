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
          <component :is="Component" />
        </v-fade-transition>
      </router-view>
    </div>
  </v-main>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useDisplay } from 'vuetify'
import AuthService from '@/modules/auth/AuthService'
import navigation from '@/layouts/navigation'
import AppSidebar from '@/layouts/components/AppSidebar.vue'
import AppTopbar from '@/layouts/components/AppTopbar.vue'

const { mdAndUp } = useDisplay()
const drawer = ref(mdAndUp.value)

const user = AuthService.user
const menu = computed(() => navigation[user?.role] ?? navigation.borrower)
</script>

<style scoped>
.dashboard-layout__page {
  max-width: 1280px;
}
</style>