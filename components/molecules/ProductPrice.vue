<script setup lang="ts">
// Molecule: itopya fiyat bloğu — eski fiyat, indirim oranı, "Sepette" fiyatı, taksit ve en düşük fiyat etiketi.
const props = withDefaults(
  defineProps<{
    price: number
    oldPrice?: number | null
    cartPrice?: number | null
    lowestPriceDays?: number | null
    size?: 'sm' | 'md' | 'lg'
    showInstallment?: boolean
  }>(),
  { oldPrice: null, cartPrice: null, lowestPriceDays: null, size: 'md', showInstallment: true }
)

const discount = computed(() => discountPercent(props.price, props.oldPrice))
</script>

<template>
  <div class="pp" :class="`pp--${size}`">
    <p v-if="lowestPriceDays" class="pp__lowest">Son {{ lowestPriceDays }} Günün En Düşük Fiyatı</p>
    <div v-if="oldPrice && discount > 0" class="pp__old">
      <AtomsPrice :value="oldPrice" size="sm" strike />
      <span class="pp__discount">%{{ formatPercent(discount) }} İndirim</span>
    </div>
    <AtomsPrice :value="price" :size="size" />
    <p v-if="cartPrice" class="pp__cart">
      Sepette <strong>{{ formatPrice(cartPrice) }}</strong>
    </p>
    <p v-if="showInstallment" class="pp__inst">
      Peşin fiyatına 6 Taksit! <span>(6 x {{ formatPrice(installmentAmount(cartPrice ?? price)) }})</span>
    </p>
  </div>
</template>

<style scoped>
.pp { display: flex; flex-direction: column; gap: 2px; }
.pp__lowest {
  margin: 0 0 2px;
  font-size: 11px;
  color: var(--c-success);
  font-weight: 600;
}
.pp__old { display: flex; align-items: center; gap: 8px; }
.pp__discount { font-size: 12px; font-weight: 700; color: var(--c-danger); }
.pp__cart {
  margin: 4px 0 0;
  display: inline-block;
  padding: 2px 8px;
  border-radius: 3px;
  background: #fff1e6;
  color: var(--c-primary-dark);
  font-size: 12px;
  align-self: flex-start;
}
.pp__inst { margin: 4px 0 0; font-size: 11px; color: var(--c-muted); }
.pp--sm .pp__inst span { display: none; }
</style>
