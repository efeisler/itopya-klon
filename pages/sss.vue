<script setup lang="ts">
// Sayfa: Sıkça Sorulan Sorular / Yardım (SSG). Kategorili akordeon + istemci tarafı arama.
const groups = [
  {
    title: 'Sipariş ve Ödeme',
    items: [
      { q: 'Hangi ödeme yöntemlerini kullanabilirim?', a: 'Tüm kredi ve banka kartlarıyla ödeme yapabilirsiniz. Kredi kartlarına peşin fiyatına 6 taksit imkânı sunulur.' },
      { q: 'Siparişimi nasıl iptal edebilirim?', a: 'Kargoya verilmemiş siparişlerinizi Hesabım > Siparişlerim > Sipariş Detayı sayfasından iptal edebilirsiniz.' },
      { q: 'Fatura bilgilerimi nasıl değiştiririm?', a: 'Ödeme adımında teslimat adresinizi seçerken farklı bir fatura adresi ekleyebilirsiniz.' }
    ]
  },
  {
    title: 'Kargo ve Teslimat',
    items: [
      { q: 'Kargo ücreti ne kadar?', a: '2.000 TL ve üzeri siparişlerde kargo ücretsizdir. Altındaki siparişlerde sabit kargo ücreti uygulanır.' },
      { q: 'Siparişim ne zaman kargoya verilir?', a: 'Stokta bulunan ürünler, saat 15:00’e kadar verilen siparişlerde aynı gün kargoya teslim edilir.' },
      { q: 'Mağazadan teslim alabilir miyim?', a: 'Evet, ödeme adımında "Mağazadan Teslim Al" seçeneğini işaretleyerek ücretsiz teslim alabilirsiniz.' }
    ]
  },
  {
    title: 'Kendin Topla ve OEM Paketler',
    items: [
      { q: 'Kendin Topla nasıl çalışır?', a: 'İşlemciden başlayarak parçaları sırayla seçersiniz. Soket ve bellek tipi uyumsuz parçalar otomatik olarak listeden çıkarılır.' },
      { q: 'OEM paketler montajlı mı gönderiliyor?', a: 'OEM paketler uzman ekibimiz tarafından monte edilip test edildikten sonra gönderilir.' }
    ]
  },
  {
    title: 'İade ve Garanti',
    items: [
      { q: 'İade süresi kaç gün?', a: 'Teslim tarihinden itibaren 14 gün içinde, kullanılmamış ürünleri koşulsuz iade edebilirsiniz.' },
      { q: 'Garanti süresi ne kadar?', a: 'Tüm ürünler en az 2 yıl resmi distribütör garantisi altındadır.' }
    ]
  }
]

const search = ref('')
const open = ref<string | null>(null)
const filtered = computed(() => {
  const s = search.value.trim().toLocaleLowerCase('tr')
  if (!s) return groups
  return groups
    .map((g) => ({ ...g, items: g.items.filter((i) => `${i.q} ${i.a}`.toLocaleLowerCase('tr').includes(s)) }))
    .filter((g) => g.items.length)
})

useSeoMeta({
  title: 'Sıkça Sorulan Sorular',
  description: 'Sipariş, ödeme, kargo, iade ve garanti hakkında sıkça sorulan sorular.',
  ogTitle: 'Yardım / SSS | itopya klon',
  ogDescription: 'Sıkça sorulan sorular ve yanıtları.'
})
// FAQPage yapısal verisi (arama motorları için)
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: groups.flatMap((g) => g.items.map((i) => ({ '@type': 'Question', name: i.q, acceptedAnswer: { '@type': 'Answer', text: i.a } })))
      })
    }
  ]
})
</script>

<template>
  <OrganismsInfoPageShell title="Sıkça Sorulan Sorular">
    <AtomsInput v-model="search" type="search" placeholder="Sorunuzu arayın (ör. kargo, iade)" class="faq-search" />
    <p v-if="!filtered.length" class="faq-empty">Aramanıza uygun soru bulunamadı. <NuxtLink to="/iletisim">Bize ulaşın.</NuxtLink></p>
    <section v-for="g in filtered" :key="g.title">
      <h2>{{ g.title }}</h2>
      <div v-for="item in g.items" :key="item.q" class="faq">
        <button type="button" class="faq__q" :aria-expanded="open === item.q" @click="open = open === item.q ? null : item.q">
          {{ item.q }}
          <AtomsIcon :name="open === item.q ? 'minus' : 'plus'" :size="16" />
        </button>
        <p v-show="open === item.q || search.trim()" class="faq__a">{{ item.a }}</p>
      </div>
    </section>
  </OrganismsInfoPageShell>
</template>

<style scoped>
.faq-search { margin: 8px 0 8px; }
.faq-empty a { color: var(--c-primary); }
.faq { border: 1px solid var(--c-border); border-radius: var(--radius-sm); margin-bottom: 8px; }
.faq__q { display: flex; justify-content: space-between; align-items: center; gap: 12px; width: 100%; padding: 14px 16px; border: 0; background: none; font-weight: 600; font-size: 14px; text-align: left; cursor: pointer; }
.faq__q:hover { color: var(--c-primary); }
.faq__a { margin: 0; padding: 0 16px 14px; }
</style>
