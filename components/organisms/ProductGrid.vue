<script setup lang="ts">
// Organism: listeleme ızgarası. Yükleniyor → iskelet, boş → EmptyState. Sepet/liste işlemleri burada bağlanır.
import type { ProductSummary } from '~/types'

withDefaults(defineProps<{ products: ProductSummary[]; loading?: boolean; columns?: 3 | 4 | 5 }>(), {
  loading: false,
  columns: 4
})
const { addToCart, toggleFavorite, isFavorite } = useCart()
const ui = useUiStore()
</script>

<template>
  <div v-if="loading" class="grid" :class="`grid--${columns}`">
    <MoleculesProductCardSkeleton v-for="i in columns * 2" :key="i" />
  </div>
  <MoleculesEmptyState
    v-else-if="!products.length"
    icon="search"
    title="Ürün bulunamadı"
    text="Seçtiğiniz kriterlere uygun ürün bulunamadı. Filtreleri değiştirmeyi deneyin."
  />
  <div v-else class="grid" :class="`grid--${columns}`">
    <MoleculesProductCard
      v-for="p in products"
      :key="p.id"
      :product="p"
      :favorite="isFavorite(p.id)"
      @add-to-cart="addToCart(p)"
      @toggle-favorite="toggleFavorite(p.id)"
      @quick-view="ui.openQuickView(p)"
    />
  </div>
</template>

<style scoped>
.grid { display: grid; gap: 16px; }
.grid--3 { grid-template-columns: repeat(3, 1fr); }
.grid--4 { grid-template-columns: repeat(4, 1fr); }
.grid--5 { grid-template-columns: repeat(5, 1fr); }
@media (max-width: 1023px) {
  .grid--4, .grid--5 { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 767px) {
  .grid { grid-template-columns: repeat(2, 1fr) !important; gap: 10px; }
}
</style>
