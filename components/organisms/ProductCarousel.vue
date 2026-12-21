<script setup lang="ts">
// Organism: başlıklı yatay ürün kaydırıcısı (ana sayfa bölümleri, benzer ürünler).
import type { ProductSummary } from '~/types'

withDefaults(defineProps<{ title: string; link?: string; products: ProductSummary[]; loading?: boolean }>(), {
  link: undefined,
  loading: false
})
const { addToCart, toggleFavorite, isFavorite } = useCart()
const ui = useUiStore()

const track = ref<HTMLElement | null>(null)
function scroll(dir: 1 | -1): void {
  const el = track.value
  if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
}
</script>

<template>
  <section class="pcar">
    <MoleculesSectionHeader :title="title" :link="link" />
    <div class="pcar__wrap">
      <button type="button" class="pcar__nav pcar__nav--prev" aria-label="Sola kaydır" @click="scroll(-1)">
        <AtomsIcon name="chevron-left" />
      </button>
      <div ref="track" class="pcar__track">
        <template v-if="loading">
          <div v-for="i in 5" :key="i" class="pcar__item"><MoleculesProductCardSkeleton /></div>
        </template>
        <div v-for="p in products" v-else :key="p.id" class="pcar__item">
          <MoleculesProductCard
            :product="p"
            :favorite="isFavorite(p.id)"
            @add-to-cart="addToCart(p)"
            @toggle-favorite="toggleFavorite(p.id)"
            @quick-view="ui.openQuickView(p)"
          />
        </div>
      </div>
      <button type="button" class="pcar__nav pcar__nav--next" aria-label="Sağa kaydır" @click="scroll(1)">
        <AtomsIcon name="chevron-right" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.pcar { margin: 32px 0; }
.pcar__wrap { position: relative; }
.pcar__track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: calc((100% - 4 * 16px) / 5);
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding-bottom: 4px;
}
.pcar__track::-webkit-scrollbar { display: none; }
.pcar__item { scroll-snap-align: start; }
.pcar__nav {
  position: absolute;
  top: 40%;
  z-index: 2;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid var(--c-border);
  background: #fff;
  box-shadow: var(--shadow);
  cursor: pointer;
  display: grid;
  place-items: center;
}
.pcar__nav--prev { left: -20px; }
.pcar__nav--next { right: -20px; }
@media (max-width: 1279px) {
  .pcar__nav--prev { left: 4px; }
  .pcar__nav--next { right: 4px; }
}
@media (max-width: 1023px) {
  .pcar__track { grid-auto-columns: calc((100% - 2 * 12px) / 3); gap: 12px; }
}
@media (max-width: 767px) {
  .pcar__track { grid-auto-columns: 46%; }
  .pcar__nav { display: none; }
}
</style>
