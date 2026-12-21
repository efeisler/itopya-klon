<script setup lang="ts">
// Sayfa: Hakkımızda (SSG — build sırasında statik HTML üretilir).
useSeoMeta({
  title: 'Hakkımızda',
  description: 'itopya klon: bilgisayar donanımı ve oyuncu ekipmanları mağazasının hikâyesi.',
  ogTitle: 'Hakkımızda | itopya klon',
  ogDescription: 'Mağazamızın hikâyesi ve değerlerimiz.'
})
const stats = [
  { value: '15+', label: 'Yıllık deneyim' },
  { value: '20.000+', label: 'Ürün çeşidi' },
  { value: '1M+', label: 'Mutlu müşteri' },
  { value: '4', label: 'Fiziksel mağaza' }
]
</script>

<template>
  <OrganismsInfoPageShell title="Hakkımızda">
    <p>
      itopya klon, bilgisayar parçaları, hazır gaming sistemler ve oyuncu ekipmanları alanında hizmet veren bir donanım
      mağazasının <strong>eğitim amaçlı</strong> ön yüz kopyasıdır. Bu sayfadaki metinler örnek amaçlı yazılmıştır.
    </p>
    <div class="stats">
      <div v-for="s in stats" :key="s.label" class="stat">
        <strong>{{ s.value }}</strong>
        <span>{{ s.label }}</span>
      </div>
    </div>
    <h2>Vizyonumuz</h2>
    <p>Oyuncuların ve içerik üreticilerinin hayalindeki sistemi en uygun fiyata, uzman desteğiyle kurabilmesini sağlamak.</p>
    <h2>Neden Biz?</h2>
    <ul>
      <li>Kendin Topla sihirbazı ile uyumluluk kontrollü sistem toplama</li>
      <li>Uzmanlarca test edilmiş OEM paketler ve montajlı gönderim</li>
      <li>Peşin fiyatına 6 taksit ve 2.000 TL üzeri ücretsiz kargo</li>
      <li>Resmi distribütör garantili ürünler</li>
    </ul>
  </OrganismsInfoPageShell>
</template>

<style scoped>
.stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin: 20px 0; }
.stat { display: flex; flex-direction: column; align-items: center; padding: 18px 10px; border-radius: var(--radius); background: var(--c-dark); color: #fff; }
.stat strong { font-size: 24px; color: var(--c-primary); }
.stat span { font-size: 12px; }
@media (max-width: 767px) {
  .stats { grid-template-columns: repeat(2, 1fr); }
}
</style>
