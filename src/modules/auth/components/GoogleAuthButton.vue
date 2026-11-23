<template>
  <v-btn
    block
    size="large"
    variant="outlined"
    prepend-icon="mdi-google"
    class="text-none"
    @click="$emit('click')"
  >
    {{ label }}
  </v-btn>
</template>

<script setup>
defineProps({
  label: { type: String, default: 'Continue with Google' },
})

defineEmits(['click'])
</script>
