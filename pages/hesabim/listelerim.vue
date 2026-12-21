<script setup lang="ts">
// Sayfa: Listelerim / Favorilerim (CSR). Favorites store'daki id'ler için ürünler API'den toplu çekilir.
useSeoMeta({ title: 'Listelerim', robots: 'noindex' })

const favorites = useFavoritesStore()
const ids = computed(() => favorites.items.map((i) => i.productId))
const { data: products, status } = useProductsByIds(ids)

// Listeden çıkarılan ürün API'den yeniden çekilmeden ızgaradan da düşsün
const visible = computed(() => (products.value ?? []).filter((p) => favorites.has(p.id)))
</script>

<template>
  <div class="acc-page">
    <h1 class="acc-title">Listelerim <small v-if="favorites.count">({{ favorites.count }} ürün)</small></h1>
    <OrganismsProductGrid v-if="favorites.loading || status === 'pending' || visible.length" :products="visible" :loading="favorites.loading || status === 'pending'" :columns="3" />
    <MoleculesEmptyState
      v-else
      icon="heart"
      title="Listeniz boş"
      text="Beğendiğiniz ürünleri kalp simgesine tıklayarak listenize ekleyebilirsiniz."
      action-label="Ürünleri Keşfet"
      action-to="/"
    />
  </div>
</template>

<style scoped>
.acc-title small { font-size: 14px; font-weight: 400; color: var(--c-muted); }
</style>
