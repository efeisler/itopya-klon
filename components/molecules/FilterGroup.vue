<script setup lang="ts">
// Molecule: filtre paneli başlığı + seçenek listesi (çoklu seçim). Uzun listelerde "Tümünü Göster".
import type { FacetOption } from '~/types'

const props = withDefaults(
  defineProps<{ title: string; options: FacetOption[]; labels?: Record<string, string>; initiallyOpen?: boolean }>(),
  { labels: () => ({}), initiallyOpen: true }
)
const selected = defineModel<string[]>({ default: () => [] })

const open = ref(props.initiallyOpen)
const showAll = ref(false)
const visible = computed(() => (showAll.value ? props.options : props.options.slice(0, 6)))

function toggle(value: string, checked: boolean): void {
  selected.value = checked ? [...selected.value, value] : selected.value.filter((v) => v !== value)
}
</script>

<template>
  <section class="fg">
    <button type="button" class="fg__head" :aria-expanded="open" @click="open = !open">
      <span>{{ title }}</span>
      <AtomsIcon :name="open ? 'minus' : 'plus'" :size="14" />
    </button>
    <div v-show="open" class="fg__body">
      <AtomsCheckbox
        v-for="o in visible"
        :key="o.value"
        :model-value="selected.includes(o.value)"
        :label="labels[o.value] ?? o.value"
        :count="o.count"
        @update:model-value="toggle(o.value, $event)"
      />
      <button v-if="options.length > 6" type="button" class="fg__more" @click="showAll = !showAll">
        {{ showAll ? 'Daha Az Göster' : 'Tümünü Göster' }}
      </button>
    </div>
  </section>
</template>

<style scoped>
.fg { border-bottom: 1px solid var(--c-border); padding: 12px 0; }
.fg__head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 700;
  font-size: 13px;
  text-transform: uppercase;
  cursor: pointer;
}
.fg__body { margin-top: 8px; max-height: 260px; overflow: auto; }
.fg__more { border: 0; background: none; padding: 6px 0 0; color: var(--c-primary); font-size: 12px; cursor: pointer; }
</style>
