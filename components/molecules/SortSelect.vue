<script setup lang="ts">
// Molecule: itopya sıralama seçenekleri.
import { SORT_LABELS, type SortOption } from '~/types'

const model = defineModel<SortOption>({ default: 'yeni' })
const options = (Object.keys(SORT_LABELS) as SortOption[]).map((value) => ({ value, label: SORT_LABELS[value] }))
const proxy = computed({
  get: () => model.value as string,
  set: (v: string) => (model.value = v as SortOption)
})
</script>

<template>
  <div class="sort">
    <label for="sort-select" class="sort__label">Sırala:</label>
    <AtomsSelect id="sort-select" v-model="proxy" :options="options" />
  </div>
</template>

<style scoped>
.sort { display: flex; align-items: center; gap: 8px; }
.sort__label { font-size: 13px; color: var(--c-muted); white-space: nowrap; }
.sort :deep(.select) { min-width: 210px; height: 38px; }
</style>
