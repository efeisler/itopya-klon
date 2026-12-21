<script setup lang="ts">
// Molecule: sepet satırı. Adet değişimi ve silme emit edilir; store'u organism/sayfa günceller.
import type { CartItem } from '~/types'

const props = withDefaults(defineProps<{ item: CartItem; compact?: boolean }>(), { compact: false })
const emit = defineEmits<{ 'update:quantity': [qty: number]; remove: [] }>()

const qty = computed({
  get: () => props.item.quantity,
  set: (v: number) => emit('update:quantity', v)
})
</script>

<template>
  <div class="ci" :class="{ 'ci--compact': compact }">
    <NuxtLink :to="`/urun/${item.slug}`" class="ci__img">
      <AtomsImage :src="item.image" :alt="item.name" />
    </NuxtLink>
    <div class="ci__body">
      <NuxtLink :to="`/urun/${item.slug}`" class="ci__name">{{ item.name }}</NuxtLink>
      <div class="ci__row">
        <MoleculesQuantitySelector v-model="qty" :max="Math.min(item.stock, 10)" :size="compact ? 'sm' : 'md'" />
        <AtomsPrice :value="item.price * item.quantity" :size="compact ? 'sm' : 'md'" />
      </div>
    </div>
    <button type="button" class="ci__remove" aria-label="Ürünü sepetten çıkar" @click="emit('remove')">
      <AtomsIcon name="trash" :size="18" />
    </button>
  </div>
</template>

<style scoped>
.ci {
  display: grid;
  grid-template-columns: 96px 1fr auto;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--c-border);
  align-items: start;
}
.ci--compact { grid-template-columns: 64px 1fr auto; gap: 10px; padding: 12px 0; }
.ci__img { border: 1px solid var(--c-border); border-radius: var(--radius-sm); overflow: hidden; }
.ci__name { display: block; font-weight: 600; margin-bottom: 10px; line-height: 1.35; }
.ci--compact .ci__name { font-size: 12px; font-weight: 500; }
.ci__name:hover { color: var(--c-primary); }
.ci__row { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.ci__remove { border: 0; background: none; color: var(--c-muted); cursor: pointer; padding: 4px; }
.ci__remove:hover { color: var(--c-danger); }
</style>
