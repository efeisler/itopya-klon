// Nuxt yapılandırması. Render modları sayfa bazında routeRules ile seçilir (bkz. README > Render Stratejisi).
const csr = { ssr: false } as const
const ssg = { prerender: true } as const

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: ['@pinia/nuxt'],

  css: ['~/assets/css/main.css'],

  typescript: {
    strict: true,
    typeCheck: false
  },

  runtimeConfig: {
    public: {
      apiBase: 'http://localhost:3001/api',
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: ''
    }
  },

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      titleTemplate: '%s | itopya klon',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#1b1f3b' }
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },

  routeRules: {
    // SSR: SEO önemli, içerik sık değişiyor
    '/': { ssr: true },
    '/kategori/**': { ssr: true },
    '/urun/**': { ssr: true },
    '/arama': { ssr: true },
    '/marka/**': { ssr: true },
    '/kampanyalar': { ssr: true },
    '/kampanya/**': { ssr: true },
    '/oem-paketler': { ssr: true },

    // SSG: içerik nadiren değişiyor, build sırasında HTML üretilir
    '/hakkimizda': ssg,
    '/sss': ssg,
    '/iletisim': ssg,
    '/gizlilik-politikasi': ssg,
    '/iade-kosullari': ssg,
    '/kullanim-kosullari': ssg,
    '/magazalarimiz': ssg,

    // CSR: kullanıcıya özel / giriş gerektiren, SEO gerekmeyen sayfalar
    '/sepet': csr,
    '/odeme': csr,
    '/siparis-onay': csr,
    '/kendin-topla': csr,
    '/giris': csr,
    '/kayit': csr,
    '/sifre-sifirlama': csr,
    '/hesabim/**': csr
  },

  // `nuxt generate` tüm siteyi linkleri takip ederek statik üretir (build'de yalnızca SSG rotaları).
  // Sorgu parametreli varyantlar (?kategori=, ?sayfa=, ?siralama=) aynı sayfanın filtreleridir;
  // ayrıca üretilmez — filtreleme istemcide yapılır.
  nitro: {
    prerender: {
      ignore: [(route: string) => route.includes('?')]
    }
  }
})
