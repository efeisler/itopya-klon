<script setup lang="ts">
// Atom: ikon üzerindeki sayı balonu (sepet adedi vb.).
defineProps<{ count: number }>()
</script>

<template>
  <span v-if="count > 0" class="bubble">{{ count > 99 ? '99+' : count }}</span>
</template>

<style scoped>
.bubble {
  position: absolute;
  top: -6px;
  right: -8px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 9px;
  background: var(--c-primary);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
}
</style>
