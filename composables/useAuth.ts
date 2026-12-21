// Auth store üzerine arayüz yardımcıları: giriş gerektiren işlemde modal açma, çıkış + yönlendirme.
export function useAuth() {
  const auth = useAuthStore()
  const ui = useUiStore()
  const toast = useToast()

  /** Girişliyse true döner; değilse giriş modalını açar ve false döner */
  function requireLogin(redirect?: string): boolean {
    if (auth.isLoggedIn) return true
    ui.afterLoginRedirect = redirect ?? null
    ui.openModal('login')
    toast.info('Bu işlem için giriş yapmalısınız.')
    return false
  }

  async function logoutAndRedirect(): Promise<void> {
    try {
      await auth.logout()
      toast.success('Çıkış yapıldı.')
      await navigateTo('/')
    } catch (e) {
      toast.error(authErrorMessage(e))
    }
  }

  return {
    isLoggedIn: computed(() => auth.isLoggedIn),
    user: computed(() => auth.profile),
    displayName: computed(() => auth.displayName),
    requireLogin,
    logoutAndRedirect
  }
}
