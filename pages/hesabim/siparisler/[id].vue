<script setup lang="ts">
// Sayfa: Sipariş detayı (CSR, dinamik + iç içe rota). Kargo takip adımları, ürünler, adres, ödeme, iptal ve tekrar satın alma.
import type { Order, OrderStatus, ProductSummary } from '~/types'

useSeoMeta({ title: 'Sipariş Detayı', robots: 'noindex' })

const route = useRoute()
const { getById, cancel } = useOrders()
const cart = useCartStore()
const ui = useUiStore()
const toast = useToast()
const api = useApi()

const order = ref<Order | null>(null)
const loading = ref(true)
onMounted(async () => {
  try {
    order.value = await getById(String(route.params.id))
  } finally {
    loading.value = false
  }
})

const timeline: { status: OrderStatus; label: string }[] = [
  { status: 'hazirlaniyor', label: 'Sipariş Alındı' },
  { status: 'kargoda', label: 'Kargoya Verildi' },
  { status: 'teslim-edildi', label: 'Teslim Edildi' }
]
const currentIndex = computed(() => timeline.findIndex((t) => t.status === order.value?.status))

const cancelling = ref(false)
async function cancelOrder(): Promise<void> {
  if (!order.value || !confirm('Siparişinizi iptal etmek istediğinize emin misiniz?')) return
  cancelling.value = true
  try {
    await cancel(order.value.id)
    order.value = { ...order.value, status: 'iptal' }
    toast.success('Siparişiniz iptal edildi.')
  } catch {
    toast.error('Sipariş iptal edilemedi.')
  } finally {
    cancelling.value = false
  }
}

/** Tekrar satın al: ürünlerin güncel fiyat/stok bilgisini API'den alıp sepete ekler */
async function reorder(): Promise<void> {
  if (!order.value) return
  const ids = order.value.items.map((i) => i.productId).join(',')
  const products = await api.get<ProductSummary[]>('/products/by-ids', { ids })
  let added = 0
  for (const item of order.value.items) {
    const p = products.find((x) => x.id === item.productId)
    if (p && cart.add(p, item.quantity)) added++
  }
  if (added) {
    toast.success(`${added} ürün sepete eklendi.`)
    ui.openDrawer('mini-cart')
  } else toast.error('Ürünler şu an stokta yok.')
}
</script>

