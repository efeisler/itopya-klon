<script setup lang="ts">
// Atom: yatay ayraç, isteğe bağlı ortada metin ("veya").
defineProps<{ text?: string }>()
</script>

<template>
  <div class="divider" role="separator">
    <span v-if="text" class="divider__text">{{ text }}</span>
  </div>
</template>

<style scoped>
.divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 16px 0;
  color: var(--c-muted);
  font-size: 12px;
}
.divider::before,
.divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: var(--c-border);
}
</style>
