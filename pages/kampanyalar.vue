<script setup lang="ts">
// Sayfa: Kampanyalar listesi (SSR).
import type { Campaign } from '~/types'

const api = useApi()
const { data: campaigns, status, error, refresh } = await useAsyncData('campaigns', () => api.get<Campaign[]>('/campaigns'))

useSeoMeta({
  title: 'Kampanyalar',
  description: 'Bilgisayar parçaları ve oyuncu ekipmanlarında güncel kampanyalar, indirimler ve ödüllü fırsatlar.',
  ogTitle: 'Kampanyalar | itopya klon',
  ogDescription: 'Güncel indirim ve kampanyalar.'
})
</script>

<template>
  <div class="container">
    <MoleculesBreadcrumb :items="[{ label: 'Kampanyalar' }]" />
    <h1 class="page-title">Kampanyalar</h1>
    <div v-if="status === 'pending'" class="camps">
      <AtomsSkeleton v-for="i in 4" :key="i" height="260px" radius="8px" />
    </div>
    <MoleculesEmptyState v-else-if="error" tone="error" icon="alert" title="Kampanyalar yüklenemedi" :text="error.message" action-label="Tekrar Dene" @action="refresh()" />
    <MoleculesEmptyState v-else-if="!campaigns?.length" title="Şu an aktif kampanya yok" />
    <div v-else class="camps">
      <NuxtLink v-for="c in campaigns" :key="c.slug" :to="`/kampanya/${c.slug}`" class="camp card">
        <AtomsImage :src="c.image" :alt="c.title" ratio="3 / 1" fit="cover" />
        <div class="camp__body">
          <AtomsBadge tone="danger">{{ c.discountText }}</AtomsBadge>
          <h2>{{ c.title }}</h2>
          <p>{{ c.description }}</p>
          <small>Son gün: {{ formatDate(c.endsAt) }} · {{ c.productIds.length }} ürün</small>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.page-title { margin: 0 0 16px; font-size: 22px; }
.camps { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
.camp { overflow: hidden; transition: box-shadow 0.2s; }
.camp:hover { box-shadow: var(--shadow-lg); }
.camp__body { padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
.camp__body h2 { margin: 4px 0 0; font-size: 18px; }
.camp__body p { margin: 0; color: var(--c-muted); font-size: 13px; }
.camp__body small { color: var(--c-muted); }
@media (max-width: 767px) {
  .camps { grid-template-columns: 1fr; }
}
</style>
