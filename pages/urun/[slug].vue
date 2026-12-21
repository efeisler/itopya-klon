<script setup lang="ts">
// Sayfa: Ürün detay (SSR). Galeri, varyantlar, fiyat/taksit, sepete ekleme, sekmeler (özellik, açıklama,
// yorumlar, taksit), OEM paket içeriği ve benzer ürünler. Yorumlar Firebase'den istemcide yüklenir.
import type { OemPackage, Product } from '~/types'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const api = useApi()
const catalog = useCatalogStore()
const { addToCart, toggleFavorite, isFavorite } = useCart()
const toast = useToast()

const { data: product, error } = await useProduct(slug)
if (error.value || !product.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, message: error.value?.message ?? 'Ürün bulunamadı', fatal: true })
}
const p = computed(() => product.value as Product)

const { data: similar, status: similarStatus } = useSimilarProducts(slug)
// Benzer ürünler yalnızca istemcide çekilir: sunucuda "idle", istemcide "pending" olur. İkisinde de
// iskelet gösterilsin ki SSR HTML'i ile ilk istemci render'ı aynı kalsın (hidrasyon uyuşmazlığı olmasın).
const similarLoading = computed(() => similarStatus.value === 'idle' || similarStatus.value === 'pending')

// Hazır sistemlerde paket bileşenlerini göster
interface OemDetail {
  package: OemPackage
  components: { categorySlug: string; categoryName: string; product: Product | null }[]
}
// useAsyncData null/undefined dönmemeli (yoksa istemcide tekrar istek atar); bu yüzden nesneye sarılır
const { data: oemData } = await useAsyncData(`oem-${slug.value}`, async () => ({
  detail: p.value.categorySlug === 'gaming-pc' ? await api.get<OemDetail>(`/oem-packages/${slug.value}`).catch(() => null) : null
}))
const oem = computed(() => oemData.value?.detail ?? null)

const category = computed(() => catalog.categoryBySlug(p.value.categorySlug))
const group = computed(() => catalog.groups.find((g) => g.slug === category.value?.groupSlug))
const brandName = computed(() => catalog.brandName(p.value.brandSlug))

const qty = ref(1)
const tab = ref('ozellikler')
const tabs = [
  { id: 'ozellikler', label: 'Ürün Özellikleri' },
  { id: 'aciklama', label: 'Ürün Açıklaması' },
  { id: 'yorumlar', label: 'Yorumlar' },
  { id: 'taksit', label: 'Taksit Seçenekleri' }
]
const installments = computed(() =>
  [1, 2, 3, 6, 9, 12].map((n) => {
    const rate = n <= 6 ? 0 : n === 9 ? 0.08 : 0.12 // 6 taksite kadar vade farksız
    const total = Math.round(p.value.price * (1 + rate) * 100) / 100
    return { n, monthly: Math.round((total / n) * 100) / 100, total }
  })
)

async function share(): Promise<void> {
  const url = window.location.href
  try {
    if (navigator.share) await navigator.share({ title: p.value.name, url })
    else {
      await navigator.clipboard.writeText(url)
      toast.success('Ürün bağlantısı kopyalandı.')
    }
  } catch {
    /* kullanıcı paylaşımı iptal etti */
  }
}

useSeoMeta({
  title: () => p.value.name,
  description: () => p.value.description,
  ogTitle: () => p.value.name,
  ogDescription: () => `${formatPrice(p.value.price)} — ${p.value.description}`,
  ogImage: () => p.value.images[0],
  ogType: 'website'
})
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: computed(() =>
        JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Product',
          name: p.value.name,
          image: p.value.images,
          brand: brandName.value,
          aggregateRating: { '@type': 'AggregateRating', ratingValue: p.value.rating, reviewCount: p.value.reviewCount },
          offers: { '@type': 'Offer', priceCurrency: 'TRY', price: p.value.price, availability: p.value.stock > 0 ? 'InStock' : 'OutOfStock' }
        })
      )
    }
  ]
})
</script>

