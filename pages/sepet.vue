<script setup lang="ts">
// Sayfa: Sepet (CSR). Sepet store'u localStorage/Firestore'dan gelir; SEO gerekmez.
useSeoMeta({
  title: 'Sepetim',
  description: 'Sepetinizdeki ürünleri görüntüleyin, adetleri değiştirin ve ödemeye geçin.',
  ogTitle: 'Sepetim | itopya klon',
  ogDescription: 'Sepetinizdeki ürünler.',
  robots: 'noindex'
})

const cart = useCartStore()
const { isLoggedIn, requireLogin } = useAuth()
const toast = useToast()

const coupon = ref('')
function applyCoupon(): void {
  toast.error(coupon.value.trim() ? 'Kupon kodu geçersiz veya süresi dolmuş.' : 'Lütfen bir kupon kodu girin.')
}

function checkout(): void {
  if (!isLoggedIn.value) {
    requireLogin('/odeme')
    return
  }
  void navigateTo('/odeme')
}

function clearCart(): void {
  if (confirm('Sepetinizdeki tüm ürünler silinecek. Emin misiniz?')) cart.clear()
}
</script>

<template>
  <div class="container">
    <MoleculesBreadcrumb :items="[{ label: 'Sepetim' }]" />
    <div v-if="!cart.hydrated" class="center"><AtomsSpinner /></div>
    <MoleculesEmptyState
      v-else-if="cart.isEmpty"
      icon="cart"
      title="Sepetinizde ürün bulunmuyor"
      text="Kampanyalı ürünlere göz atarak alışverişe başlayabilirsiniz."
      action-label="Alışverişe Başla"
      action-to="/"
    />
    <div v-else class="cart">
      <section class="cart__items card">
        <header class="cart__head">
          <h1>Sepetim <small>({{ cart.count }} ürün)</small></h1>
          <AtomsButton variant="ghost" size="sm" @click="clearCart"><AtomsIcon name="trash" :size="14" /> Sepeti Boşalt</AtomsButton>
        </header>
        <div v-if="cart.remainingForFreeShipping > 0" class="cart__ship">
          <AtomsIcon name="truck" :size="18" />
          <span>Sepetinize <strong>{{ formatPrice(cart.remainingForFreeShipping) }}</strong> değerinde ürün daha ekleyin, kargo bedava olsun!</span>
        </div>
        <MoleculesCartItem
          v-for="item in cart.items"
          :key="item.productId"
          :item="item"
          @update:quantity="cart.setQuantity(item.productId, $event)"
          @remove="cart.remove(item.productId)"
        />
        <div class="cart__coupon">
          <AtomsInput v-model="coupon" placeholder="Kupon kodu" @enter="applyCoupon" />
          <AtomsButton variant="secondary" @click="applyCoupon">Uygula</AtomsButton>
        </div>
      </section>
      <OrganismsCheckoutSummary>
        <AtomsButton block size="lg" @click="checkout">Alışverişi Tamamla</AtomsButton>
        <AtomsButton to="/" variant="ghost" block class="cart__continue">Alışverişe Devam Et</AtomsButton>
      </OrganismsCheckoutSummary>
    </div>
  </div>
</template>

<style scoped>
.center { display: flex; justify-content: center; padding: 80px; }
.cart { display: grid; grid-template-columns: 1fr 340px; gap: 20px; align-items: start; }
.cart__items { padding: 8px 20px 20px; }
.cart__head { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--c-border); }
.cart__head h1 { margin: 0; font-size: 20px; }
.cart__head small { font-weight: 400; color: var(--c-muted); font-size: 14px; }
.cart__ship { display: flex; gap: 10px; align-items: center; margin-top: 12px; padding: 12px; border-radius: var(--radius-sm); background: #fff7ed; font-size: 13px; color: var(--c-primary-dark); }
.cart__coupon { display: flex; gap: 8px; margin-top: 16px; max-width: 420px; }
.cart__continue { margin-top: 8px; }
@media (max-width: 1023px) {
  .cart { grid-template-columns: 1fr; }
}
</style>
