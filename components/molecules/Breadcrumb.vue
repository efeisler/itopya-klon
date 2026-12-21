<script setup lang="ts">
// Molecule: Anasayfa / Grup / Kategori gezinti yolu.
import type { BreadcrumbItem } from '~/types'

defineProps<{ items: BreadcrumbItem[] }>()
</script>

<template>
  <nav class="bc" aria-label="Gezinti yolu">
    <ol>
      <li><NuxtLink to="/">Anasayfa</NuxtLink></li>
      <li v-for="(item, i) in items" :key="i">
        <AtomsIcon name="chevron-right" :size="12" />
        <NuxtLink v-if="item.to" :to="item.to">{{ item.label }}</NuxtLink>
        <span v-else aria-current="page">{{ item.label }}</span>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.bc ol {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 12px 0;
  padding: 0;
  list-style: none;
  font-size: 12px;
  color: var(--c-muted);
}
.bc li { display: flex; align-items: center; gap: 6px; }
.bc a:hover { color: var(--c-primary); }
.bc span { color: var(--c-text); }
</style>
