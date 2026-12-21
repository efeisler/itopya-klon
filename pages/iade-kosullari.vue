<script setup lang="ts">
// Sayfa: İade ve Değişim Koşulları (SSG).
useSeoMeta({
  title: 'İade ve Değişim Koşulları',
  description: '14 gün içinde koşulsuz iade, değişim ve garanti süreçleri (örnek metin).',
  ogTitle: 'İade ve Değişim Koşulları | itopya klon',
  ogDescription: 'İade ve değişim süreçleri.'
})
const steps = ['Hesabım > Siparişlerim sayfasından iade talebi oluşturun.', 'Ürünü orijinal kutusu ve faturasıyla paketleyin.', 'Size iletilen iade kodu ile anlaşmalı kargoya ücretsiz teslim edin.', 'Ürün depomuza ulaştıktan sonra 3 iş günü içinde ödemeniz iade edilir.']
</script>

<template>
  <OrganismsInfoPageShell title="İade ve Değişim Koşulları" updated="21 Aralık 2026">
    <p>Bu metin eğitim amaçlı örnektir.</p>
    <h2>Cayma Hakkı</h2>
    <p>Teslim tarihinden itibaren <strong>14 gün</strong> içinde, ambalajı açılmamış veya kullanılmamış ürünleri gerekçe göstermeksizin iade edebilirsiniz.</p>
    <h2>İade Adımları</h2>
    <ol class="steps">
      <li v-for="(s, i) in steps" :key="i"><span>{{ i + 1 }}</span>{{ s }}</li>
    </ol>
    <h2>İade Edilemeyen Ürünler</h2>
    <ul>
      <li>Ambalajı açılmış yazılım ve dijital kod ürünleri</li>
      <li>Hijyen gereği kulak içi kulaklıklar (ambalajı açılmışsa)</li>
      <li>Kişiye özel monte edilmiş sistemler (arıza hariç)</li>
    </ul>
    <h2>Arızalı Ürünler</h2>
    <p>Arızalı ürünler garanti kapsamında ücretsiz onarılır veya değiştirilir. DOA (ilk 15 gün arızası) durumunda ürün doğrudan yenisiyle değiştirilir.</p>
  </OrganismsInfoPageShell>
</template>

<style scoped>
.steps { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.steps li { display: flex; gap: 12px; align-items: center; }
.steps span { width: 28px; height: 28px; border-radius: 50%; background: var(--c-primary); color: #fff; display: grid; place-items: center; font-weight: 700; flex-shrink: 0; }
</style>
