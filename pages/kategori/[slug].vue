<script setup lang="ts">
// Sayfa: Kategori listeleme (SSR). Kategori bilgisi + filtre seçenekleri ve ürünler ayrı isteklerle çekilir;
// filtre/sıralama/sayfa URL'den okunur, değişince yalnızca ürün listesi yeniden çekilir.
import type { Category, Facet } from '~/types'

interface CategoryDetail {
  category: Category
  groupName: string
  facets: Facet[]
  priceRange: [number, number]
}

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const api = useApi()
const { filters } = useListingFilters()

const { data: detail, error } = await useAsyncData(`category-${slug.value}`, () => api.get<CategoryDetail>(`/categories/${slug.value}`), {
  watch: [slug]
})
if (error.value) {
  throw createError({ statusCode: error.value.statusCode, statusMessage: error.value.statusMessage, fatal: true })
}

const { data: products, status } = await useProductList(`category-products-${slug.value}`, { category: slug.value }, filters)

const name = computed(() => detail.value?.category.name ?? '')
useSeoMeta({
  title: () => `${name.value} Modelleri ve Fiyatları`,
  description: () => `${name.value} modelleri en uygun fiyatlarla, peşin fiyatına 6 taksit ve hızlı kargo avantajıyla.`,
  ogTitle: () => `${name.value} | itopya klon`,
  ogDescription: () => `${name.value} kategorisindeki tüm ürünler.`,
  ogImage: () => detail.value?.category.image
})
</script>

<template>
  <div class="container">
    <MoleculesBreadcrumb :items="[{ label: detail?.groupName ?? '' }, { label: name }]" />
    <h1 class="page-title">{{ name }}</h1>
    <OrganismsProductListing
      :result="products"
      :facets="detail?.facets"
      :price-range="detail?.priceRange"
      :loading="status === 'pending'"
    />
    <section class="seo-text card">
      <h2>{{ name }} Fiyatları</h2>
      <p>
        {{ name }} kategorisinde farklı marka ve modelleri karşılaştırarak ihtiyacınıza uygun ürünü seçebilirsiniz.
        Filtreleri kullanarak markaya, fiyata ve teknik özelliklere göre arama yapın. Tüm ürünlerde peşin fiyatına
        6 taksit ve 2.000 TL üzeri ücretsiz kargo avantajı sunulur. (Örnek metin)
      </p>
    </section>
  </div>
</template>

<style scoped>
.page-title { margin: 0 0 16px; font-size: 22px; }
.seo-text { margin-top: 24px; padding: 20px; font-size: 13px; color: var(--c-muted); line-height: 1.7; }
.seo-text h2 { color: var(--c-text); font-size: 16px; margin: 0 0 8px; }
</style>
