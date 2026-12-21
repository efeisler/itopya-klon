// Route middleware: giriş zorunlu sayfalar. Firebase oturum durumu belli olana kadar bekler,
// giriş yoksa /giris'e yönlendirir ve dönüş adresini ?redirect= ile taşır.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return // bu sayfalar CSR; sunucuda oturum bilgisi yok
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (!auth.isLoggedIn) {
    return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
  }
})
