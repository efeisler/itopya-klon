<script setup lang="ts">
// Atom: açılır seçim kutusu.
defineProps<{ options: { value: string; label: string }[]; id?: string; invalid?: boolean; placeholder?: string }>()
const model = defineModel<string>({ default: '' })
</script>

<template>
  <select :id="id" v-model="model" class="select" :class="{ 'select--invalid': invalid }">
    <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
    <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
  </select>
</template>

<style scoped>
.select {
  height: 42px;
  width: 100%;
  padding: 0 32px 0 12px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23555' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 12px center;
  appearance: none;
  cursor: pointer;
}
.select:focus { outline: none; border-color: var(--c-primary); }
.select--invalid { border-color: var(--c-danger); }
</style>
