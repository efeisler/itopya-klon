<script setup lang="ts">
// Molecule: tek bildirim kutusu.
import type { Toast } from '~/types'

defineProps<{ toast: Toast }>()
const emit = defineEmits<{ close: [] }>()
const icons = { success: 'check', error: 'alert', info: 'info' } as const
</script>

<template>
  <div class="toast" :class="`toast--${toast.type}`" role="status">
    <AtomsIcon :name="icons[toast.type]" :size="18" />
    <span class="toast__msg">{{ toast.message }}</span>
    <button type="button" class="toast__close" aria-label="Kapat" @click="emit('close')">
      <AtomsIcon name="close" :size="14" />
    </button>
  </div>
</template>

<style scoped>
.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 280px;
  max-width: 380px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: #fff;
  box-shadow: var(--shadow-lg);
  border-left: 4px solid;
}
.toast--success { border-color: var(--c-success); color: var(--c-success); }
.toast--error { border-color: var(--c-danger); color: var(--c-danger); }
.toast--info { border-color: var(--c-dark); color: var(--c-dark); }
.toast__msg { flex: 1; color: var(--c-text); font-size: 13px; }
.toast__close { border: 0; background: none; color: var(--c-muted); cursor: pointer; }
</style>
