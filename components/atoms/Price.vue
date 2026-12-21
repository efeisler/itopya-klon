<script setup lang="ts">
// Atom: tek bir fiyatı TL formatında gösterir.
withDefaults(defineProps<{ value: number; size?: 'sm' | 'md' | 'lg'; strike?: boolean }>(), { size: 'md', strike: false })
</script>

<template>
  <span class="price" :class="[`price--${size}`, { 'price--strike': strike }]">{{ formatPrice(value) }}</span>
</template>

<style scoped>
.price {
  font-weight: 700;
  color: var(--c-text);
  white-space: nowrap;
}
.price--sm { font-size: 13px; }
.price--md { font-size: 18px; }
.price--lg { font-size: 26px; }
.price--strike {
  font-weight: 400;
  color: var(--c-muted);
  text-decoration: line-through;
}
</style>
