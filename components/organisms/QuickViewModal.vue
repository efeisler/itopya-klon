<script setup lang="ts">
// Organism: hızlı ürün önizleme modalı (ürün kartındaki "Hızlı Bakış").
const ui = useUiStore()
const { addToCart, toggleFavorite, isFavorite } = useCart()
const open = computed(() => ui.modal === 'quick-view' && ui.quickViewProduct !== null)
const product = computed(() => ui.quickViewProduct)
const qty = ref(1)
watch(product, () => (qty.value = 1))

function add(): void {
  if (!product.value) return
  addToCart(product.value, qty.value)
}
</script>

<template>
  <MoleculesModalShell :open="open" title="Hızlı Bakış" width="860px" @close="ui.closeModal()">
    <div v-if="product" class="qv">
      <AtomsImage :src="product.images[0] ?? ''" :alt="product.name" />
      <div class="qv__info">
        <h3 class="qv__name">{{ product.name }}</h3>
        <div class="qv__rating">
          <AtomsRating :value="product.rating" /> <span>{{ product.rating }} · {{ product.reviewCount }} değerlendirme</span>
        </div>
        <MoleculesProductPrice
          :price="product.price"
          :old-price="product.oldPrice"
          :cart-price="product.cartPrice"
          :lowest-price-days="product.lowestPriceDays"
          size="lg"
        />
        <p class="qv__stock" :class="{ 'qv__stock--out': product.stock === 0 }">
          {{ product.stock === 0 ? 'Stokta yok' : product.stock < 5 ? `Son ${product.stock} ürün!` : 'Stokta var' }}
        </p>
        <div class="qv__actions">
          <MoleculesQuantitySelector v-model="qty" :max="Math.max(1, Math.min(product.stock, 10))" />
          <AtomsButton size="lg" :disabled="product.stock === 0" @click="add"><AtomsIcon name="cart" :size="18" /> Sepete Ekle</AtomsButton>
          <AtomsButton size="lg" variant="outline" :aria-pressed="isFavorite(product.id)" @click="toggleFavorite(product.id)">
            <AtomsIcon name="heart" :filled="isFavorite(product.id)" :size="18" />
          </AtomsButton>
        </div>
        <AtomsButton :to="`/urun/${product.slug}`" variant="ghost" @click="ui.closeModal()">
          Ürün detayına git <AtomsIcon name="chevron-right" :size="16" />
        </AtomsButton>
      </div>
    </div>
  </MoleculesModalShell>
</template>

<style scoped>
.qv { display: grid; grid-template-columns: 1fr 1.2fr; gap: 24px; }
.qv__info { display: flex; flex-direction: column; gap: 12px; }
.qv__name { margin: 0; font-size: 18px; line-height: 1.4; }
.qv__rating { display: flex; gap: 8px; align-items: center; font-size: 12px; color: var(--c-muted); }
.qv__stock { margin: 0; color: var(--c-success); font-weight: 600; font-size: 13px; }
.qv__stock--out { color: var(--c-danger); }
.qv__actions { display: flex; gap: 8px; flex-wrap: wrap; }
@media (max-width: 767px) {
  .qv { grid-template-columns: 1fr; }
}
</style>
