<script setup lang="ts">
// Kök bileşen: layout + sayfa, ve tüm layout'larda ortak olan modal/çekmece/toast katmanı.
</script>

<template>
  <NuxtLoadingIndicator color="#ff6a00" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <ClientOnly>
    <OrganismsMiniCartDrawer />
    <OrganismsMobileMenuDrawer />
    <OrganismsLoginModal />
    <OrganismsQuickViewModal />
    <OrganismsToastContainer />
  </ClientOnly>
</template>
