<script setup lang="ts">
// Sayfa: Siparişlerim (CSR). Firestore orders koleksiyonu, duruma göre süzme (itopya: ?statu= iptal/iade).
import type { OrderStatus } from '~/types'

useSeoMeta({ title: 'Siparişlerim', robots: 'noindex' })

const { list, loading, error, load } = useOrders()
onMounted(load)

const route = useRoute()
type FilterKey = 'tumu' | OrderStatus
const filter = computed<FilterKey>(() => {
  const s = route.query.durum
  return typeof s === 'string' && s in ORDER_STATUS_LABELS ? (s as OrderStatus) : 'tumu'
})
const tabs: { key: FilterKey; label: string }[] = [
  { key: 'tumu', label: 'Tümü' },
  { key: 'hazirlaniyor', label: 'Hazırlanıyor' },
  { key: 'kargoda', label: 'Kargoda' },
  { key: 'teslim-edildi', label: 'Teslim Edildi' },
  { key: 'iptal', label: 'İptal Taleplerim' },
  { key: 'iade', label: 'İade Taleplerim' }
]
const visible = computed(() => (filter.value === 'tumu' ? list.value : list.value.filter((o) => o.status === filter.value)))
</script>

<template>
  <div class="acc-page">
    <h1 class="acc-title">Siparişlerim</h1>
    <nav class="ord-tabs" aria-label="Sipariş durumu">
      <NuxtLink
        v-for="t in tabs"
        :key="t.key"
        :to="{ query: t.key === 'tumu' ? {} : { durum: t.key } }"
        :class="{ active: filter === t.key }"
      >
        {{ t.label }}
      </NuxtLink>
    </nav>
    <div v-if="loading" class="ord-list">
      <AtomsSkeleton v-for="i in 3" :key="i" height="130px" radius="8px" />
    </div>
    <MoleculesEmptyState v-else-if="error" tone="error" icon="alert" :title="error" action-label="Tekrar Dene" @action="load()" />
    <MoleculesEmptyState
      v-else-if="!visible.length"
      icon="package"
      title="Sipariş bulunamadı"
      :text="filter === 'tumu' ? 'Henüz siparişiniz bulunmuyor.' : 'Bu durumda siparişiniz yok.'"
      action-label="Alışverişe Başla"
      action-to="/"
    />
    <div v-else class="ord-list">
      <MoleculesOrderCard v-for="o in visible" :key="o.id" :order="o" />
    </div>
  </div>
</template>

<style scoped>
.ord-tabs { display: flex; gap: 6px; margin-bottom: 16px; overflow-x: auto; }
.ord-tabs a { padding: 8px 14px; border: 1px solid var(--c-border); border-radius: 999px; background: #fff; font-size: 13px; white-space: nowrap; }
.ord-tabs a.active { background: var(--c-dark); border-color: var(--c-dark); color: #fff; }
.ord-list { display: flex; flex-direction: column; gap: 12px; }
</style>
