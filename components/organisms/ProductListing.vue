<script setup lang="ts">
// Organism: listeleme düzeni — sol filtre paneli, üst araç çubuğu (adet, sıralama), seçili filtre etiketleri,
// ürün ızgarası, sayfalama ve mobil filtre çekmecesi. Kategori, marka ve arama sayfalarında ortak.
import type { Facet, Paginated, ProductSummary } from '~/types'

const props = withDefaults(
  defineProps<{
    result: Paginated<ProductSummary> | null | undefined
    facets?: Facet[]
    priceRange?: [number, number]
    loading?: boolean
    keepKeys?: string[]
  }>(),
  { facets: () => [], priceRange: undefined, loading: false, keepKeys: () => [] }
)

const { filters, activeTags, removeTag, clearAll, setPage, setSort } = useListingFilters(props.keepKeys)
const ui = useUiStore()
const catalog = useCatalogStore()
const filterDrawerOpen = computed(() => ui.drawer === 'filters')

const sort = computed({ get: () => filters.value.sort, set: setSort })
const tagLabel = (key: string, value: string): string => (key === 'brand' ? catalog.brandName(value) : `${key}: ${value}`)
</script>

<template>
  <div class="pl">
    <OrganismsFilterSidebar v-model="filters" class="pl__side" :facets="facets" :price-range="priceRange" />

    <section class="pl__main">
      <div class="pl__toolbar card">
        <span class="pl__count"><strong>{{ result?.meta.total ?? 0 }}</strong> ürün bulundu</span>
        <button type="button" class="pl__filter-btn" @click="ui.openDrawer('filters')">
          <AtomsIcon name="filter" :size="16" /> Filtreler
          <AtomsBadge v-if="activeTags.length" tone="primary">{{ activeTags.length }}</AtomsBadge>
        </button>
        <MoleculesSortSelect v-model="sort" />
      </div>

      <div v-if="activeTags.length" class="pl__tags">
        <AtomsTag v-for="t in activeTags" :key="`${t.key}-${t.value}`" removable @remove="removeTag(t.key, t.value)">
          {{ tagLabel(t.key, t.value) }}
        </AtomsTag>
        <button type="button" class="pl__clear" @click="clearAll">Tümünü Temizle</button>
      </div>

      <OrganismsProductGrid :products="result?.items ?? []" :loading="loading" />

      <MoleculesPagination v-if="result && !loading" :page="result.meta.page" :total-pages="result.meta.totalPages" @change="setPage" />
    </section>

    <MoleculesDrawerShell :open="filterDrawerOpen" title="Filtreler" side="left" @close="ui.closeDrawer()">
      <OrganismsFilterSidebar v-model="filters" :facets="facets" :price-range="priceRange" />
      <template #footer>
        <div class="pl__drawer-actions">
          <AtomsButton variant="outline" block @click="clearAll">Temizle</AtomsButton>
          <AtomsButton block @click="ui.closeDrawer()">{{ result?.meta.total ?? 0 }} Ürünü Göster</AtomsButton>
        </div>
      </template>
    </MoleculesDrawerShell>
  </div>
</template>

<style scoped>
.pl { display: grid; grid-template-columns: 260px 1fr; gap: 20px; align-items: start; }
.pl__main { min-width: 0; }
.pl__toolbar { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px 14px; margin-bottom: 12px; }
.pl__count { font-size: 13px; }
.pl__filter-btn { display: none; align-items: center; gap: 6px; padding: 8px 12px; border: 1px solid var(--c-border); border-radius: var(--radius-sm); background: #fff; cursor: pointer; font-weight: 600; }
.pl__tags { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 12px; }
.pl__clear { border: 0; background: none; color: var(--c-primary); font-size: 12px; cursor: pointer; }
.pl__drawer-actions { display: grid; grid-template-columns: 1fr 2fr; gap: 8px; }
@media (max-width: 1023px) {
  .pl { grid-template-columns: 1fr; }
  .pl__side { display: none; }
  .pl__filter-btn { display: inline-flex; }
}
@media (max-width: 767px) {
  .pl__toolbar { flex-wrap: wrap; }
  .pl__count { flex-basis: 100%; }
  .pl__toolbar :deep(.sort__label) { display: none; }
  .pl__toolbar :deep(.select) { min-width: 0; }
}
</style>
