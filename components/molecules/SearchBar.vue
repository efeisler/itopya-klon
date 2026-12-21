<script setup lang="ts">
// Molecule: arama kutusu + öneri listesi. Öneriler prop olarak gelir (API çağrısını organism yapar).
import type { SearchSuggestion } from '~/types'

withDefaults(defineProps<{ suggestions?: SearchSuggestion[]; loading?: boolean }>(), {
  suggestions: () => [],
  loading: false
})
const query = defineModel<string>({ default: '' })
const emit = defineEmits<{ submit: [q: string]; select: [s: SearchSuggestion] }>()

const open = ref(false)
const typeLabel: Record<SearchSuggestion['type'], string> = { product: 'Ürün', category: 'Kategori', brand: 'Marka' }

function submit(): void {
  open.value = false
  if (query.value.trim()) emit('submit', query.value.trim())
}
function choose(s: SearchSuggestion): void {
  open.value = false
  emit('select', s)
}
function close(): void {
  // Tıklama öneriye ulaşsın diye kapanmayı biraz geciktir
  setTimeout(() => (open.value = false), 150)
}
</script>

<template>
  <form class="search" role="search" @submit.prevent="submit">
    <AtomsInput
      v-model="query"
      type="search"
      class="search__input"
      placeholder="Ürün, kategori veya marka ara"
      autocomplete="off"
      @focus="open = true"
      @blur="close"
    />
    <button class="search__btn" type="submit" aria-label="Ara">
      <AtomsIcon name="search" />
    </button>
    <ul v-if="open && query.length >= 2 && (suggestions.length || loading)" class="search__list">
      <li v-if="loading" class="search__loading"><AtomsSpinner :size="18" /></li>
      <li v-for="s in suggestions" :key="s.link">
        <button type="button" class="search__item" @mousedown.prevent="choose(s)">
          <span class="search__type">{{ typeLabel[s.type] }}</span>
          <span>{{ s.label }}</span>
        </button>
      </li>
    </ul>
  </form>
</template>

<style scoped>
.search { position: relative; display: flex; width: 100%; }
.search__input { border-radius: var(--radius-sm) 0 0 var(--radius-sm); border-right: 0; }
.search__btn {
  width: 52px;
  border: 0;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: var(--c-primary);
  color: #fff;
  cursor: pointer;
}
.search__btn:hover { background: var(--c-primary-dark); }
.search__list {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 60;
  margin: 0;
  padding: 6px 0;
  list-style: none;
  background: #fff;
  border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  color: var(--c-text);
  max-height: 420px;
  overflow: auto;
}
.search__item {
  display: flex;
  gap: 10px;
  align-items: center;
  width: 100%;
  padding: 8px 14px;
  border: 0;
  background: none;
  text-align: left;
  cursor: pointer;
}
.search__item:hover { background: var(--c-bg); }
.search__type {
  font-size: 11px;
  color: var(--c-muted);
  min-width: 56px;
}
.search__loading { display: flex; justify-content: center; padding: 8px; }
</style>
