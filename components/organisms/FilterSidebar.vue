<script setup lang="ts">
// Organism: filtre paneli (masaüstünde sol sütun, mobilde çekmece içinde aynı bileşen).
// Seçili filtreler v-model ile sayfaya (URL sorgusuna) bağlanır.
import type { Facet } from '~/types'
import type { ListingFilters } from '~/composables/useProducts'

const props = defineProps<{ facets: Facet[]; priceRange?: [number, number] }>()
const filters = defineModel<ListingFilters>({ required: true })
const catalog = useCatalogStore()

const brandLabels = computed(() => Object.fromEntries(catalog.brands.map((b) => [b.slug, b.name])))

function selectedFor(key: string): string[] {
  return key === 'brand' ? filters.value.brands : (filters.value.specs[key] ?? [])
}
function update(key: string, values: string[]): void {
  if (key === 'brand') {
    filters.value = { ...filters.value, brands: values, page: 1 }
  } else {
    const specs = { ...filters.value.specs, [key]: values }
    if (!values.length) delete specs[key]
    filters.value = { ...filters.value, specs, page: 1 }
  }
}
function applyPrice(range: { min?: number; max?: number }): void {
  filters.value = { ...filters.value, minPrice: range.min, maxPrice: range.max, page: 1 }
}
function toggleStock(value: boolean): void {
  filters.value = { ...filters.value, inStock: value, page: 1 }
}

const visibleFacets = computed(() => props.facets.filter((f) => f.options.length > 0))
</script>

<template>
  <aside class="fs" aria-label="Filtreler">
    <div class="fs__stock">
      <AtomsCheckbox :model-value="filters.inStock" label="Sadece stoktakiler" @update:model-value="toggleStock" />
    </div>
    <MoleculesPriceRangeFilter
      :min="filters.minPrice"
      :max="filters.maxPrice"
      :placeholder-min="priceRange?.[0]"
      :placeholder-max="priceRange?.[1]"
      @apply="applyPrice"
    />
    <MoleculesFilterGroup
      v-for="f in visibleFacets"
      :key="f.key"
      :title="f.label"
      :options="f.options"
      :labels="f.key === 'brand' ? brandLabels : {}"
      :model-value="selectedFor(f.key)"
      @update:model-value="update(f.key, $event)"
    />
  </aside>
</template>

<style scoped>
.fs { background: #fff; border-radius: var(--radius); padding: 4px 16px 8px; }
.fs__stock { padding: 12px 0; border-bottom: 1px solid var(--c-border); }
</style>
