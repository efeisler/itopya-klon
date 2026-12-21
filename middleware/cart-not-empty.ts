// Route middleware: ödeme adımına boş sepetle girilemez → sepete yönlendir.
export default defineNuxtRouteMiddleware(() => {
  if (import.meta.server) return
  const cart = useCartStore()
  // İlk yüklemede middleware app:mounted'dan önce çalışır; sepet henüz okunmadıysa şimdi oku
  if (!cart.hydrated) cart.hydrateFromStorage()
  if (cart.isEmpty) {
    useUiStore().showToast('Ödeme adımına geçmek için sepetinize ürün ekleyin.', 'info')
    return navigateTo('/sepet')
  }
})
