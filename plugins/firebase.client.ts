// Firebase yalnızca tarayıcıda ve ilk ihtiyaç anında yüklenir (dinamik import → ayrı JS paketi).
// Böylece ~800 KB'lık SDK, katalog sayfalarının giriş paketine girmez (performans / Lighthouse).
// Yapılandırma .env → runtimeConfig.public üzerinden gelir.
import type { FirebaseApp } from 'firebase/app'
import type { Auth } from 'firebase/auth'
import type { Firestore } from 'firebase/firestore'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

export default defineNuxtPlugin(() => {
  const c = useRuntimeConfig().public
  const configured = Boolean(c.firebaseApiKey && c.firebaseProjectId)
  let promise: Promise<FirebaseServices | null> | null = null

  if (!configured) {
    console.warn('[firebase] .env içinde Firebase yapılandırması yok: giriş, sipariş ve hesap özellikleri devre dışı.')
  }

  /** İlk çağrıda SDK'yı indirir ve başlatır; sonraki çağrılarda aynı örneği döner */
  function load(): Promise<FirebaseServices | null> {
    if (!configured) return Promise.resolve(null)
    promise ??= (async () => {
      const [{ initializeApp, getApps }, { getAuth }, { getFirestore }] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore')
      ])
      const app =
        getApps()[0] ??
        initializeApp({
          apiKey: c.firebaseApiKey,
          authDomain: c.firebaseAuthDomain,
          projectId: c.firebaseProjectId,
          storageBucket: c.firebaseStorageBucket,
          messagingSenderId: c.firebaseMessagingSenderId,
          appId: c.firebaseAppId
        })
      return { app, auth: getAuth(app), db: getFirestore(app) }
    })()
    return promise
  }

  return { provide: { firebase: { configured, load } } }
})
