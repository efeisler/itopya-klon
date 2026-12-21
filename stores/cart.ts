// Cart store: misafir kullanıcıda localStorage, giriş yapmış kullanıcıda Firestore "carts/{uid}" belgesi.
import { defineStore } from 'pinia'
import type { CartItem, ProductSummary } from '~/types'

const STORAGE_KEY = 'itopya-cart'
export const FREE_SHIPPING_LIMIT = 2000
export const SHIPPING_FEE = 89.9

export const useCartStore = defineStore('cart', () => {
  const firebase = useFirebase()
  const items = ref<CartItem[]>([])
  const hydrated = ref(false)

  const count = computed(() => items.value.reduce((sum, i) => sum + i.quantity, 0))
  const subtotal = computed(() => items.value.reduce((sum, i) => sum + i.price * i.quantity, 0))
  const shippingCost = computed(() => (subtotal.value === 0 || subtotal.value >= FREE_SHIPPING_LIMIT ? 0 : SHIPPING_FEE))
  const remainingForFreeShipping = computed(() => Math.max(0, FREE_SHIPPING_LIMIT - subtotal.value))
  const total = computed(() => subtotal.value + shippingCost.value)
  const isEmpty = computed(() => items.value.length === 0)

  /** Girişliyse Firestore'daki carts/{uid} belge referansı, değilse null */
  async function remoteDoc() {
    const uid = useAuthStore().uid
    if (!uid) return null
    const fb = await firebase.load()
    if (!fb) return null
    const { doc } = await loadFirestore()
    return doc(fb.db, 'carts', uid)
  }

  /** Her değişiklikte hem localStorage'a hem (girişliyse) Firestore'a yaz */
  async function persist(): Promise<void> {
    if (!import.meta.client) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items.value))
    try {
      const ref = await remoteDoc()
      if (ref) {
        const { setDoc } = await loadFirestore()
        await setDoc(ref, { items: items.value, updatedAt: new Date().toISOString() })
      }
    } catch (e) {
      console.error('[cart] Firestore yazılamadı', e)
    }
  }

  /** Uygulama açılışında localStorage'dan yükle (hidrasyondan sonra çağrılır) */
  function hydrateFromStorage(): void {
    if (hydrated.value) return
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      items.value = raw ? (JSON.parse(raw) as CartItem[]) : []
    } catch {
      items.value = []
    }
    hydrated.value = true
  }

  /** Giriş yapılınca Firestore'daki sepetle yereldeki sepeti birleştir */
  async function syncWithRemote(): Promise<void> {
    const ref = await remoteDoc()
    if (!ref) return
    // Giriş, sayfa mount olmadan tamamlanırsa önce yerel sepeti yükle ki birleştirmede kaybolmasın
    if (!hydrated.value) hydrateFromStorage()
    const { getDoc } = await loadFirestore()
    const snap = await getDoc(ref)
    const remote = snap.exists() ? ((snap.data() as { items: CartItem[] }).items ?? []) : []
    const merged = [...remote]
    for (const local of items.value) {
      const existing = merged.find((i) => i.productId === local.productId)
      if (existing) existing.quantity = Math.min(existing.stock, Math.max(existing.quantity, local.quantity))
      else merged.push(local)
    }
    items.value = merged
    await persist()
  }

  function add(product: ProductSummary, quantity = 1): boolean {
    if (product.stock === 0) return false
    const existing = items.value.find((i) => i.productId === product.id)
    if (existing) {
      if (existing.quantity >= product.stock) return false
      existing.quantity = Math.min(product.stock, existing.quantity + quantity)
    } else {
      items.value.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? '',
        price: product.cartPrice ?? product.price,
        quantity: Math.min(quantity, product.stock),
        stock: product.stock
      })
    }
    void persist()
    return true
  }

  function setQuantity(productId: number, quantity: number): void {
    const item = items.value.find((i) => i.productId === productId)
    if (!item) return
    item.quantity = Math.max(1, Math.min(item.stock, quantity))
    void persist()
  }

  function remove(productId: number): void {
    items.value = items.value.filter((i) => i.productId !== productId)
    void persist()
  }

  function clear(): void {
    items.value = []
    void persist()
  }

  /** Çıkış yapınca: yerel sepeti boşalt (Firestore'daki kalır) */
  function resetLocal(): void {
    items.value = []
    if (import.meta.client) localStorage.removeItem(STORAGE_KEY)
  }

  return {
    items,
    hydrated,
    count,
    subtotal,
    shippingCost,
    remainingForFreeShipping,
    total,
    isEmpty,
    hydrateFromStorage,
    syncWithRemote,
    add,
    setQuantity,
    remove,
    clear,
    resetLocal
  }
})
