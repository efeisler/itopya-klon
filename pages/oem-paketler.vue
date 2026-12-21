<script setup lang="ts">
// Sayfa: OEM Paketler (hazır sistemler) listesi (SSR). Standart / Premium sekmesi URL'de tutulur.
import type { OemPackage, ProductSummary } from '~/types'

const route = useRoute()
const tier = computed(() => (route.query.seri === 'premium' ? 'premium' : route.query.seri === 'standart' ? 'standart' : undefined))
const api = useApi()
const { addToCart } = useCart()

const { data: packages, status, error } = await useAsyncData('oem-packages', () => api.get<OemPackage[]>('/oem-packages', { tier: tier.value }), {
  watch: [tier]
})

const adding = ref<string | null>(null)
const toast = useToast()

/** Paket, gaming-pc kategorisindeki karşılığı olan ürün olarak sepete eklenir (güncel stok/fiyat API'den) */
async function addPackage(p: OemPackage): Promise<void> {
  adding.value = p.slug
  try {
    const [product] = await api.get<ProductSummary[]>('/products/by-ids', { ids: String(p.productId) })
    if (product) addToCart(product)
    else toast.error('Paket şu an satışta değil.')
  } catch {
    toast.error('Paket sepete eklenemedi.')
  } finally {
    adding.value = null
  }
}

useSeoMeta({
  title: 'OEM Paketler — Hazır Gaming Bilgisayar Sistemleri',
  description: 'Uzmanlarımızın uyumluluğunu test ettiği hazır gaming bilgisayar paketleri. Montajlı ve kargo bedava.',
  ogTitle: 'OEM Paketler | itopya klon',
  ogDescription: 'Hazır gaming bilgisayar paketleri.'
})
</script>

<template>
  <div class="container">
    <MoleculesBreadcrumb :items="[{ label: 'OEM Paketler' }]" />
    <header class="oh">
      <h1>OEM Paketler</h1>
      <nav class="oh__tabs" aria-label="Paket serisi">
        <NuxtLink :to="{ query: {} }" :class="{ active: !tier }">Tümü</NuxtLink>
        <NuxtLink :to="{ query: { seri: 'standart' } }" :class="{ active: tier === 'standart' }">Standart</NuxtLink>
        <NuxtLink :to="{ query: { seri: 'premium' } }" :class="{ active: tier === 'premium' }">Premium</NuxtLink>
      </nav>
    </header>
    <div v-if="status === 'pending'" class="og">
      <AtomsSkeleton v-for="i in 6" :key="i" height="380px" radius="8px" />
    </div>
    <MoleculesEmptyState v-else-if="error" tone="error" icon="alert" title="Paketler yüklenemedi" :text="error.message" />
    <MoleculesEmptyState v-else-if="!packages?.length" title="Bu seride paket bulunamadı" />
    <div v-else class="og">
      <article v-for="p in packages" :key="p.slug" class="oc card" :class="{ 'oc--premium': p.tier === 'premium' }">
        <AtomsBadge :tone="p.tier === 'premium' ? 'dark' : 'primary'" class="oc__tier">{{ p.tier === 'premium' ? 'Premium' : 'Standart' }}</AtomsBadge>
        <NuxtLink :to="`/urun/${p.slug}`"><AtomsImage :src="p.image" :alt="p.name" ratio="4 / 3" /></NuxtLink>
        <div class="oc__body">
          <span class="oc__code">OEM Paket Kodu: {{ p.code }}</span>
          <NuxtLink :to="`/urun/${p.slug}`" class="oc__name">{{ p.name }}</NuxtLink>
          <p class="oc__ship"><AtomsIcon name="truck" :size="14" /> Kargo Bedava · Montajlı gönderim</p>
          <MoleculesProductPrice :price="p.price" :old-price="p.oldPrice" />
          <div class="oc__actions">
            <AtomsButton :to="`/urun/${p.slug}`" variant="outline">İncele</AtomsButton>
            <AtomsButton :loading="adding === p.slug" @click="addPackage(p)">Sepete Ekle</AtomsButton>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.oh { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 16px; flex-wrap: wrap; }
.oh h1 { margin: 0; font-size: 22px; }
.oh__tabs { display: flex; gap: 6px; }
.oh__tabs a { padding: 8px 16px; border-radius: 999px; border: 1px solid var(--c-border); background: #fff; font-size: 13px; font-weight: 600; }
.oh__tabs a.active { background: var(--c-dark); border-color: var(--c-dark); color: #fff; }
.og { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.oc { position: relative; overflow: hidden; display: flex; flex-direction: column; }
.oc--premium { border: 2px solid var(--c-dark); }
.oc__tier { position: absolute; top: 12px; left: 12px; z-index: 1; }
.oc__body { padding: 16px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.oc__code { font-size: 11px; color: var(--c-primary); font-weight: 700; }
.oc__name { font-weight: 600; line-height: 1.4; }
.oc__ship { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 12px; color: var(--c-success); }
.oc__actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: auto; }
@media (max-width: 1023px) {
  .og { grid-template-columns: repeat(2, 1fr); }
}
@media (max-width: 767px) {
  .og { grid-template-columns: 1fr; }
}
</style>
