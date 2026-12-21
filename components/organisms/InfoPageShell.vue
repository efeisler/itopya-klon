<script setup lang="ts">
// Organism: bilgilendirme sayfalarının ortak kabuğu — solda kurumsal sayfa menüsü, sağda içerik.
defineProps<{ title: string; updated?: string }>()
const links = [
  { label: 'Hakkımızda', to: '/hakkimizda' },
  { label: 'Mağazalarımız', to: '/magazalarimiz' },
  { label: 'İletişim', to: '/iletisim' },
  { label: 'Sıkça Sorulan Sorular', to: '/sss' },
  { label: 'İade ve Değişim Koşulları', to: '/iade-kosullari' },
  { label: 'Gizlilik Politikası', to: '/gizlilik-politikasi' },
  { label: 'Kullanım Koşulları', to: '/kullanim-kosullari' }
]
</script>

<template>
  <div class="container">
    <MoleculesBreadcrumb :items="[{ label: title }]" />
    <div class="info">
      <nav class="info__nav card" aria-label="Kurumsal sayfalar">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" active-class="active">{{ l.label }}</NuxtLink>
      </nav>
      <article class="info__body card">
        <h1>{{ title }}</h1>
        <p v-if="updated" class="info__updated">Son güncelleme: {{ updated }}</p>
        <slot />
      </article>
    </div>
  </div>
</template>

<style scoped>
.info { display: grid; grid-template-columns: 260px 1fr; gap: 20px; align-items: start; }
.info__nav { display: flex; flex-direction: column; padding: 8px 0; position: sticky; top: 16px; }
.info__nav a { padding: 11px 18px; font-size: 14px; border-left: 3px solid transparent; }
.info__nav a:hover { background: var(--c-bg); }
.info__nav a.active { border-left-color: var(--c-primary); color: var(--c-primary); font-weight: 600; background: #fff7ed; }
.info__body { padding: 28px 32px; line-height: 1.75; min-width: 0; }
.info__body h1 { margin: 0 0 8px; font-size: 24px; }
.info__updated { margin: 0 0 20px; font-size: 12px; color: var(--c-muted); }
.info__body :deep(h2) { font-size: 17px; margin: 24px 0 8px; }
.info__body :deep(p), .info__body :deep(li) { color: #374151; font-size: 14px; }
@media (max-width: 1023px) {
  .info { grid-template-columns: 1fr; }
  .info__nav { position: static; flex-direction: row; overflow-x: auto; padding: 0; }
  .info__nav a { white-space: nowrap; border-left: 0; border-bottom: 3px solid transparent; }
  .info__nav a.active { border-bottom-color: var(--c-primary); }
  .info__body { padding: 20px; }
}
</style>
