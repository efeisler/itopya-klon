// Favorites store ("Listelerim"): Firestore "favorites/{uid}" belgesinde ürün id listesi. Giriş gerektirir.
import { defineStore } from 'pinia'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import type { FavoriteItem } from '~/types'

export const useFavoritesStore = defineStore('favorites', () => {
  const items = ref<FavoriteItem[]>([])
  const loading = ref(false)

  const ids = computed(() => new Set(items.value.map((i) => i.productId)))
  const count = computed(() => items.value.length)

  function has(productId: number): boolean {
    return ids.value.has(productId)
  }

  function remoteDoc() {
    const fb = useNuxtApp().$firebase
    const uid = useAuthStore().uid
    return fb && uid ? doc(fb.db, 'favorites', uid) : null
  }

  async function load(): Promise<void> {
    const ref = remoteDoc()
    if (!ref) return
    loading.value = true
    try {
      const snap = await getDoc(ref)
      items.value = snap.exists() ? ((snap.data() as { items: FavoriteItem[] }).items ?? []) : []
    } finally {
      loading.value = false
    }
  }

  /** Listeye ekle/çıkar. Dönüş: ürün artık listede mi */
  async function toggle(productId: number): Promise<boolean> {
    const ref = remoteDoc()
    if (!ref) throw new Error('Giriş gerekli')
    const previous = items.value
    // İyimser güncelleme: önce arayüzü değiştir, hata olursa geri al
    items.value = has(productId)
      ? items.value.filter((i) => i.productId !== productId)
      : [...items.value, { productId, addedAt: new Date().toISOString() }]
    try {
      await setDoc(ref, { items: items.value })
    } catch (e) {
      items.value = previous
      throw e
    }
    return has(productId)
  }

  function reset(): void {
    items.value = []
  }

  return { items, loading, ids, count, has, load, toggle, reset }
})
