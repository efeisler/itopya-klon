<script setup lang="ts">
// Molecule: adres kartı. Seçilebilir (ödeme adımı) veya düzenlenebilir (hesabım).
import type { Address } from '~/types'

withDefaults(defineProps<{ address: Address; selectable?: boolean; selected?: boolean; editable?: boolean }>(), {
  selectable: false,
  selected: false,
  editable: true
})
const emit = defineEmits<{ select: []; edit: []; remove: [] }>()
</script>

<template>
  <div
    class="ac"
    :class="{ 'ac--selectable': selectable, 'ac--selected': selected }"
    :role="selectable ? 'radio' : undefined"
    :aria-checked="selectable ? selected : undefined"
    :tabindex="selectable ? 0 : undefined"
    @click="selectable && emit('select')"
    @keydown.enter="selectable && emit('select')"
  >
    <header class="ac__head">
      <strong>{{ address.title }}</strong>
      <AtomsBadge v-if="address.isDefault" tone="muted">Varsayılan</AtomsBadge>
    </header>
    <p class="ac__name">{{ address.fullName }} · {{ address.phone }}</p>
    <p class="ac__line">{{ address.line }}</p>
    <p class="ac__line">{{ address.district }} / {{ address.city }} {{ address.postalCode }}</p>
    <footer v-if="editable" class="ac__actions">
      <AtomsButton size="sm" variant="ghost" @click.stop="emit('edit')"><AtomsIcon name="edit" :size="14" /> Düzenle</AtomsButton>
      <AtomsButton size="sm" variant="ghost" @click.stop="emit('remove')"><AtomsIcon name="trash" :size="14" /> Sil</AtomsButton>
    </footer>
  </div>
</template>

<style scoped>
.ac {
  padding: 16px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius);
  background: #fff;
}
.ac--selectable { cursor: pointer; }
.ac--selected { border-color: var(--c-primary); box-shadow: 0 0 0 1px var(--c-primary); }
.ac__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.ac__name { margin: 0 0 4px; font-size: 13px; }
.ac__line { margin: 0; font-size: 13px; color: var(--c-muted); }
.ac__actions { display: flex; gap: 4px; margin-top: 10px; }
</style>
