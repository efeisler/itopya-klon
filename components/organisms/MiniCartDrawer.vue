<script setup lang="ts">
// Organism: sağdan açılan mini sepet çekmecesi.
const ui = useUiStore()
const cart = useCartStore()
const open = computed(() => ui.drawer === 'mini-cart')
</script>

<template>
  <MoleculesDrawerShell :open="open" :title="`Sepetim (${cart.count} Ürün)`" @close="ui.closeDrawer()">
    <MoleculesEmptyState v-if="cart.isEmpty" icon="cart" title="Sepetiniz boş" text="Hemen alışverişe başlayın." />
    <template v-else>
      <p v-if="cart.remainingForFreeShipping > 0" class="mc__ship">
        <AtomsIcon name="truck" :size="16" />
        <span><strong>{{ formatPrice(cart.remainingForFreeShipping) }}</strong> daha ekleyin, kargo bedava!</span>
      </p>
      <p v-else class="mc__ship mc__ship--ok"><AtomsIcon name="check" :size="16" /> Kargonuz bedava!</p>
      <MoleculesCartItem
        v-for="item in cart.items"
        :key="item.productId"
        :item="item"
        compact
        @update:quantity="cart.setQuantity(item.productId, $event)"
        @remove="cart.remove(item.productId)"
      />
    </template>
    <template v-if="!cart.isEmpty" #footer>
      <div class="mc__total">
        <span>Toplam</span>
        <AtomsPrice :value="cart.subtotal" size="lg" />
      </div>
      <div class="mc__actions">
        <AtomsButton to="/sepet" variant="outline" block @click="ui.closeDrawer()">Sepete Git</AtomsButton>
        <AtomsButton to="/odeme" block @click="ui.closeDrawer()">Alışverişi Tamamla</AtomsButton>
      </div>
    </template>
  </MoleculesDrawerShell>
</template>

<style scoped>
.mc__ship {
  display: flex;
  gap: 8px;
  align-items: center;
  margin: 14px 0 4px;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: #fff7ed;
  font-size: 12px;
}
.mc__ship--ok { background: #dcfce7; color: var(--c-success); }
.mc__total { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.mc__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
</style>
