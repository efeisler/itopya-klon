// Oturum başlatma: Firebase auth dinleyicisi + sepetin localStorage'dan yüklenmesi.
// Sepet "app:mounted" sonrası yüklenir; böylece SSR HTML'i (sepet=0) ile ilk istemci render'ı aynı kalır,
// hidrasyon uyuşmazlığı oluşmaz. (Eklentiler alfabetik sırayla çalışır: firebase → session.)
export default defineNuxtPlugin({
  name: 'session',
  setup(nuxtApp) {
    const auth = useAuthStore()
    const cart = useCartStore()
    const favorites = useFavoritesStore()
    const builder = useBuilderStore()

    void auth.init() // Firebase SDK'sını arka planda yükler; middleware'ler waitUntilReady ile bekler

    nuxtApp.hook('app:mounted', () => {
      cart.hydrateFromStorage()
      builder.hydrate()
    })

    // Giriş/çıkışta kullanıcıya özel verileri senkronize et
    watch(
      () => auth.uid,
      async (uid, oldUid) => {
        if (uid) {
          await Promise.all([cart.syncWithRemote(), favorites.load()])
        } else if (oldUid) {
          cart.resetLocal()
          favorites.reset()
        }
      }
    )
  }
})
