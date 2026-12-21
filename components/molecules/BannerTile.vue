<script setup lang="ts">
// Molecule: tıklanabilir kampanya/kategori görseli.
withDefaults(defineProps<{ image: string; title: string; to: string; ratio?: string }>(), { ratio: '3 / 1' })
</script>

<template>
  <NuxtLink :to="to" class="bt" :aria-label="title">
    <AtomsImage :src="image" :alt="title" :ratio="ratio" fit="cover" />
  </NuxtLink>
</template>

<style scoped>
.bt { display: block; border-radius: var(--radius); overflow: hidden; transition: transform 0.2s; }
.bt:hover { transform: translateY(-2px); }
</style>
