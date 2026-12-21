<script setup lang="ts">
// Organism: ürün görsel galerisi — büyük görsel, küçük resimler, büyütme (zoom) modalı.
const props = defineProps<{ images: string[]; alt: string }>()
const active = ref(0)
const zoom = ref(false)
const current = computed(() => props.images[active.value] ?? '')
watch(() => props.images, () => (active.value = 0))
</script>

<template>
  <div class="gal">
    <div class="gal__thumbs" role="tablist" aria-label="Ürün görselleri">
      <button
        v-for="(img, i) in images"
        :key="i"
        type="button"
        role="tab"
        class="gal__thumb"
        :class="{ 'gal__thumb--active': i === active }"
        :aria-selected="i === active"
        :aria-label="`${i + 1}. görsel`"
        @click="active = i"
      >
        <AtomsImage :src="img" :alt="`${alt} ${i + 1}`" />
      </button>
    </div>
    <button type="button" class="gal__main" aria-label="Görseli büyüt" @click="zoom = true">
      <AtomsImage :src="current" :alt="alt" />
    </button>
    <MoleculesModalShell :open="zoom" :title="alt" width="900px" @close="zoom = false">
      <AtomsImage :src="current" :alt="alt" />
      <div class="gal__zoom-nav">
        <AtomsButton variant="outline" :disabled="active === 0" @click="active--"><AtomsIcon name="chevron-left" /></AtomsButton>
        <span>{{ active + 1 }} / {{ images.length }}</span>
        <AtomsButton variant="outline" :disabled="active === images.length - 1" @click="active++"><AtomsIcon name="chevron-right" /></AtomsButton>
      </div>
    </MoleculesModalShell>
  </div>
</template>

<style scoped>
.gal { display: grid; grid-template-columns: 80px 1fr; gap: 12px; }
.gal__thumbs { display: flex; flex-direction: column; gap: 8px; }
.gal__thumb { padding: 2px; border: 1px solid var(--c-border); border-radius: var(--radius-sm); background: #fff; cursor: pointer; }
.gal__thumb--active { border-color: var(--c-primary); }
.gal__main { padding: 16px; border: 1px solid var(--c-border); border-radius: var(--radius); background: #fff; cursor: zoom-in; }
.gal__zoom-nav { display: flex; justify-content: center; align-items: center; gap: 16px; margin-top: 12px; }
@media (max-width: 767px) {
  .gal { grid-template-columns: 1fr; }
  .gal__thumbs { flex-direction: row; order: 2; overflow-x: auto; }
  .gal__thumb { width: 64px; flex-shrink: 0; }
}
</style>
