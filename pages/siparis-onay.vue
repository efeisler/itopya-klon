<script setup lang="ts">
// Sayfa: Sipariş onayı (CSR, giriş şart). ?no= ile gelen siparişi Firestore'dan okur.
import type { Order } from '~/types'

definePageMeta({ middleware: 'auth' })
useSeoMeta({ title: 'Siparişiniz Alındı', robots: 'noindex' })

const route = useRoute()
const { getById } = useOrders()
const order = ref<Order | null>(null)
const loading = ref(true)

onMounted(async () => {
  const no = typeof route.query.no === 'string' ? route.query.no : ''
  try {
    order.value = no ? await getById(no) : null
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="container so">
    <div v-if="loading" class="center"><AtomsSpinner /></div>
    <MoleculesEmptyState v-else-if="!order" tone="error" icon="alert" title="Sipariş bulunamadı" action-label="Siparişlerime Git" action-to="/hesabim/siparisler" />
    <template v-else>
      <section class="so__hero card">
        <span class="so__check"><AtomsIcon name="check" :size="40" /></span>
        <h1>Siparişiniz Alındı!</h1>
        <p>Sipariş numaranız: <strong>#{{ order.id.slice(0, 8).toUpperCase() }}</strong></p>
        <p class="so__muted">Siparişinizle ilgili bilgilendirme {{ order.address.fullName }} adına kayıtlı e-posta adresinize gönderilecektir.</p>
        <div class="so__actions">
          <AtomsButton :to="`/hesabim/siparisler/${order.id}`">Sipariş Detayı</AtomsButton>
          <AtomsButton to="/" variant="outline">Alışverişe Devam Et</AtomsButton>
        </div>
      </section>
      <section class="so__detail card">
        <div>
          <h2>Teslimat Adresi</h2>
          <p>{{ order.address.fullName }}<br />{{ order.address.line }}<br />{{ order.address.district }} / {{ order.address.city }}</p>
        </div>
        <div>
          <h2>Kargo</h2>
          <p>{{ order.shipping.label }}<br /><small>{{ order.shipping.description }}</small></p>
        </div>
        <div>
          <h2>Ödeme</h2>
          <p>**** {{ order.payment.cardLast4 }}<br />{{ order.payment.installments === 1 ? 'Tek Çekim' : `${order.payment.installments} Taksit` }}</p>
        </div>
        <div>
          <h2>Toplam</h2>
          <AtomsPrice :value="order.total" size="lg" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.so { max-width: 900px; padding-top: 32px; }
.center { display: flex; justify-content: center; padding: 80px; }
.so__hero { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 40px 24px; gap: 6px; }
.so__check { width: 80px; height: 80px; border-radius: 50%; display: grid; place-items: center; background: #dcfce7; color: var(--c-success); }
.so__hero h1 { margin: 12px 0 0; font-size: 26px; }
.so__hero p { margin: 0; }
.so__muted { color: var(--c-muted); font-size: 13px; }
.so__actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; justify-content: center; }
.so__detail { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; margin-top: 16px; padding: 20px 24px; }
.so__detail h2 { margin: 0 0 6px; font-size: 13px; color: var(--c-muted); text-transform: uppercase; }
.so__detail p { margin: 0; font-size: 13px; line-height: 1.6; }
@media (max-width: 767px) {
  .so__detail { grid-template-columns: 1fr 1fr; }
}
</style>
