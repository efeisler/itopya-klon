<script setup lang="ts">
// Molecule: "Siparişlerim" listesindeki sipariş özeti.
import type { Order } from '~/types'

defineProps<{ order: Order }>()
const tones = { hazirlaniyor: 'primary', kargoda: 'dark', 'teslim-edildi': 'success', iptal: 'danger', iade: 'muted' } as const
</script>

<template>
  <article class="oc">
    <header class="oc__head">
      <div>
        <span class="oc__label">Sipariş No</span>
        <strong>#{{ order.id.slice(0, 8).toUpperCase() }}</strong>
      </div>
      <div>
        <span class="oc__label">Tarih</span>
        <span>{{ formatDate(order.createdAt) }}</span>
      </div>
      <div>
        <span class="oc__label">Tutar</span>
        <AtomsPrice :value="order.total" size="sm" />
      </div>
      <AtomsBadge :tone="tones[order.status]">{{ ORDER_STATUS_LABELS[order.status] }}</AtomsBadge>
    </header>
    <div class="oc__items">
      <div v-for="item in order.items.slice(0, 4)" :key="item.productId" class="oc__thumb" :title="item.name">
        <AtomsImage :src="item.image" :alt="item.name" />
      </div>
      <span v-if="order.items.length > 4" class="oc__more">+{{ order.items.length - 4 }}</span>
      <AtomsButton :to="`/hesabim/siparisler/${order.id}`" size="sm" variant="outline" class="oc__detail">Sipariş Detayı</AtomsButton>
    </div>
  </article>
</template>

<style scoped>
.oc { border: 1px solid var(--c-border); border-radius: var(--radius); background: #fff; }
.oc__head {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
  padding: 12px 16px;
  background: var(--c-bg);
  border-bottom: 1px solid var(--c-border);
  font-size: 13px;
}
.oc__head > div { display: flex; flex-direction: column; }
.oc__label { font-size: 11px; color: var(--c-muted); }
.oc__items { display: flex; align-items: center; gap: 8px; padding: 12px 16px; }
.oc__thumb { width: 56px; border: 1px solid var(--c-border); border-radius: var(--radius-sm); }
.oc__more { color: var(--c-muted); font-size: 13px; }
.oc__detail { margin-left: auto; }
</style>
