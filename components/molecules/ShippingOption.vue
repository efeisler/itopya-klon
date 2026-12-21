<script setup lang="ts">
// Molecule: kargo seçeneği kartı (radyo + açıklama + ücret).
import type { ShippingOption } from '~/types'

defineProps<{ option: ShippingOption }>()
const model = defineModel<string>({ default: '' })
</script>

<template>
  <div class="so" :class="{ 'so--active': model === option.id }">
    <AtomsRadio v-model="model" name="shipping" :value="option.id">
      <span class="so__row">
        <span>
          <strong>{{ option.label }}</strong>
          <small>{{ option.description }}</small>
        </span>
        <span class="so__price">{{ option.price === 0 ? 'Ücretsiz' : formatPrice(option.price) }}</span>
      </span>
    </AtomsRadio>
  </div>
</template>

<style scoped>
.so { padding: 14px 16px; border: 1px solid var(--c-border); border-radius: var(--radius); background: #fff; }
.so--active { border-color: var(--c-primary); }
.so__row { display: flex; justify-content: space-between; gap: 12px; width: 100%; }
.so__row small { display: block; color: var(--c-muted); margin-top: 2px; }
.so__price { font-weight: 700; white-space: nowrap; }
</style>
