<script setup lang="ts">
// Molecule: sayfa numaraları. Uzun listelerde ortayı "…" ile kısaltır.
const props = defineProps<{ page: number; totalPages: number }>()
const emit = defineEmits<{ change: [page: number] }>()

const pages = computed<(number | '…')[]>(() => {
  const { page, totalPages } = props
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
  const set = new Set([1, totalPages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= totalPages))
  const sorted = [...set].sort((a, b) => a - b)
  const out: (number | '…')[] = []
  sorted.forEach((p, i) => {
    const prev = sorted[i - 1]
    if (prev !== undefined && p - prev > 1) out.push('…')
    out.push(p)
  })
  return out
})

function go(p: number): void {
  if (p >= 1 && p <= props.totalPages && p !== props.page) emit('change', p)
}
</script>

<template>
  <nav v-if="totalPages > 1" class="pg" aria-label="Sayfalama">
    <button type="button" class="pg__btn" :disabled="page === 1" aria-label="Önceki sayfa" @click="go(page - 1)">
      <AtomsIcon name="chevron-left" :size="16" />
    </button>
    <template v-for="(p, i) in pages" :key="i">
      <span v-if="p === '…'" class="pg__dots">…</span>
      <button
        v-else
        type="button"
        class="pg__btn"
        :class="{ 'pg__btn--active': p === page }"
        :aria-current="p === page ? 'page' : undefined"
        @click="go(p)"
      >
        {{ p }}
      </button>
    </template>
    <button type="button" class="pg__btn" :disabled="page === totalPages" aria-label="Sonraki sayfa" @click="go(page + 1)">
      <AtomsIcon name="chevron-right" :size="16" />
    </button>
  </nav>
</template>

<style scoped>
.pg { display: flex; justify-content: center; gap: 6px; margin: 24px 0; flex-wrap: wrap; }
.pg__btn {
  min-width: 38px;
  height: 38px;
  border: 1px solid var(--c-border);
  border-radius: var(--radius-sm);
  background: #fff;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.pg__btn:hover:not(:disabled) { border-color: var(--c-primary); color: var(--c-primary); }
.pg__btn:disabled { opacity: 0.4; cursor: not-allowed; }
.pg__btn--active { background: var(--c-primary); border-color: var(--c-primary); color: #fff; }
.pg__btn--active:hover:not(:disabled) { color: #fff; }
.pg__dots { align-self: center; color: var(--c-muted); }
</style>
