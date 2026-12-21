<script setup lang="ts">
// Sayfa: Marka/mağaza sayfası (SSR). Marka başlığı, markanın kategorileri ve filtrelenebilir ürün listesi.
import type { Brand, Category, Paginated, ProductSummary } from '~/types'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const api = useApi()
const { filters } = useListingFilters(['kategori'])
const activeCategory = computed(() => (typeof route.query.kategori === 'string' ? route.query.kategori : undefined))

const { data: detail, error } = await useAsyncData(`brand-${slug.value}`, () =>
  api.get<{ brand: Brand; categories: Category[] }>(`/brands/${slug.value}`)
)
if (error.value) throw createError({ statusCode: error.value.statusCode, statusMessage: error.value.statusMessage, fatal: true })

// Marka filtresi sabit; kategori sekmesi seçilirse kategori de eklenir
const brandFilters = computed(() => ({ ...filters.value, brands: [slug.value] }))
const { data: products, status } = await useAsyncData(
  `brand-products-${slug.value}`,
  () => api.get<Paginated<ProductSummary>>('/products', {
    ...filtersToQuery(brandFilters.value),
    category: activeCategory.value,
    limit: 24
  }),
  { watch: [brandFilters, activeCategory], deep: true }
)

const brand = computed(() => detail.value?.brand)
useSeoMeta({
  title: () => `${brand.value?.name ?? ''} Ürünleri ve Fiyatları`,
  description: () => brand.value?.description ?? '',
  ogTitle: () => `${brand.value?.name ?? ''} | itopya klon`,
  ogImage: () => brand.value?.logo
})
</script>

<template>
  <div v-if="brand" class="container">
    <MoleculesBreadcrumb :items="[{ label: 'Markalar' }, { label: brand.name }]" />
    <header class="bh card">
      <img :src="brand.logo" :alt="brand.name" class="bh__logo" />
      <div>
        <h1>{{ brand.name }}</h1>
        <p>{{ brand.description }}</p>
      </div>
    </header>
    <nav class="bh__cats" aria-label="Marka kategorileri">
      <NuxtLink :to="{ query: {} }" class="bh__cat" :class="{ 'bh__cat--active': !activeCategory }">Tümü</NuxtLink>
      <NuxtLink
        v-for="c in detail?.categories"
        :key="c.slug"
        :to="{ query: { kategori: c.slug } }"
        class="bh__cat"
        :class="{ 'bh__cat--active': activeCategory === c.slug }"
      >
        {{ c.name }}
      </NuxtLink>
    </nav>
    <OrganismsProductListing :result="products" :loading="status === 'pending'" :keep-keys="['kategori']" />
  </div>
</template>

<style scoped>
.bh { display: flex; align-items: center; gap: 24px; padding: 20px 24px; margin-bottom: 16px; }
.bh__logo { width: 180px; border: 1px solid var(--c-border); border-radius: var(--radius); }
.bh h1 { margin: 0 0 6px; font-size: 24px; }
.bh p { margin: 0; color: var(--c-muted); }
.bh__cats { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.bh__cat { padding: 8px 14px; border: 1px solid var(--c-border); border-radius: 999px; background: #fff; font-size: 13px; }
.bh__cat--active, .bh__cat:hover { border-color: var(--c-primary); color: var(--c-primary); }
@media (max-width: 767px) {
  .bh { flex-direction: column; text-align: center; }
  .bh__logo { width: 140px; }
}
</style>
