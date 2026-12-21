<script setup lang="ts">
// Template: varsayılan iskelet — header + içerik + footer. Veri içermez.
</script>

<template>
  <div class="layout">
    <OrganismsAppHeader />
    <main class="layout__main">
      <slot />
    </main>
    <OrganismsAppFooter />
  </div>
</template>

<style scoped>
.layout { min-height: 100vh; display: flex; flex-direction: column; }
.layout__main { flex: 1; }
</style>
