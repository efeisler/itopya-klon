<script setup lang="ts">
// Sayfa: Eşleşmeyen tüm adresler (catch-all) → 404. error.vue sayfası gösterilir ve HTTP durum kodu 404 döner.
const route = useRoute()
throw createError({ statusCode: 404, message: `Sayfa bulunamadı: ${route.path}`, fatal: true })
</script>

<template>
  <div />
</template>
