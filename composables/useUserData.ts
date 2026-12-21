// Firestore'daki kullanıcıya özel koleksiyonlar: addresses, orders, reviews.
// Her belge userId alanı taşır; güvenlik kuralları (firestore.rules) yalnızca sahibine erişim verir.
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
  writeBatch
} from 'firebase/firestore'
import type { Address, AddressInput, Order, Review } from '~/types'

function useDb() {
  const fb = useNuxtApp().$firebase
  const auth = useAuthStore()
  if (!fb || !auth.uid) throw new Error('Giriş yapılmamış veya Firebase yapılandırılmamış')
  return { db: fb.db, uid: auth.uid }
}

// ---------- Adresler ----------
export function useAddresses() {
  const list = ref<Address[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const { db, uid } = useDb()
      const snap = await getDocs(query(collection(db, 'addresses'), where('userId', '==', uid)))
      list.value = snap.docs
        .map((d) => {
          const { userId: _u, ...rest } = d.data() as AddressInput & { userId: string }
          return { ...rest, id: d.id }
        })
        .sort((a, b) => Number(b.isDefault) - Number(a.isDefault))
    } catch (e) {
      console.error(e)
      error.value = 'Adresler yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  /** Varsayılan yapılırsa diğer adreslerin varsayılan işareti kaldırılır (toplu yazım) */
  async function save(input: AddressInput, id?: string): Promise<void> {
    const { db, uid } = useDb()
    const batch = writeBatch(db)
    const isFirst = list.value.length === 0 && !id
    const data = { ...input, isDefault: input.isDefault || isFirst, userId: uid }
    if (data.isDefault) {
      list.value.filter((a) => a.id !== id && a.isDefault).forEach((a) => batch.update(doc(db, 'addresses', a.id), { isDefault: false }))
    }
    if (id) batch.update(doc(db, 'addresses', id), data)
    else batch.set(doc(collection(db, 'addresses')), data)
    await batch.commit()
    await load()
  }

  async function remove(id: string): Promise<void> {
    const { db } = useDb()
    await deleteDoc(doc(db, 'addresses', id))
    list.value = list.value.filter((a) => a.id !== id)
  }

  return { list, loading, error, load, save, remove }
}

// ---------- Siparişler ----------
export function useOrders() {
  const list = ref<Order[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const { db, uid } = useDb()
      const snap = await getDocs(query(collection(db, 'orders'), where('userId', '==', uid)))
      list.value = snap.docs
        .map((d) => ({ ...(d.data() as Omit<Order, 'id'>), id: d.id }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    } catch (e) {
      console.error(e)
      error.value = 'Siparişler yüklenemedi.'
    } finally {
      loading.value = false
    }
  }

  async function getById(id: string): Promise<Order | null> {
    const { db, uid } = useDb()
    try {
      const snap = await getDoc(doc(db, 'orders', id))
      if (!snap.exists()) return null
      const order = { ...(snap.data() as Omit<Order, 'id'>), id: snap.id }
      return order.userId === uid ? order : null
    } catch (e) {
      // Başkasına ait sipariş: güvenlik kuralı "permission-denied" döner → bulunamadı say
      console.warn('[orders] okunamadı', e)
      return null
    }
  }

  async function cancel(id: string): Promise<void> {
    const { db } = useDb()
    await updateDoc(doc(db, 'orders', id), { status: 'iptal' })
  }

  return { list, loading, error, load, getById, cancel }
}

// ---------- Yorumlar ----------
/** Ürün sayfası: herkes okuyabilir (giriş gerekmez) */
export async function fetchProductReviews(productId: number): Promise<Review[]> {
  const fb = useNuxtApp().$firebase
  if (!fb) return []
  const snap = await getDocs(query(collection(fb.db, 'reviews'), where('productId', '==', productId)))
  return snap.docs
    .map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function useMyReviews() {
  const list = ref<Review[]>([])
  const loading = ref(false)

  async function load(): Promise<void> {
    loading.value = true
    try {
      // where + orderBy birleşik indeks ister; indeks kurmamak için sıralama istemcide yapılır
      const { db, uid } = useDb()
      const snap = await getDocs(query(collection(db, 'reviews'), where('userId', '==', uid)))
      list.value = snap.docs
        .map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id }))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    } catch (e) {
      console.error(e)
      list.value = []
    } finally {
      loading.value = false
    }
  }

  async function add(input: { productId: number; productName: string; rating: number; comment: string }): Promise<void> {
    const { db, uid } = useDb()
    const auth = useAuthStore()
    const review: Omit<Review, 'id'> = {
      ...input,
      userId: uid,
      userName: `${auth.profile?.firstName ?? ''} ${(auth.profile?.lastName ?? '').charAt(0)}.`.trim(),
      createdAt: new Date().toISOString()
    }
    await addDoc(collection(db, 'reviews'), review)
  }

  async function remove(id: string): Promise<void> {
    const { db } = useDb()
    await deleteDoc(doc(db, 'reviews', id))
    list.value = list.value.filter((r) => r.id !== id)
  }

  return { list, loading, load, add, remove }
}
