<script setup lang="ts">
// Organism: sepet/ödeme sağ sütun özeti — ara toplam, kargo, toplam ve aksiyon düğmesi (slot).
const props = withDefaults(defineProps<{ extraShipping?: number }>(), { extraShipping: 0 })
const cart = useCartStore()
const shipping = computed(() => cart.shippingCost + props.extraShipping)
const total = computed(() => cart.subtotal + shipping.value)
</script>

<template>
  <aside class="cs card">
    <h2 class="cs__title">Sipariş Özeti</h2>
    <dl class="cs__rows">
      <div><dt>Ürünler ({{ cart.count }})</dt><dd>{{ formatPrice(cart.subtotal) }}</dd></div>
      <div>
        <dt>Kargo</dt>
        <dd :class="{ 'cs__free': shipping === 0 }">{{ shipping === 0 ? 'Bedava' : formatPrice(shipping) }}</dd>
      </div>
    </dl>
    <p v-if="cart.remainingForFreeShipping > 0" class="cs__hint">
      {{ formatPrice(cart.remainingForFreeShipping) }} daha ekleyin, kargo bedava olsun.
    </p>
    <div class="cs__total">
      <span>Toplam</span>
      <AtomsPrice :value="total" size="lg" />
    </div>
    <slot />
    <ul class="cs__trust">
      <li><AtomsIcon name="shield" :size="16" /> 256 bit SSL güvenli ödeme</li>
      <li><AtomsIcon name="credit-card" :size="16" /> Peşin fiyatına 6 taksit</li>
    </ul>
  </aside>
</template>

<style scoped>
.cs { padding: 20px; position: sticky; top: 16px; }
.cs__title { margin: 0 0 14px; font-size: 17px; }
.cs__rows { margin: 0; }
.cs__rows div { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
.cs__rows dt { color: var(--c-muted); }
.cs__rows dd { margin: 0; font-weight: 600; }
.cs__free { color: var(--c-success); }
.cs__hint { margin: 6px 0 0; font-size: 12px; color: var(--c-primary-dark); }
.cs__total { display: flex; justify-content: space-between; align-items: center; margin: 14px 0 16px; padding-top: 14px; border-top: 1px solid var(--c-border); }
.cs__trust { margin: 16px 0 0; padding: 0; list-style: none; font-size: 12px; color: var(--c-muted); display: flex; flex-direction: column; gap: 6px; }
.cs__trust li { display: flex; gap: 6px; align-items: center; }
</style>
