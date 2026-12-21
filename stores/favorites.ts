// Favorites store ("Listelerim"): Firestore "favorites/{uid}" belgesinde ürün id listesi. Giriş gerektirir.
import { defineStore } from 'pinia'
import type { FavoriteItem } from '~/types'

export const useFavoritesStore = defineStore('favorites', () => {
  const firebase = useFirebase()
  const items = ref<FavoriteItem[]>([])
  const loading = ref(false)

  const ids = computed(() => new Set(items.value.map((i) => i.productId)))
  const count = computed(() => items.value.length)

  function has(productId: number): boolean {
    return ids.value.has(productId)
  }

  async function remoteDoc() {
    const uid = useAuthStore().uid
    if (!uid) return null
    const fb = await firebase.load()
    if (!fb) return null
    const { doc } = await loadFirestore()
    return doc(fb.db, 'favorites', uid)
  }

  async function load(): Promise<void> {
    loading.value = true
    try {
      const ref = await remoteDoc()
      if (!ref) return
      const { getDoc } = await loadFirestore()
      const snap = await getDoc(ref)
      items.value = snap.exists() ? ((snap.data() as { items: FavoriteItem[] }).items ?? []) : []
    } finally {
      loading.value = false
    }
  }

  /** Listeye ekle/çıkar. Dönüş: ürün artık listede mi */
  async function toggle(productId: number): Promise<boolean> {
    const ref = await remoteDoc()
    if (!ref) throw new Error('Giriş gerekli')
    const previous = items.value
    // İyimser güncelleme: önce arayüzü değiştir, hata olursa geri al
    items.value = has(productId)
      ? items.value.filter((i) => i.productId !== productId)
      : [...items.value, { productId, addedAt: new Date().toISOString() }]
    try {
      const { setDoc } = await loadFirestore()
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
