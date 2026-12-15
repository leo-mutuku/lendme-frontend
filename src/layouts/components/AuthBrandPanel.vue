
<template>
  <aside class="brand-panel bg-primary flex-column justify-space-between pa-10">
    <div>
      <div class="d-flex align-center ga-3 mb-12">
        <img
          :src="logoMark"
          alt=""
          width="40"
          height="40"
        >
        <span class="text-h6 font-weight-bold">LendMe</span>
      </div>

      <h1 class="brand-panel__headline mb-4">
        A little support.<br>
        A lot of possibility.
      </h1>
      <p class="text-body-1 mb-10 brand-panel__muted">
        Borrow with confidence. Lend with care.
      </p>

      <v-img
        :src="heroImage"
        alt="A trader at her vegetable stall"
        aspect-ratio="1.6"
        cover
        rounded="xl"
        class="mb-10"
      />

      <ul class="brand-panel__list">
        <li
          v-for="point in trustPoints"
          :key="point"
          class="d-flex align-center ga-3 mb-3"
        >
          <v-icon
            icon="mdi-shield-check-outline"
            color="secondary"
            size="20"
          />
          <span class="text-body-2 brand-panel__muted">{{ point }}</span>
        </li>
      </ul>
    </div>

    <p class="text-caption brand-panel__muted mt-8">
      © {{ year }} LendMe · Privacy · Terms
    </p>
  </aside>
</template>

<script setup>
import heroImage from '@/assets/images/auth-hero.jpg'
import logoMark from '@/assets/images/lendme-logo-mark.svg'

const trustPoints = [
  'Clear terms, from the start',
  'Verified people, real possibility',
]

const year = new Date().getFullYear()
</script>

<style scoped>
.brand-panel {
  width: 37.5%;
  max-width: 560px;
  min-height: 100vh;
  position: sticky;
  top: 0;
}

.brand-panel__headline {
  font-size: 2.5rem;
  font-weight: 600;
  line-height: 1.25;
}

.brand-panel__muted {
  opacity: 0.8;
}

.brand-panel__list {
  list-style: none;
  padding: 0;
}
</style>