<script setup lang="ts">
// Sayfa: Arama sonuçları (SSR). ?q= terimi + aynı filtre/sıralama/sayfalama altyapısı.
const route = useRoute()
const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const { filters } = useListingFilters(['q'])

const { data, status, error } = await useSearch(q, filters)

useSeoMeta({
  title: () => (q.value ? `"${q.value}" arama sonuçları` : 'Arama'),
  description: () => `${q.value} için arama sonuçları — itopya klon.`,
  ogTitle: () => `"${q.value}" arama sonuçları`,
  robots: 'noindex, follow'
})
</script>

<template>
  <div class="container">
    <MoleculesBreadcrumb :items="[{ label: 'Arama Sonuçları' }]" />
    <MoleculesEmptyState v-if="!q" icon="search" title="Ne aramıştınız?" text="Üstteki arama kutusuna ürün, kategori veya marka adı yazın." />
    <template v-else>
      <h1 class="page-title">"{{ q }}" için arama sonuçları</h1>
      <MoleculesEmptyState v-if="error" tone="error" icon="alert" title="Arama yapılamadı" :text="error.statusMessage" />
      <OrganismsProductListing
        v-else
        :result="data"
        :facets="data?.facets"
        :price-range="data?.priceRange"
        :loading="status === 'pending'"
        :keep-keys="['q']"
      />
    </template>
  </div>
</template>

<style scoped>
.page-title { margin: 0 0 16px; font-size: 20px; }
</style>
