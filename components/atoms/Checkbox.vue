<script setup lang="ts">
// Atom: etiketli onay kutusu.
defineProps<{ label: string; count?: number }>()
const model = defineModel<boolean>({ default: false })
</script>

<template>
  <label class="checkbox">
    <input v-model="model" type="checkbox" class="checkbox__input" />
    <span class="checkbox__box" aria-hidden="true" />
    <span class="checkbox__label">{{ label }}</span>
    <span v-if="count !== undefined" class="checkbox__count">({{ count }})</span>
  </label>
</template>

<style scoped>
.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 0;
  font-size: 13px;
}
.checkbox__input { position: absolute; opacity: 0; width: 0; height: 0; }
.checkbox__box {
  width: 16px;
  height: 16px;
  border: 1px solid #9ca3af;
  border-radius: 3px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
}
.checkbox__input:checked + .checkbox__box {
  background: var(--c-primary);
  border-color: var(--c-primary);
}
.checkbox__input:checked + .checkbox__box::after {
  content: '';
  width: 4px;
  height: 8px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg) translate(-1px, -1px);
}
.checkbox__input:focus-visible + .checkbox__box { outline: 2px solid var(--c-primary); outline-offset: 2px; }
.checkbox__count { color: var(--c-muted); }
</style>
