<script setup lang="ts">
// Atom: site logosu, ana sayfaya bağlantı.
withDefaults(defineProps<{ height?: number }>(), { height: 34 })
</script>

<template>
  <NuxtLink to="/" class="logo" aria-label="Ana sayfa">
    <img src="/images/logo.svg" alt="itopya" :style="{ height: `${height}px` }" />
  </NuxtLink>
</template>

<style scoped>
.logo { display: inline-flex; align-items: center; }
.logo img { width: auto; }
</style>
