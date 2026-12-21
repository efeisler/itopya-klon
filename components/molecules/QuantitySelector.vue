<script setup lang="ts">
// Molecule: − adet + seçici. Stok sınırını aşamaz.
const props = withDefaults(defineProps<{ max?: number; min?: number; size?: 'sm' | 'md' }>(), { max: 99, min: 1, size: 'md' })
const model = defineModel<number>({ default: 1 })

function change(delta: number): void {
  const next = model.value + delta
  if (next >= props.min && next <= props.max) model.value = next
}
</script>

<template>
  <div class="qty" :class="`qty--${size}`">
    <button type="button" class="qty__btn" :disabled="model <= min" aria-label="Azalt" @click="change(-1)">
      <AtomsIcon name="minus" :size="16" />
    </button>
    <span class="qty__value" aria-live="polite">{{ model }}</span>
    <button type="button" class="qty__btn" :disabled="model >= max" aria-label="Arttır" @click="change(1)">
      <AtomsIcon name="plus" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.qty {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  background: #fff;
}
.qty__btn {
  width: 36px;
  height: 40px;
  border: 0;
  background: none;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.qty__btn:disabled { opacity: 0.35; cursor: not-allowed; }
.qty__value { min-width: 32px; text-align: center; font-weight: 600; }
.qty--sm .qty__btn { width: 28px; height: 30px; }
</style>
