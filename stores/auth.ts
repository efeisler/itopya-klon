// Auth store: Firebase Authentication oturumu + Firestore "users" koleksiyonundaki profil.
// Firebase SDK dinamik yüklenir (bkz. composables/useFirebase.ts).
import { defineStore } from 'pinia'
import type { User } from 'firebase/auth'
import type { UserProfile } from '~/types'

/** Firebase hata kodlarını Türkçe mesaja çevirir */
export function authErrorMessage(err: unknown): string {
  const code = (err as { code?: string }).code ?? ''
  const map: Record<string, string> = {
    'auth/invalid-credential': 'E-posta adresi veya şifre hatalı.',
    'auth/wrong-password': 'E-posta adresi veya şifre hatalı.',
    'auth/user-not-found': 'Bu e-posta ile kayıtlı kullanıcı bulunamadı.',
    'auth/email-already-in-use': 'Bu e-posta adresi zaten kullanılıyor.',
    'auth/weak-password': 'Şifre çok zayıf.',
    'auth/too-many-requests': 'Çok fazla deneme yapıldı, lütfen biraz sonra tekrar deneyin.',
    'auth/network-request-failed': 'Ağ hatası. İnternet bağlantınızı kontrol edin.',
    'firebase/not-configured': 'Firebase yapılandırılmamış (.env dosyasını kontrol edin).'
  }
  return map[code] ?? 'Beklenmeyen bir hata oluştu.'
}

export const useAuthStore = defineStore('auth', () => {
  const firebase = useFirebase()
  const profile = ref<UserProfile | null>(null)
  /** onAuthStateChanged ilk kez tetiklendi mi (middleware bunu bekler) */
  const ready = ref(false)
  let readyResolvers: (() => void)[] = []

  const isLoggedIn = computed(() => profile.value !== null)
  const uid = computed(() => profile.value?.uid ?? null)
  const displayName = computed(() => (profile.value ? `${profile.value.firstName} ${profile.value.lastName}`.trim() : ''))

  async function services() {
    const fb = await firebase.load()
    if (!fb) throw Object.assign(new Error('not configured'), { code: 'firebase/not-configured' })
    return fb
  }

  async function loadProfile(user: User): Promise<void> {
    const { db } = await services()
    const { doc, getDoc, setDoc } = await loadFirestore()
    const snap = await getDoc(doc(db, 'users', user.uid))
    if (snap.exists()) {
      profile.value = snap.data() as UserProfile
    } else {
      // Profil belgesi yoksa (ör. konsoldan eklenen kullanıcı) oluştur
      const [firstName = '', ...rest] = (user.displayName ?? '').split(' ')
      const p: UserProfile = {
        uid: user.uid,
        email: user.email ?? '',
        firstName,
        lastName: rest.join(' '),
        phone: '',
        createdAt: new Date().toISOString()
      }
      await setDoc(doc(db, 'users', user.uid), p)
      profile.value = p
    }
  }

  /** plugins/session.client.ts tarafından bir kez çağrılır */
  async function init(): Promise<void> {
    const fb = await firebase.load()
    if (!fb) {
      markReady()
      return
    }
    const { onAuthStateChanged } = await loadFirebaseAuth()
    onAuthStateChanged(fb.auth, async (user) => {
      try {
        if (user) await loadProfile(user)
        else profile.value = null
      } catch (e) {
        console.error('[auth] profil yüklenemedi', e)
        profile.value = null
      } finally {
        markReady()
      }
    })
  }

  function markReady(): void {
    ready.value = true
    readyResolvers.forEach((r) => r())
    readyResolvers = []
  }

  function waitUntilReady(): Promise<void> {
    if (ready.value) return Promise.resolve()
    return new Promise((resolve) => readyResolvers.push(resolve))
  }

  async function login(email: string, password: string): Promise<void> {
    const { auth } = await services()
    const { signInWithEmailAndPassword } = await loadFirebaseAuth()
    const cred = await signInWithEmailAndPassword(auth, email, password)
    await loadProfile(cred.user)
  }

  async function register(input: { email: string; password: string; firstName: string; lastName: string; phone: string }): Promise<void> {
    const { auth, db } = await services()
    const [{ createUserWithEmailAndPassword, updateProfile }, { doc, setDoc }] = await Promise.all([loadFirebaseAuth(), loadFirestore()])
    const cred = await createUserWithEmailAndPassword(auth, input.email, input.password)
    await updateProfile(cred.user, { displayName: `${input.firstName} ${input.lastName}` })
    const p: UserProfile = {
      uid: cred.user.uid,
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone,
      createdAt: new Date().toISOString()
    }
    await setDoc(doc(db, 'users', p.uid), p)
    profile.value = p
  }

  async function updateUserProfile(data: Pick<UserProfile, 'firstName' | 'lastName' | 'phone'>): Promise<void> {
    if (!profile.value) return
    const { db, auth } = await services()
    const [{ updateProfile }, { doc, setDoc }] = await Promise.all([loadFirebaseAuth(), loadFirestore()])
    const next = { ...profile.value, ...data }
    await setDoc(doc(db, 'users', next.uid), next)
    if (auth.currentUser) await updateProfile(auth.currentUser, { displayName: `${data.firstName} ${data.lastName}` })
    profile.value = next
  }

  async function resetPassword(email: string): Promise<void> {
    const { auth } = await services()
    const { sendPasswordResetEmail } = await loadFirebaseAuth()
    await sendPasswordResetEmail(auth, email)
  }

  async function logout(): Promise<void> {
    const { auth } = await services()
    const { signOut } = await loadFirebaseAuth()
    await signOut(auth)
    profile.value = null
  }

  return {
    profile,
    ready,
    isLoggedIn,
    uid,
    displayName,
    init,
    waitUntilReady,
    login,
    register,
    updateUserProfile,
    resetPassword,
    logout
  }
})