<template>
  <div class="acc-page">
    <MoleculesBreadcrumb :items="[{ label: 'Hesabım', to: '/hesabim' }, { label: 'Siparişlerim', to: '/hesabim/siparisler' }, { label: 'Sipariş Detayı' }]" />
    <div v-if="loading" class="center"><AtomsSpinner /></div>
    <MoleculesEmptyState v-else-if="!order" tone="error" icon="alert" title="Sipariş bulunamadı" action-label="Siparişlerime Dön" action-to="/hesabim/siparisler" />
    <template v-else>
      <header class="od-head">
        <h1 class="acc-title">Sipariş #{{ order.id.slice(0, 8).toUpperCase() }}</h1>
        <span class="muted">{{ formatDate(order.createdAt) }}</span>
      </header>

      <section class="card acc-card">
        <p v-if="order.status === 'iptal' || order.status === 'iade'" class="od-cancelled">
          <AtomsIcon name="alert" :size="18" /> Bu sipariş {{ ORDER_STATUS_LABELS[order.status].toLocaleLowerCase('tr') }}.
        </p>
        <ol v-else class="od-timeline">
          <li v-for="(t, i) in timeline" :key="t.status" :class="{ done: i <= currentIndex }">
            <span class="dot"><AtomsIcon v-if="i <= currentIndex" name="check" :size="14" /></span>
            {{ t.label }}
          </li>
        </ol>
      </section>

      <section class="card acc-card">
        <h2 class="acc-sub">Ürünler</h2>
        <div v-for="i in order.items" :key="i.productId" class="od-item">
          <NuxtLink :to="`/urun/${i.slug}`"><AtomsImage :src="i.image" :alt="i.name" /></NuxtLink>
          <NuxtLink :to="`/urun/${i.slug}`" class="od-item__name">{{ i.name }}</NuxtLink>
          <span class="muted">{{ i.quantity }} adet</span>
          <AtomsPrice :value="i.price * i.quantity" size="sm" />
        </div>
      </section>

      <div class="od-grid">
        <section class="card acc-card">
          <h2 class="acc-sub">Teslimat Adresi</h2>
          <p class="od-text">
            <strong>{{ order.address.title }}</strong><br />
            {{ order.address.fullName }} · {{ order.address.phone }}<br />
            {{ order.address.line }}<br />
            {{ order.address.district }} / {{ order.address.city }} {{ order.address.postalCode }}
          </p>
        </section>
        <section class="card acc-card">
          <h2 class="acc-sub">Ödeme Bilgileri</h2>
          <dl class="od-sum">
            <div><dt>Ürünler</dt><dd>{{ formatPrice(order.subtotal) }}</dd></div>
            <div><dt>Kargo ({{ order.shipping.label }})</dt><dd>{{ order.shippingCost === 0 ? 'Bedava' : formatPrice(order.shippingCost) }}</dd></div>
            <div><dt>Ödeme</dt><dd>**** {{ order.payment.cardLast4 }} · {{ order.payment.installments === 1 ? 'Tek Çekim' : `${order.payment.installments} Taksit` }}</dd></div>
            <div class="total"><dt>Toplam</dt><dd>{{ formatPrice(order.total) }}</dd></div>
          </dl>
        </section>
      </div>

      <div class="od-actions">
        <AtomsButton variant="outline" @click="reorder"><AtomsIcon name="cart" :size="16" /> Tekrar Satın Al</AtomsButton>
        <AtomsButton v-if="order.status === 'hazirlaniyor'" variant="danger" :loading="cancelling" @click="cancelOrder">Siparişi İptal Et</AtomsButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.center { display: flex; justify-content: center; padding: 60px; }
.od-head { display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap; }
.muted { color: var(--c-muted); font-size: 13px; }
.od-cancelled { display: flex; gap: 8px; align-items: center; margin: 0; color: var(--c-danger); font-weight: 600; }
.od-timeline { display: flex; justify-content: space-between; margin: 0; padding: 0; list-style: none; position: relative; }
.od-timeline::before { content: ''; position: absolute; top: 13px; left: 10%; right: 10%; height: 2px; background: var(--c-border); }
.od-timeline li { position: relative; display: flex; flex-direction: column; align-items: center; gap: 8px; flex: 1; font-size: 13px; color: var(--c-muted); }
.od-timeline .dot { width: 28px; height: 28px; border-radius: 50%; background: #fff; border: 2px solid var(--c-border); display: grid; place-items: center; z-index: 1; }
.od-timeline li.done { color: var(--c-success); font-weight: 600; }
.od-timeline li.done .dot { background: var(--c-success); border-color: var(--c-success); color: #fff; }
.od-item { display: grid; grid-template-columns: 64px 1fr auto auto; gap: 14px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--c-border); }
.od-item__name { font-size: 13px; }
.od-item__name:hover { color: var(--c-primary); }
.od-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.od-text { margin: 0; font-size: 13px; line-height: 1.7; }
.od-sum { margin: 0; font-size: 13px; }
.od-sum div { display: flex; justify-content: space-between; gap: 12px; padding: 5px 0; }
.od-sum dt { color: var(--c-muted); }
.od-sum dd { margin: 0; text-align: right; }
.od-sum .total { border-top: 1px solid var(--c-border); margin-top: 6px; padding-top: 10px; font-weight: 700; font-size: 15px; }
.od-actions { display: flex; gap: 10px; justify-content: flex-end; flex-wrap: wrap; }
@media (max-width: 767px) {
  .od-grid { grid-template-columns: 1fr; }
  .od-item { grid-template-columns: 56px 1fr; }
}
</style>
