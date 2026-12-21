<script setup lang="ts">
// Atom: yükleniyor göstergesi.
withDefaults(defineProps<{ size?: number }>(), { size: 32 })
</script>

<template>
  <span class="spinner" role="status" :style="{ width: `${size}px`, height: `${size}px` }">
    <span class="sr-only">Yükleniyor</span>
  </span>
</template>

<style scoped>
.spinner {
  display: inline-block;
  border: 3px solid var(--c-border);
  border-top-color: var(--c-primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
