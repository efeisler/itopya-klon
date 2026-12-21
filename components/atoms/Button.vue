<script setup lang="ts">
// Atom: tüm butonlar. "to" verilirse NuxtLink olarak render edilir.
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit'
    to?: string
    block?: boolean
    loading?: boolean
    disabled?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button', to: undefined, block: false, loading: false, disabled: false }
)

const emit = defineEmits<{ click: [event: MouseEvent] }>()

function onClick(event: MouseEvent): void {
  if (props.disabled || props.loading) return
  emit('click', event)
}
</script>

<template>
  <NuxtLink v-if="to" :to="to" class="btn" :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block }]">
    <slot />
  </NuxtLink>
  <button
    v-else
    :type="type"
    class="btn"
    :class="[`btn--${variant}`, `btn--${size}`, { 'btn--block': block, 'btn--loading': loading }]"
    :disabled="disabled || loading"
    :aria-busy="loading"
    @click="onClick"
  >
    <span v-if="loading" class="btn__spinner" aria-hidden="true" />
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
  white-space: nowrap;
}
.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
.btn--sm { padding: 6px 12px; font-size: 13px; }
.btn--md { padding: 10px 18px; font-size: 14px; }
.btn--lg { padding: 14px 24px; font-size: 16px; }
.btn--block { width: 100%; }

.btn--primary { background: var(--c-primary); color: #fff; }
.btn--primary:hover:not(:disabled) { background: var(--c-primary-dark); }
.btn--secondary { background: var(--c-dark); color: #fff; }
.btn--secondary:hover:not(:disabled) { background: var(--c-dark-2); }
.btn--outline { background: #fff; color: var(--c-dark); border-color: var(--c-border); }
.btn--outline:hover:not(:disabled) { border-color: var(--c-primary); color: var(--c-primary); }
.btn--ghost { background: transparent; color: inherit; }
.btn--ghost:hover:not(:disabled) { background: rgba(0, 0, 0, 0.05); }
.btn--danger { background: var(--c-danger); color: #fff; }

.btn__spinner {
  width: 14px;
  height: 14px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin {
  to { transform: rotate(360deg); }
}
</style>
