<script setup lang="ts">
// Sayfa: Mağazalarımız (SSG). itopya'da da bulunan fiziksel mağaza listesi (örnek veriler).
useSeoMeta({
  title: 'Mağazalarımız',
  description: 'Fiziksel mağazalarımızın adres, telefon ve çalışma saatleri.',
  ogTitle: 'Mağazalarımız | itopya klon',
  ogDescription: 'Mağaza adresleri ve çalışma saatleri.'
})
const stores = [
  { city: 'İstanbul', name: 'Kadıköy Mağazası', address: 'Örnek Mah. Teknoloji Sok. No:10, Kadıköy', phone: '0216 000 00 01', hours: '10:00 – 22:00' },
  { city: 'İstanbul', name: 'Beylikdüzü Mağazası', address: 'Örnek AVM Kat:2, Beylikdüzü', phone: '0212 000 00 02', hours: '10:00 – 22:00' },
  { city: 'Ankara', name: 'Çankaya Mağazası', address: 'Örnek Cad. No:45, Çankaya', phone: '0312 000 00 03', hours: '10:00 – 21:00' },
  { city: 'İzmir', name: 'Bornova Mağazası', address: 'Örnek Bulvarı No:7, Bornova', phone: '0232 000 00 04', hours: '10:00 – 21:00' }
]
</script>

<template>
  <OrganismsInfoPageShell title="Mağazalarımız">
    <p>Ürünleri yerinde inceleyebilir, online siparişlerinizi mağazadan ücretsiz teslim alabilirsiniz.</p>
    <div class="stores">
      <article v-for="s in stores" :key="s.name" class="store">
        <AtomsBadge tone="dark">{{ s.city }}</AtomsBadge>
        <h2>{{ s.name }}</h2>
        <p><AtomsIcon name="map-pin" :size="16" /> {{ s.address }}</p>
        <p><AtomsIcon name="phone" :size="16" /> {{ s.phone }}</p>
        <p><AtomsIcon name="info" :size="16" /> Her gün {{ s.hours }}</p>
      </article>
    </div>
  </OrganismsInfoPageShell>
</template>

<style scoped>
.stores { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
.store { padding: 18px; border: 1px solid var(--c-border); border-radius: var(--radius); }
.store h2 { margin: 10px 0 8px !important; }
.store p { display: flex; gap: 8px; align-items: center; margin: 4px 0; font-size: 13px !important; }
@media (max-width: 767px) {
  .stores { grid-template-columns: 1fr; }
}
</style>
