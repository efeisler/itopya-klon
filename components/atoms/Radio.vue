<script setup lang="ts">
// Atom: radyo düğmesi (kargo seçimi, ödeme yöntemi, taksit).
defineProps<{ value: string; name: string; label?: string }>()
const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="radio">
    <input v-model="model" type="radio" class="radio__input" :name="name" :value="value" />
    <span class="radio__dot" aria-hidden="true" />
    <span class="radio__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.radio { display: flex; align-items: center; gap: 10px; cursor: pointer; }
.radio__input { position: absolute; opacity: 0; width: 0; height: 0; }
.radio__dot {
  width: 18px;
  height: 18px;
  border: 2px solid #9ca3af;
  border-radius: 50%;
  flex-shrink: 0;
}
.radio__input:checked + .radio__dot {
  border-color: var(--c-primary);
  box-shadow: inset 0 0 0 3px #fff;
  background: var(--c-primary);
}
.radio__input:focus-visible + .radio__dot { outline: 2px solid var(--c-primary); outline-offset: 2px; }
.radio__label { flex: 1; }
</style>
