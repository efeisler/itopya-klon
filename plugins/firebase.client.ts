// Firebase yalnızca tarayıcıda başlatılır (.client.ts). Yapılandırma .env → runtimeConfig.public üzerinden gelir.
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

export interface FirebaseServices {
  app: FirebaseApp
  auth: Auth
  db: Firestore
}

export default defineNuxtPlugin(() => {
  const c = useRuntimeConfig().public
  let services: FirebaseServices | null = null

  if (c.firebaseApiKey && c.firebaseProjectId) {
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
    services = { app, auth: getAuth(app), db: getFirestore(app) }
  } else {
    console.warn('[firebase] .env içinde Firebase yapılandırması yok: giriş, sipariş ve hesap özellikleri devre dışı.')
  }

  return { provide: { firebase: services } }
})
