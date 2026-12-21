<script setup lang="ts">
// Molecule: ana sayfa bölüm başlığı + "Tümünü Gör" bağlantısı.
defineProps<{ title: string; link?: string }>()
</script>

<template>
  <header class="sh">
    <h2 class="sh__title">{{ title }}</h2>
    <NuxtLink v-if="link" :to="link" class="sh__link">
      Tümünü Gör <AtomsIcon name="chevron-right" :size="14" />
    </NuxtLink>
  </header>
</template>

<style scoped>
.sh {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
  padding-bottom: 10px;
  border-bottom: 2px solid var(--c-border);
  position: relative;
}
.sh::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -2px;
  width: 80px;
  height: 2px;
  background: var(--c-primary);
}
.sh__title { margin: 0; font-size: 18px; font-weight: 700; }
.sh__link { display: flex; align-items: center; gap: 4px; font-size: 13px; color: var(--c-primary); font-weight: 600; }
</style>
