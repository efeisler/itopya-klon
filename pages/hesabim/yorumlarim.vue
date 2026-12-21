<script setup lang="ts">
// Sayfa: Yorumlarım / Değerlendirmelerim (CSR). Firestore reviews koleksiyonunda userId == uid.
useSeoMeta({ title: 'Yorumlarım', robots: 'noindex' })

const { list, loading, load, remove } = useMyReviews()
const toast = useToast()
onMounted(load)

async function onRemove(id: string): Promise<void> {
  if (!confirm('Yorumunuzu silmek istediğinize emin misiniz?')) return
  try {
    await remove(id)
    toast.success('Yorum silindi.')
  } catch {
    toast.error('Yorum silinemedi.')
  }
}
</script>

<template>
  <div class="acc-page">
    <h1 class="acc-title">Yorumlarım</h1>
    <div v-if="loading" class="card acc-card">
      <AtomsSkeleton v-for="i in 3" :key="i" height="70px" class="skel" />
    </div>
    <MoleculesEmptyState
      v-else-if="!list.length"
      icon="star"
      title="Henüz yorum yazmadınız"
      text="Satın aldığınız ürünlerin sayfasındaki 'Yorumlar' sekmesinden değerlendirme yapabilirsiniz."
    />
    <section v-else class="card acc-card">
      <MoleculesReviewItem v-for="r in list" :key="r.id" :review="r" show-product removable @remove="onRemove(r.id)" />
    </section>
  </div>
</template>

<style scoped>
.skel { margin-bottom: 12px; }
</style>
