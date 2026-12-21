<script setup lang="ts">
// Molecule: ürün kartı. Sepete ekleme, favori ve hızlı bakış olay olarak dışarı verilir.
import type { ProductBadge, ProductSummary } from '~/types'

const props = withDefaults(defineProps<{ product: ProductSummary; favorite?: boolean }>(), { favorite: false })
const emit = defineEmits<{ 'add-to-cart': []; 'toggle-favorite': []; 'quick-view': [] }>()

const badgeInfo: Record<ProductBadge, { text: string; tone: 'primary' | 'success' | 'danger' | 'dark' }> = {
  yeni: { text: 'Yeni', tone: 'dark' },
  'kargo-bedava': { text: 'Kargo Bedava', tone: 'success' },
  'cok-satan': { text: 'Çok Satan', tone: 'primary' },
  firsat: { text: 'Fırsat', tone: 'danger' },
  'sinirli-stok': { text: 'Sınırlı Stok', tone: 'danger' }
}
const outOfStock = computed(() => props.product.stock === 0)
</script>

<template>
  <article class="pc">
    <div class="pc__media">
      <NuxtLink :to="`/urun/${product.slug}`">
        <AtomsImage :src="product.images[0] ?? ''" :alt="product.name" />
      </NuxtLink>
      <div class="pc__badges">
        <AtomsBadge v-for="b in product.badges" :key="b" :tone="badgeInfo[b].tone">{{ badgeInfo[b].text }}</AtomsBadge>
      </div>
      <button
        type="button"
        class="pc__fav"
        :class="{ 'pc__fav--on': favorite }"
        :aria-label="favorite ? 'Listeden çıkar' : 'Listeye ekle'"
        :aria-pressed="favorite"
        @click="emit('toggle-favorite')"
      >
        <AtomsIcon name="heart" :filled="favorite" :size="18" />
      </button>
      <button type="button" class="pc__quick" @click="emit('quick-view')">
        <AtomsIcon name="eye" :size="16" /> Hızlı Bakış
      </button>
    </div>
    <div class="pc__body">
      <NuxtLink :to="`/urun/${product.slug}`" class="pc__name" :title="product.name">{{ product.name }}</NuxtLink>
      <div class="pc__rating">
        <AtomsRating :value="product.rating" :size="12" />
        <span>({{ product.reviewCount }})</span>
      </div>
      <MoleculesProductPrice
        :price="product.price"
        :old-price="product.oldPrice"
        :cart-price="product.cartPrice"
        :lowest-price-days="product.lowestPriceDays"
        size="md"
      />
      <AtomsButton class="pc__cta" block :disabled="outOfStock" :variant="outOfStock ? 'outline' : 'primary'" @click="emit('add-to-cart')">
        <AtomsIcon v-if="!outOfStock" name="cart" :size="16" />
        {{ outOfStock ? 'Stokta Yok' : 'Sepete Ekle' }}
      </AtomsButton>
    </div>
  </article>
</template>

<style scoped>
.pc {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: var(--radius);
  overflow: hidden;
  transition: box-shadow 0.2s, border-color 0.2s;
}
.pc:hover { box-shadow: var(--shadow-lg); border-color: transparent; }
.pc__media { position: relative; padding: 12px; }
.pc__badges { position: absolute; top: 10px; left: 10px; display: flex; flex-direction: column; gap: 4px; align-items: flex-start; }
.pc__fav {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--c-border);
  background: #fff;
  color: var(--c-muted);
  cursor: pointer;
  display: grid;
  place-items: center;
}
.pc__fav--on, .pc__fav:hover { color: var(--c-danger); }
.pc__quick {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translate(-50%, 8px);
  opacity: 0;
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 12px;
  border: 0;
  border-radius: 999px;
  background: rgba(27, 31, 59, 0.9);
  color: #fff;
  font-size: 12px;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.2s;
}
.pc:hover .pc__quick, .pc__quick:focus-visible { opacity: 1; transform: translate(-50%, 0); }
.pc__body { display: flex; flex-direction: column; gap: 6px; padding: 0 14px 14px; flex: 1; }
.pc__name {
  font-size: 13px;
  line-height: 1.4;
  min-height: 3.6em;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pc__name:hover { color: var(--c-primary); }
.pc__rating { display: flex; gap: 4px; align-items: center; font-size: 11px; color: var(--c-muted); }
.pc__cta { margin-top: auto; }
@media (hover: none) {
  .pc__quick { display: none; }
}
</style>
