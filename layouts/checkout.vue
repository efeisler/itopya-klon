<script setup lang="ts">
// Template: ödeme iskeleti — logo, adım göstergesi (#steps slotu), güvenli ödeme notu. Menü ve footer yok.
</script>

<template>
  <div class="co">
    <header class="co__head">
      <div class="container co__head-inner">
        <AtomsLogo />
        <div class="co__steps"><slot name="steps" /></div>
        <span class="co__secure"><AtomsIcon name="shield" :size="18" /> Güvenli Ödeme</span>
      </div>
    </header>
    <main class="container co__main">
      <slot />
    </main>
    <footer class="co__foot">© itopya klon · Ödeme adımları simülasyondur, gerçek tahsilat yapılmaz.</footer>
  </div>
</template>

<style scoped>
.co { min-height: 100vh; display: flex; flex-direction: column; }
.co__head { background: var(--c-dark); color: #fff; }
.co__head-inner { display: flex; align-items: center; justify-content: space-between; gap: 16px; height: 72px; }
.co__steps :deep(.steps__item) { color: #94a3b8; }
.co__steps :deep(.steps__item--active) { color: var(--c-primary); }
.co__steps :deep(.steps__item--done) { color: #4ade80; }
.co__secure { display: flex; align-items: center; gap: 6px; font-size: 13px; color: #4ade80; }
.co__main { flex: 1; padding-top: 24px; padding-bottom: 40px; }
.co__foot { padding: 16px; text-align: center; font-size: 12px; color: var(--c-muted); }
@media (max-width: 767px) {
  .co__secure { display: none; }
}
</style>
