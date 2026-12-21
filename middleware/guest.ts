// Route middleware: yalnızca misafirler (giriş, kayıt, şifre sıfırlama). Girişliyse hesabına yönlendirir.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  const auth = useAuthStore()
  await auth.waitUntilReady()
  if (auth.isLoggedIn) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : '/hesabim'
    return navigateTo(redirect)
  }
})
