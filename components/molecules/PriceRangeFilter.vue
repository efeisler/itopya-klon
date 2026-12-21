<script setup lang="ts">
// Molecule: en az / en çok fiyat girişi. "Uygula" ile emit eder.
const props = defineProps<{ min?: number; max?: number; placeholderMin?: number; placeholderMax?: number }>()
const emit = defineEmits<{ apply: [range: { min?: number; max?: number }] }>()

const minText = ref(props.min?.toString() ?? '')
const maxText = ref(props.max?.toString() ?? '')
watch(
  () => [props.min, props.max],
  ([a, b]) => {
    minText.value = a?.toString() ?? ''
    maxText.value = b?.toString() ?? ''
  }
)

const toNum = (s: string): number | undefined => (s.trim() === '' || Number.isNaN(Number(s)) ? undefined : Number(s))

function apply(): void {
  emit('apply', { min: toNum(minText.value), max: toNum(maxText.value) })
}
</script>

<template>
  <section class="prf">
    <h4 class="prf__title">Fiyat</h4>
    <div class="prf__row">
      <AtomsInput v-model="minText" inputmode="numeric" :placeholder="placeholderMin ? String(placeholderMin) : 'En az'" @enter="apply" />
      <span>-</span>
      <AtomsInput v-model="maxText" inputmode="numeric" :placeholder="placeholderMax ? String(placeholderMax) : 'En çok'" @enter="apply" />
      <AtomsButton size="sm" variant="secondary" aria-label="Fiyat filtresini uygula" @click="apply">
        <AtomsIcon name="chevron-right" :size="16" />
      </AtomsButton>
    </div>
  </section>
</template>

<style scoped>
.prf { padding: 12px 0; border-bottom: 1px solid var(--c-border); }
.prf__title { margin: 0 0 8px; font-size: 13px; text-transform: uppercase; }
.prf__row { display: flex; align-items: center; gap: 6px; }
.prf__row :deep(.input) { height: 36px; }
</style>
