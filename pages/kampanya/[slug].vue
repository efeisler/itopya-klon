<script setup lang="ts">
// Sayfa: Kampanya / indirim detay sayfası (SSR) — banner, geri sayım ve kampanyalı ürünler.
import type { Campaign, ProductSummary } from '~/types'

const route = useRoute()
const slug = String(route.params.slug)
const api = useApi()

const { data, error } = await useAsyncData(`campaign-${slug}`, () =>
  api.get<{ campaign: Campaign; products: ProductSummary[] }>(`/campaigns/${slug}`)
)
if (error.value || !data.value) throw createError({ statusCode: error.value?.statusCode ?? 404, message: error.value?.message, fatal: true })

const campaign = computed(() => data.value!.campaign)
const sort = ref<'onerilen' | 'fiyat-artan' | 'fiyat-azalan' | 'indirim'>('onerilen')
const sortOptions = [
  { value: 'onerilen', label: 'Önerilen' },
  { value: 'fiyat-artan', label: 'En Düşük Fiyat' },
  { value: 'fiyat-azalan', label: 'En Yüksek Fiyat' },
  { value: 'indirim', label: 'En Yüksek İndirim' }
]
const sortProxy = computed({ get: () => sort.value as string, set: (v: string) => (sort.value = v as typeof sort.value) })
const products = computed(() => {
  const list = [...(data.value?.products ?? [])]
  if (sort.value === 'fiyat-artan') list.sort((a, b) => a.price - b.price)
  if (sort.value === 'fiyat-azalan') list.sort((a, b) => b.price - a.price)
  if (sort.value === 'indirim') list.sort((a, b) => discountPercent(b.price, b.oldPrice) - discountPercent(a.price, a.oldPrice))
  return list
})

// Geri sayım yalnızca istemcide çalışır (SSR ile saat farkı hidrasyon uyuşmazlığı yaratmasın)
const now = ref<number | null>(null)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  now.value = Date.now()
  timer = setInterval(() => (now.value = Date.now()), 1000)
})
onBeforeUnmount(() => clearInterval(timer))
const remaining = computed(() => {
  if (now.value === null) return null
  const ms = Math.max(0, new Date(campaign.value.endsAt).getTime() - now.value)
  const s = Math.floor(ms / 1000)
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 }
})

useSeoMeta({
  title: () => campaign.value.title,
  description: () => campaign.value.description,
  ogTitle: () => `${campaign.value.title} | itopya klon`,
  ogDescription: () => campaign.value.discountText,
  ogImage: () => campaign.value.image
})
</script>

<template>
  <div class="container">
    <MoleculesBreadcrumb :items="[{ label: 'Kampanyalar', to: '/kampanyalar' }, { label: campaign.title }]" />
    <section class="ch">
      <AtomsImage :src="campaign.image" :alt="campaign.title" ratio="4 / 1" fit="cover" />
      <div class="ch__bar">
        <div>
          <h1>{{ campaign.title }}</h1>
          <p>{{ campaign.description }}</p>
        </div>
        <div class="ch__countdown" aria-label="Kampanya bitişine kalan süre">
          <span class="ch__cd-label">Kampanya bitimine</span>
          <div v-if="remaining" class="ch__cd">
            <span><b>{{ remaining.d }}</b>Gün</span>
            <span><b>{{ String(remaining.h).padStart(2, '0') }}</b>Saat</span>
            <span><b>{{ String(remaining.m).padStart(2, '0') }}</b>Dk</span>
            <span><b>{{ String(remaining.s).padStart(2, '0') }}</b>Sn</span>
          </div>
          <span v-else class="ch__cd-date">{{ formatDate(campaign.endsAt) }}</span>
        </div>
      </div>
    </section>
    <div class="ct card">
      <span><strong>{{ products.length }}</strong> kampanyalı ürün</span>
      <div class="ct__sort">
        <label for="camp-sort">Sırala:</label>
        <AtomsSelect id="camp-sort" v-model="sortProxy" :options="sortOptions" />
      </div>
    </div>
    <OrganismsProductGrid :products="products" :columns="5" />
  </div>
</template>

<style scoped>
.ch { border-radius: var(--radius); overflow: hidden; background: #fff; box-shadow: var(--shadow); margin-bottom: 16px; }
.ch__bar { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding: 16px 20px; flex-wrap: wrap; }
.ch__bar h1 { margin: 0; font-size: 22px; }
.ch__bar p { margin: 4px 0 0; color: var(--c-muted); }
.ch__countdown { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; }
.ch__cd-label { font-size: 12px; color: var(--c-muted); }
.ch__cd { display: flex; gap: 6px; }
.ch__cd span { display: flex; flex-direction: column; align-items: center; min-width: 52px; padding: 6px; border-radius: var(--radius-sm); background: var(--c-dark); color: #fff; font-size: 10px; }
.ch__cd b { font-size: 20px; }
.ct { display: flex; justify-content: space-between; align-items: center; padding: 10px 14px; margin-bottom: 12px; font-size: 13px; }
.ct__sort { display: flex; align-items: center; gap: 8px; }
.ct__sort :deep(.select) { height: 36px; min-width: 180px; }
@media (max-width: 767px) {
  .ch__countdown { align-items: flex-start; }
}
</style>
