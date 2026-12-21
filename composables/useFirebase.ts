// Firebase erişimi için tek giriş noktası. Store ve composable'lar SDK'yı doğrudan import etmez;
// bu yardımcılarla ihtiyaç anında yükler. Sunucuda (SSR) her zaman null döner.
import type { FirebaseServices } from '~/plugins/firebase.client'

export function useFirebase() {
  const plugin = import.meta.client ? useNuxtApp().$firebase : undefined
  return {
    configured: plugin?.configured ?? false,
    load: (): Promise<FirebaseServices | null> => plugin?.load() ?? Promise.resolve(null)
  }
}

/** Firestore fonksiyonları (doc, getDoc, setDoc...) — ayrı pakette, ilk kullanımda indirilir */
export const loadFirestore = () => import('firebase/firestore')

/** Firebase Auth fonksiyonları (signInWithEmailAndPassword...) */
export const loadFirebaseAuth = () => import('firebase/auth')
