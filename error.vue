<script setup lang="ts">
// Genel hata sayfası: 404 ve diğer tüm yakalanmamış hatalar (createError fatal) buraya düşer.
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const is404 = computed(() => props.error.statusCode === 404)

useSeoMeta({ title: () => (is404.value ? 'Sayfa Bulunamadı' : 'Bir Hata Oluştu'), robots: 'noindex' })

function goHome(): void {
  void clearError({ redirect: '/' })
}
</script>

<template>
  <NuxtLayout name="default">
    <div class="container err">
      <div class="err__box card">
        <span class="err__code">{{ error.statusCode }}</span>
        <h1>{{ is404 ? 'Aradığınız sayfa bulunamadı' : 'Bir şeyler ters gitti' }}</h1>
        <p>
          {{ is404 ? 'Sayfa kaldırılmış, adı değişmiş veya geçici olarak kullanılamıyor olabilir.' : error.message || 'Beklenmeyen bir hata oluştu, lütfen tekrar deneyin.' }}
        </p>
        <div class="err__actions">
          <AtomsButton @click="goHome"><AtomsIcon name="home" :size="16" /> Ana Sayfaya Dön</AtomsButton>
          <AtomsButton v-if="!is404" variant="outline" @click="() => reloadNuxtApp()">Sayfayı Yenile</AtomsButton>
          <AtomsButton v-else to="/kampanyalar" variant="outline">Kampanyalara Göz At</AtomsButton>
        </div>
      </div>
    </div>
  </NuxtLayout>
</template>

<style scoped>
.err { padding-top: 48px; padding-bottom: 48px; }
.err__box { max-width: 620px; margin: 0 auto; padding: 48px 32px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 10px; }
.err__code { font-size: 96px; font-weight: 800; line-height: 1; color: var(--c-primary); }
.err__box h1 { margin: 8px 0 0; font-size: 24px; }
.err__box p { margin: 0; color: var(--c-muted); max-width: 440px; }
.err__actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; justify-content: center; }
</style>
