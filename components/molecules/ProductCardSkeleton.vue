<script setup lang="ts">
// Molecule: ürün kartı yüklenirken gösterilen iskelet.
</script>

<template>
  <div class="pcs" aria-hidden="true">
    <AtomsSkeleton height="180px" radius="6px" />
    <AtomsSkeleton height="14px" />
    <AtomsSkeleton height="14px" width="70%" />
    <AtomsSkeleton height="22px" width="50%" />
    <AtomsSkeleton height="40px" />
  </div>
</template>

<style scoped>
.pcs {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  background: #fff;
  border: 1px solid var(--c-border);
  border-radius: var(--radius);
}
</style>