<template>
  <div class="container pd">
    <MoleculesBreadcrumb
      :items="[
        { label: group?.name ?? '', to: category ? `/kategori/${category.slug}` : undefined },
        { label: category?.name ?? '', to: category ? `/kategori/${category.slug}` : undefined },
        { label: p.name }
      ]"
    />

    <section class="pd__top">
      <OrganismsProductGallery :images="p.images" :alt="p.name" />

      <div class="pd__info">
        <NuxtLink :to="`/marka/${p.brandSlug}`" class="pd__brand">{{ brandName }}</NuxtLink>
        <h1 class="pd__name">{{ p.name }}</h1>
        <div class="pd__meta">
          <AtomsRating :value="p.rating" :size="16" />
          <button type="button" class="pd__reviews-link" @click="tab = 'yorumlar'">{{ p.reviewCount }} Değerlendirme</button>
          <span class="pd__code">Ürün Kodu: {{ p.id }}</span>
        </div>
        <div class="pd__badges">
          <AtomsBadge v-if="p.badges.includes('kargo-bedava')" tone="success">Kargo Bedava</AtomsBadge>
          <AtomsBadge v-if="p.badges.includes('yeni')" tone="dark">Yeni</AtomsBadge>
          <AtomsBadge v-if="p.badges.includes('cok-satan')" tone="primary">Çok Satan</AtomsBadge>
        </div>

        <div class="pd__price card">
          <MoleculesProductPrice :price="p.price" :old-price="p.oldPrice" :cart-price="p.cartPrice" :lowest-price-days="p.lowestPriceDays" size="lg" />
          <p class="pd__vat">TL KDV Dahil</p>
        </div>

        <div v-if="p.variants.length" class="pd__variants">
          <span class="pd__label">Diğer Modeller:</span>
          <div class="pd__variant-list">
            <span class="pd__variant pd__variant--active">{{ p.name.split(' ').slice(1, 5).join(' ') }}</span>
            <NuxtLink
              v-for="v in p.variants"
              :key="v.productId"
              :to="`/urun/${v.slug}`"
              class="pd__variant"
            >
              {{ v.label }}
              <small :class="v.priceDiff > 0 ? 'up' : 'down'">{{ v.priceDiff > 0 ? '+' : '' }}{{ formatPrice(v.priceDiff) }}</small>
            </NuxtLink>
          </div>
        </div>

        <p class="pd__stock" :class="{ 'pd__stock--out': p.stock === 0 }">
          <AtomsIcon :name="p.stock === 0 ? 'close' : 'check'" :size="16" />
          {{ p.stock === 0 ? 'Stokta yok' : p.stock < 5 ? `Son ${p.stock} ürün — tükenmek üzere!` : 'Stokta — bugün kargoda' }}
        </p>

        <div class="pd__actions">
          <MoleculesQuantitySelector v-model="qty" :max="Math.max(1, Math.min(p.stock, 10))" />
          <AtomsButton size="lg" class="pd__add" :disabled="p.stock === 0" @click="addToCart(p, qty)">
            <AtomsIcon name="cart" :size="18" /> Sepete Ekle
          </AtomsButton>
        </div>
        <div class="pd__secondary">
          <AtomsButton variant="ghost" size="sm" @click="toggleFavorite(p.id)">
            <AtomsIcon name="heart" :filled="isFavorite(p.id)" :size="16" /> {{ isFavorite(p.id) ? 'Listede' : 'Listeye Ekle' }}
          </AtomsButton>
          <AtomsButton variant="ghost" size="sm" @click="share"><AtomsIcon name="share" :size="16" /> Paylaş</AtomsButton>
        </div>

        <ul class="pd__trust">
          <li><AtomsIcon name="truck" :size="18" /> 2.000 TL üzeri ücretsiz kargo</li>
          <li><AtomsIcon name="credit-card" :size="18" /> Peşin fiyatına 6 taksit</li>
          <li><AtomsIcon name="shield" :size="18" /> {{ p.specs['Garanti'] ?? '2 Yıl' }} resmi distribütör garantisi</li>
          <li><AtomsIcon name="package" :size="18" /> 14 gün içinde ücretsiz iade</li>
        </ul>
      </div>
    </section>

    <section v-if="oem" class="pd__oem card">
      <h2>Paket İçeriği — {{ oem.package.code }}</h2>
      <p class="pd__oem-note">Paket bir öneridir; bileşenler ayrı ayrı fiyatlandırılmıştır.</p>
      <div class="pd__oem-list">
        <NuxtLink v-for="c in oem.components" :key="c.categorySlug" :to="c.product ? `/urun/${c.product.slug}` : ''" class="pd__oem-item">
          <AtomsImage :src="c.product?.images[0] ?? ''" :alt="c.categoryName" />
          <div>
            <small>{{ c.categoryName }}</small>
            <span>{{ c.product?.name }}</span>
          </div>
          <AtomsPrice v-if="c.product" :value="c.product.price" size="sm" />
        </NuxtLink>
      </div>
    </section>

    <MoleculesTabs v-model="tab" :tabs="tabs" class="pd__tabs">
      <template #ozellikler>
        <table class="spec">
          <tbody>
            <tr v-for="(v, k) in p.specs" :key="k">
              <th>{{ k }}</th>
              <td>{{ v }}</td>
            </tr>
          </tbody>
        </table>
      </template>
      <template #aciklama>
        <p class="pd__desc">{{ p.description }}</p>
      </template>
      <template #yorumlar>
        <ClientOnly>
          <OrganismsProductReviews :product-id="p.id" :product-name="p.name" :rating="p.rating" :review-count="p.reviewCount" />
          <template #fallback><div class="pd__center"><AtomsSpinner /></div></template>
        </ClientOnly>
      </template>
      <template #taksit>
        <table class="spec">
          <thead>
            <tr><th>Taksit</th><th>Aylık Ödeme</th><th>Toplam</th></tr>
          </thead>
          <tbody>
            <tr v-for="i in installments" :key="i.n">
              <td>{{ i.n === 1 ? 'Tek Çekim' : `${i.n} Taksit` }}</td>
              <td>{{ formatPrice(i.monthly) }}</td>
              <td>{{ formatPrice(i.total) }}</td>
            </tr>
          </tbody>
        </table>
      </template>
    </MoleculesTabs>

    <OrganismsProductCarousel title="Benzer Ürünler" :products="similar ?? []" :loading="similarLoading" />
  </div>
