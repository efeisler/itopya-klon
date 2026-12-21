<script setup lang="ts">
// Organism: alt bilgi — güven şeridi, bağlantı sütunları, alt çubuk.
const columns = [
  {
    title: 'Kurumsal',
    links: [
      { label: 'Hakkımızda', to: '/hakkimizda' },
      { label: 'Mağazalarımız', to: '/magazalarimiz' },
      { label: 'İletişim', to: '/iletisim' },
      { label: 'Kampanyalar', to: '/kampanyalar' }
    ]
  },
  {
    title: 'Müşteri Hizmetleri',
    links: [
      { label: 'Sıkça Sorulan Sorular', to: '/sss' },
      { label: 'İade ve Değişim Koşulları', to: '/iade-kosullari' },
      { label: 'Gizlilik Politikası', to: '/gizlilik-politikasi' },
      { label: 'Kullanım Koşulları', to: '/kullanim-kosullari' }
    ]
  },
  {
    title: 'Hesabım',
    links: [
      { label: 'Hesabım', to: '/hesabim' },
      { label: 'Siparişlerim', to: '/hesabim/siparisler' },
      { label: 'Listelerim', to: '/hesabim/listelerim' },
      { label: 'Sepetim', to: '/sepet' }
    ]
  },
  {
    title: 'Popüler Kategoriler',
    links: [
      { label: 'Ekran Kartı', to: '/kategori/ekran-karti' },
      { label: 'İşlemci', to: '/kategori/islemci' },
      { label: 'Monitör', to: '/kategori/monitor' },
      { label: 'Gaming Bilgisayar', to: '/kategori/gaming-pc' }
    ]
  }
]
const trust = [
  { icon: 'truck', title: 'Ücretsiz Kargo', text: '2.000 TL üzeri siparişlerde' },
  { icon: 'credit-card', title: 'Peşin Fiyatına 6 Taksit', text: 'Tüm kredi kartlarına' },
  { icon: 'shield', title: 'Güvenli Alışveriş', text: '256 bit SSL ile korunur' },
  { icon: 'package', title: '14 Gün İade', text: 'Koşulsuz iade hakkı' }
] as const
const year = new Date().getFullYear()
</script>

<template>
  <footer class="ftr">
    <div class="ftr__trust">
      <div class="container ftr__trust-inner">
        <div v-for="t in trust" :key="t.title" class="ftr__trust-item">
          <AtomsIcon :name="t.icon" :size="30" />
          <div>
            <strong>{{ t.title }}</strong>
            <span>{{ t.text }}</span>
          </div>
        </div>
      </div>
    </div>
    <div class="container ftr__cols">
      <div class="ftr__brand">
        <AtomsLogo />
        <p>Bilgisayar parçaları, gaming ekipmanları ve hazır sistemlerde Türkiye'nin donanım mağazası (eğitim amaçlı klon).</p>
        <p class="ftr__contact"><AtomsIcon name="phone" :size="16" /> 0850 000 00 00</p>
        <p class="ftr__contact"><AtomsIcon name="mail" :size="16" /> destek@itopya-klon.test</p>
      </div>
      <nav v-for="col in columns" :key="col.title" class="ftr__col" :aria-label="col.title">
        <h3>{{ col.title }}</h3>
        <NuxtLink v-for="l in col.links" :key="l.to" :to="l.to">{{ l.label }}</NuxtLink>
      </nav>
    </div>
    <div class="ftr__bottom">
      <div class="container ftr__bottom-inner">
        <span>© {{ year }} itopya klon — Web Programlama dönem projesi. Ticari amaç taşımaz.</span>
        <span class="ftr__cards">VISA · Mastercard · Troy</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ftr { margin-top: 48px; background: var(--c-dark); color: #cbd5e1; }
.ftr__trust { background: #fff; color: var(--c-text); border-top: 1px solid var(--c-border); }
.ftr__trust-inner { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; padding-top: 22px; padding-bottom: 22px; }
.ftr__trust-item { display: flex; align-items: center; gap: 12px; color: var(--c-primary); }
.ftr__trust-item div { display: flex; flex-direction: column; color: var(--c-text); }
.ftr__trust-item span { font-size: 12px; color: var(--c-muted); }
.ftr__cols { display: grid; grid-template-columns: 1.4fr repeat(4, 1fr); gap: 32px; padding-top: 40px; padding-bottom: 40px; }
.ftr__brand p { font-size: 13px; line-height: 1.6; margin: 14px 0 0; }
.ftr__contact { display: flex; align-items: center; gap: 8px; }
.ftr__col { display: flex; flex-direction: column; gap: 10px; font-size: 13px; }
.ftr__col h3 { margin: 0 0 6px; color: #fff; font-size: 14px; }
.ftr__col a:hover { color: var(--c-primary); }
.ftr__bottom { border-top: 1px solid rgba(255, 255, 255, 0.1); font-size: 12px; }
.ftr__bottom-inner { display: flex; justify-content: space-between; gap: 12px; padding-top: 16px; padding-bottom: 16px; flex-wrap: wrap; }
@media (max-width: 1023px) {
  .ftr__trust-inner { grid-template-columns: repeat(2, 1fr); }
  .ftr__cols { grid-template-columns: repeat(2, 1fr); }
  .ftr__brand { grid-column: 1 / -1; }
}
@media (max-width: 767px) {
  .ftr__trust-inner { grid-template-columns: 1fr; }
  .ftr__cols { grid-template-columns: 1fr 1fr; gap: 24px; }
}
</style>
