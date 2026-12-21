<script setup lang="ts">
// Atom: form etiketi, zorunlu alanlarda yıldız.
withDefaults(defineProps<{ for?: string; required?: boolean }>(), { for: undefined, required: false })
</script>

<template>
  <label class="label" :for="$props.for">
    <slot />
    <span v-if="required" class="label__req" aria-hidden="true">*</span>
  </label>
</template>

<style scoped>
.label {
  display: block;
  margin-bottom: 6px;
  font-size: 13px;
  font-weight: 600;
}
.label__req { color: var(--c-danger); margin-left: 2px; }
</style>