</template>

<style scoped>
.pd__top { display: grid; grid-template-columns: 1.1fr 1fr; gap: 32px; background: #fff; padding: 24px; border-radius: var(--radius); box-shadow: var(--shadow); }
.pd__info { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
.pd__brand { color: var(--c-primary); font-weight: 700; font-size: 13px; text-transform: uppercase; }
.pd__name { margin: 0; font-size: 22px; line-height: 1.35; }
.pd__meta { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; font-size: 13px; }
.pd__reviews-link { border: 0; background: none; color: var(--c-primary); cursor: pointer; padding: 0; }
.pd__code { color: var(--c-muted); }
.pd__badges { display: flex; gap: 6px; }
.pd__price { padding: 16px; background: #fafafa; box-shadow: none; border: 1px solid var(--c-border); }
.pd__vat { margin: 4px 0 0; font-size: 11px; color: var(--c-muted); }
.pd__label { font-size: 13px; font-weight: 600; }
.pd__variant-list { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
.pd__variant { display: flex; flex-direction: column; padding: 8px 12px; border: 1px solid var(--c-border); border-radius: var(--radius-sm); font-size: 12px; background: #fff; }
.pd__variant small.up { color: var(--c-danger); }
.pd__variant small.down { color: var(--c-success); }
.pd__variant--active { border-color: var(--c-primary); box-shadow: 0 0 0 1px var(--c-primary); }
.pd__variant:hover { border-color: var(--c-primary); }
.pd__stock { display: flex; gap: 6px; align-items: center; margin: 0; color: var(--c-success); font-weight: 600; font-size: 13px; }
.pd__stock--out { color: var(--c-danger); }
.pd__actions { display: flex; gap: 12px; }
.pd__add { flex: 1; }
.pd__secondary { display: flex; gap: 8px; }
.pd__trust { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 8px 0 0; padding: 14px 0 0; list-style: none; border-top: 1px solid var(--c-border); font-size: 12px; }
.pd__trust li { display: flex; align-items: center; gap: 8px; color: var(--c-muted); }
.pd__trust :deep(.icon) { color: var(--c-primary); }
.pd__oem { margin-top: 24px; padding: 20px 24px; }
.pd__oem h2 { margin: 0; font-size: 18px; }
.pd__oem-note { margin: 4px 0 16px; font-size: 12px; color: var(--c-muted); }
.pd__oem-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
.pd__oem-item { display: grid; grid-template-columns: 56px 1fr auto; gap: 10px; align-items: center; padding: 10px; border: 1px solid var(--c-border); border-radius: var(--radius-sm); font-size: 12px; }
.pd__oem-item small { display: block; color: var(--c-primary); font-weight: 700; }
.pd__oem-item:hover { border-color: var(--c-primary); }
.pd__tabs { margin-top: 24px; }
.spec { width: 100%; border-collapse: collapse; font-size: 13px; }
.spec th, .spec td { padding: 10px 14px; border-bottom: 1px solid var(--c-border); text-align: left; }
.spec tbody th { width: 240px; background: #fafafa; font-weight: 600; }
.spec thead th { background: var(--c-dark); color: #fff; }
.pd__desc { line-height: 1.8; margin: 0; }
.pd__center { display: flex; justify-content: center; padding: 24px; }
@media (max-width: 1023px) {
  .pd__top { grid-template-columns: 1fr; padding: 16px; gap: 20px; }
}
@media (max-width: 767px) {
  .pd__name { font-size: 18px; }
  .pd__trust { grid-template-columns: 1fr; }
  .spec tbody th { width: 45%; }
  .pd__actions { position: sticky; bottom: 0; background: #fff; padding: 10px 0; z-index: 5; }
}
</style>
