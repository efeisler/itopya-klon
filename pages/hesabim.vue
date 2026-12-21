<script setup lang="ts">
// Üst rota: /hesabim/** iç içe rotalarının kabuğu. Layout ve auth middleware alt sayfalara miras kalır.
definePageMeta({ layout: 'account', middleware: 'auth' })
</script>

<template>
  <NuxtPage />
</template>
