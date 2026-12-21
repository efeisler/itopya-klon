<script setup lang="ts">
// Molecule: tek ürün yorumu. showProduct=true ise "Yorumlarım" sayfasındaki gibi ürün adını da gösterir.
import type { Review } from '~/types'

withDefaults(defineProps<{ review: Review; showProduct?: boolean; removable?: boolean }>(), {
  showProduct: false,
  removable: false
})
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <article class="ri">
    <header class="ri__head">
      <AtomsRating :value="review.rating" />
      <strong>{{ review.userName }}</strong>
      <time :datetime="review.createdAt">{{ formatDate(review.createdAt) }}</time>
    </header>
    <p v-if="showProduct" class="ri__product">{{ review.productName }}</p>
    <p class="ri__text">{{ review.comment }}</p>
    <AtomsButton v-if="removable" size="sm" variant="ghost" @click="emit('remove')">
      <AtomsIcon name="trash" :size="14" /> Yorumu Sil
    </AtomsButton>
  </article>
</template>

<style scoped>
.ri { padding: 16px 0; border-bottom: 1px solid var(--c-border); }
.ri__head { display: flex; align-items: center; gap: 12px; font-size: 13px; flex-wrap: wrap; }
.ri__head time { color: var(--c-muted); margin-left: auto; font-size: 12px; }
.ri__product { margin: 8px 0 0; font-weight: 600; font-size: 13px; }
.ri__text { margin: 8px 0; line-height: 1.6; }
</style>
