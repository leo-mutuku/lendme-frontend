<template>
  <v-main class="auth-layout bg-surface">
    <div class="d-flex fill-height">
      <AuthBrandPanel class="d-none d-md-flex" />

      <section class="auth-layout__content d-flex flex-column flex-grow-1">
        <div class="d-flex d-md-none align-center ga-2 pa-6">
          <v-avatar
            color="primary"
            rounded="lg"
            size="36"
          >
            <v-icon
              icon="mdi-handshake-outline"
              size="20"
            />
          </v-avatar>
          <span class="text-h6 font-weight-bold text-primary">LendMe</span>
        </div>

        <div class="d-flex flex-grow-1 align-center justify-center px-6 py-10">
          <div class="auth-layout__form">
            <router-view v-slot="{ Component }">
              <v-fade-transition mode="out-in">
                <component :is="Component" />
              </v-fade-transition>
            </router-view>
          </div>
        </div>
      </section>
    </div>
  </v-main>
</template>

<script setup>
import AuthBrandPanel from '@/layouts/components/AuthBrandPanel.vue'
import '@/styles/auth.css'
</script>


<style scoped>
.auth-layout {
  min-height: 100vh;
}

.auth-layout__content {
  min-height: 100vh;
  overflow-y: auto;
}

.auth-layout__form {
  width: 100%;
  max-width: 480px;
}
</style>