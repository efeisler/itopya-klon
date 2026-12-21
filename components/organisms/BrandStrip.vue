<script setup lang="ts">
// Organism: "Markanın Öne Çıkanları" logo şeridi.
import type { Brand } from '~/types'

defineProps<{ brands: Brand[]; title?: string }>()
</script>

<template>
  <section class="bs">
    <MoleculesSectionHeader :title="title ?? 'Markanın Öne Çıkanları'" />
    <div class="bs__grid">
      <NuxtLink v-for="b in brands" :key="b.slug" :to="`/marka/${b.slug}`" class="bs__item" :aria-label="b.name">
        <img :src="b.logo" :alt="b.name" loading="lazy" />
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.bs { margin: 32px 0; }
.bs__grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 12px; }
.bs__item { padding: 12px; background: #fff; border: 1px solid var(--c-border); border-radius: var(--radius); transition: border-color 0.2s; }
.bs__item:hover { border-color: var(--c-primary); }
@media (max-width: 1023px) {
  .bs__grid { grid-template-columns: repeat(4, 1fr); }
}
@media (max-width: 767px) {
  .bs__grid { grid-template-columns: repeat(3, 1fr); }
}
</style>
