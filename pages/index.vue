<script setup lang="ts">
// Sayfa: Ana sayfa (SSR). Banner, ana sayfa bölümleri, OEM paketler ve markalar tek seferde paralel çekilir.
import type { Banner, Brand, OemPackage, ProductSummary } from '~/types'

interface HomeData {
  sections: { title: string; link: string; products: ProductSummary[] }[]
  flashDeal: ProductSummary | null
}

const api = useApi()
const { data, status, error, refresh } = await useAsyncData('home', async () => {
  const [banners, home, brands, oem] = await Promise.all([
    api.get<Banner[]>('/banners'),
    api.get<HomeData>('/home'),
    api.get<Brand[]>('/brands', { featured: true }),
    api.get<OemPackage[]>('/oem-packages')
  ])
  return { banners, home, brands, oem }
})

const hero = computed(() => data.value?.banners.filter((b) => b.position === 'hero') ?? [])
const small = computed(() => data.value?.banners.filter((b) => b.position === 'small') ?? [])
const spotlight = computed(() => data.value?.banners.filter((b) => b.position === 'spotlight') ?? [])
const firstSection = computed(() => data.value?.home.sections[0])
const otherSections = computed(() => data.value?.home.sections.slice(1) ?? [])

const { addToCart } = useCart()

useSeoMeta({
  title: 'Bilgisayar Parçaları, Gaming PC ve Oyuncu Ekipmanları',
  description: 'Ekran kartı, işlemci, anakart, hazır gaming bilgisayar ve oyuncu ekipmanlarında peşin fiyatına 6 taksit. itopya klon.',
  ogTitle: 'itopya klon — Donanım Mağazası',
  ogDescription: 'Bilgisayar parçaları ve gaming ekipmanlarında kampanyalı fiyatlar.',
  ogType: 'website',
  ogImage: '/images/banners/yilin-son-super-firsatlari.svg'
})
</script>

<template>
  <div class="container home">
    <div v-if="status === 'pending'" class="home__loading">
      <AtomsSkeleton height="360px" radius="8px" />
      <div class="home__skel-row"><MoleculesProductCardSkeleton v-for="i in 5" :key="i" /></div>
    </div>

    <MoleculesEmptyState
      v-else-if="error"
      tone="error"
      icon="alert"
      title="İçerik yüklenemedi"
      :text="error.message"
      action-label="Tekrar Dene"
      @action="refresh()"
    />

    <template v-else-if="data">
      <div class="home__top">
        <OrganismsHeroCarousel :banners="hero" class="home__hero" />
        <article v-if="data.home.flashDeal" class="flash card">
          <header class="flash__head">
            <AtomsBadge tone="danger">Sınırlı Süre</AtomsBadge>
            <span>Günün Fırsatı</span>
          </header>
          <NuxtLink :to="`/urun/${data.home.flashDeal.slug}`">
            <AtomsImage :src="data.home.flashDeal.images[0] ?? ''" :alt="data.home.flashDeal.name" />
            <h3 class="flash__name">{{ data.home.flashDeal.name }}</h3>
          </NuxtLink>
          <MoleculesProductPrice
            :price="data.home.flashDeal.price"
            :old-price="data.home.flashDeal.oldPrice"
            :show-installment="false"
          />
          <AtomsButton block @click="addToCart(data.home.flashDeal)">Sepete Ekle</AtomsButton>
        </article>
      </div>

      <div class="home__small">
        <MoleculesBannerTile v-for="b in small" :key="b.id" :image="b.image" :title="b.title" :to="b.link" ratio="3 / 2" />
      </div>

      <OrganismsProductCarousel v-if="firstSection" :title="firstSection.title" :link="firstSection.link" :products="firstSection.products" />

      <div class="home__spot">
        <MoleculesBannerTile v-for="b in spotlight" :key="b.id" :image="b.image" :title="b.title" :to="b.link" />
      </div>

      <section class="oem">
        <MoleculesSectionHeader title="OEM Paketler" link="/oem-paketler" />
        <div class="oem__grid">
          <NuxtLink v-for="p in data.oem.slice(0, 4)" :key="p.slug" :to="`/urun/${p.slug}`" class="oem__card card">
            <AtomsBadge :tone="p.tier === 'premium' ? 'dark' : 'primary'">{{ p.tier === 'premium' ? 'Premium' : 'OEM' }}</AtomsBadge>
            <AtomsImage :src="p.image" :alt="p.name" ratio="4 / 3" />
            <strong>{{ p.code }}</strong>
            <span class="oem__name">{{ p.name }}</span>
            <AtomsPrice :value="p.price" />
          </NuxtLink>
        </div>
      </section>

      <OrganismsProductCarousel v-for="s in otherSections" :key="s.title" :title="s.title" :link="s.link" :products="s.products" />

      <OrganismsBrandStrip :brands="data.brands" />
    </template>
  </div>
</template>

<style scoped>
.home { padding-top: 20px; }
.home__loading { display: flex; flex-direction: column; gap: 24px; }
.home__skel-row { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; }
.home__top { display: grid; grid-template-columns: 1fr 280px; gap: 16px; }
.home__hero { min-width: 0; }
.flash { padding: 14px; display: flex; flex-direction: column; gap: 8px; border: 2px solid var(--c-primary); }
.flash__head { display: flex; justify-content: space-between; align-items: center; font-weight: 700; color: var(--c-primary); }
.flash__name { margin: 6px 0 0; font-size: 13px; line-height: 1.4; font-weight: 600; }
.home__small { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 16px; }
.home__spot { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.oem { margin: 32px 0; }
.oem__grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.oem__card { display: flex; flex-direction: column; gap: 8px; padding: 14px; transition: box-shadow 0.2s; }
.oem__card:hover { box-shadow: var(--shadow-lg); }
.oem__name { font-size: 12px; color: var(--c-muted); line-height: 1.4; }
@media (max-width: 1023px) {
  .home__top { grid-template-columns: 1fr; }
  .flash { display: none; }
  .home__small, .oem__grid { grid-template-columns: repeat(2, 1fr); }
  .home__skel-row { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 767px) {
  .home__spot { grid-template-columns: 1fr; }
  /* Mobilde küçük bannerlar yatay kaydırılabilir tek satır */
  .home__small { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 42%; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
  .home__small > * { scroll-snap-align: start; }
  .home__skel-row { grid-template-columns: repeat(2, 1fr); }
}
</style>
