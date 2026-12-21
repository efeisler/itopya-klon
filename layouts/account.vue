<script setup lang="ts">
// Template: hesap alanı iskeleti — header/footer + solda hesap menüsü, sağda içerik.
</script>

<template>
  <div class="acc">
    <OrganismsAppHeader />
    <div class="container acc__body">
      <OrganismsAccountSidebar class="acc__side" />
      <main class="acc__main">
        <slot />
      </main>
    </div>
    <OrganismsAppFooter />
  </div>
</template>

<style scoped>
.acc { min-height: 100vh; display: flex; flex-direction: column; }
.acc__body { flex: 1; display: grid; grid-template-columns: 260px 1fr; gap: 24px; align-items: start; padding-top: 24px; }
.acc__main { min-width: 0; }
@media (max-width: 1023px) {
  .acc__body { grid-template-columns: 1fr; gap: 16px; }
}
</style>
