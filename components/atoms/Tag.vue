<script setup lang="ts">
// Atom: seçili filtre etiketi; removable ise çarpı ile kaldırılır.
withDefaults(defineProps<{ removable?: boolean }>(), { removable: false })
const emit = defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="tag">
    <slot />
    <button v-if="removable" type="button" class="tag__remove" aria-label="Kaldır" @click="emit('remove')">×</button>
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: 999px;
  font-size: 12px;
}
.tag__remove {
  border: 0;
  background: none;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  color: var(--c-muted);
  padding: 0;
}
.tag__remove:hover { color: var(--c-danger); }
</style>
