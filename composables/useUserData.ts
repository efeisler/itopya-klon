// Firestore'daki kullanıcıya özel koleksiyonlar: addresses, orders, reviews.
// Her belge userId alanı taşır; güvenlik kuralları (firestore.rules) yalnızca sahibine erişim verir.
// Firestore SDK'sı dinamik yüklenir (loadFirestore) — katalog sayfalarının paketine girmez.
import type { Address, AddressInput, Order, Review } from '~/types'

/** Firestore örneği + oturumdaki kullanıcı; giriş yoksa hata fırlatır */
async function requireDb(load: ReturnType<typeof useFirebase>['load']) {
  const uid = useAuthStore().uid
  const fb = await load()
  if (!fb || !uid) throw new Error('Giriş yapılmamış veya Firebase yapılandırılmamış')
  return { db: fb.db, uid, fs: await loadFirestore() }
}

// ---------- Adresler ----------
export function useAddresses() {
  const { load: loadFb } = useFirebase()
  const list = ref<Address[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const { db, uid, fs } = await requireDb(loadFb)
      const snap = await fs.getDocs(fs.query(fs.collection(db, 'addresses'), fs.where('userId', '==', uid)))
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
    const { db, uid, fs } = await requireDb(loadFb)
    const batch = fs.writeBatch(db)
    const isFirst = list.value.length === 0 && !id
    const data = { ...input, isDefault: input.isDefault || isFirst, userId: uid }
    if (data.isDefault) {
      list.value
        .filter((a) => a.id !== id && a.isDefault)
        .forEach((a) => batch.update(fs.doc(db, 'addresses', a.id), { isDefault: false }))
    }
    if (id) batch.update(fs.doc(db, 'addresses', id), data)
    else batch.set(fs.doc(fs.collection(db, 'addresses')), data)
    await batch.commit()
    await load()
  }

  async function remove(id: string): Promise<void> {
    const { db, fs } = await requireDb(loadFb)
    await fs.deleteDoc(fs.doc(db, 'addresses', id))
    list.value = list.value.filter((a) => a.id !== id)
  }

  return { list, loading, error, load, save, remove }
}

// ---------- Siparişler ----------
export function useOrders() {
  const { load: loadFb } = useFirebase()
  const list = ref<Order[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  async function load(): Promise<void> {
    loading.value = true
    error.value = null
    try {
      const { db, uid, fs } = await requireDb(loadFb)
      const snap = await fs.getDocs(fs.query(fs.collection(db, 'orders'), fs.where('userId', '==', uid)))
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
    try {
      const { db, uid, fs } = await requireDb(loadFb)
      const snap = await fs.getDoc(fs.doc(db, 'orders', id))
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
    const { db, fs } = await requireDb(loadFb)
    await fs.updateDoc(fs.doc(db, 'orders', id), { status: 'iptal' })
  }

  return { list, loading, error, load, getById, cancel }
}

// ---------- Yorumlar ----------
/** Ürün sayfası: herkes okuyabilir (giriş gerekmez) */
export function useProductReviews() {
  const { load: loadFb } = useFirebase()
  return async function fetchProductReviews(productId: number): Promise<Review[]> {
    const fb = await loadFb()
    if (!fb) return []
    const fs = await loadFirestore()
    const snap = await fs.getDocs(fs.query(fs.collection(fb.db, 'reviews'), fs.where('productId', '==', productId)))
    return snap.docs
      .map((d) => ({ ...(d.data() as Omit<Review, 'id'>), id: d.id }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }
}

export function useMyReviews() {
  const { load: loadFb } = useFirebase()
  const list = ref<Review[]>([])
  const loading = ref(false)

  async function load(): Promise<void> {
    loading.value = true
    try {
      // where + orderBy birleşik indeks ister; indeks kurmamak için sıralama istemcide yapılır
      const { db, uid, fs } = await requireDb(loadFb)
      const snap = await fs.getDocs(fs.query(fs.collection(db, 'reviews'), fs.where('userId', '==', uid)))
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
    const { db, uid, fs } = await requireDb(loadFb)
    const auth = useAuthStore()
    const review: Omit<Review, 'id'> = {
      ...input,
      userId: uid,
      userName: `${auth.profile?.firstName ?? ''} ${(auth.profile?.lastName ?? '').charAt(0)}.`.trim(),
      createdAt: new Date().toISOString()
    }
    await fs.addDoc(fs.collection(db, 'reviews'), review)
  }

  async function remove(id: string): Promise<void> {
    const { db, fs } = await requireDb(loadFb)
    await fs.deleteDoc(fs.doc(db, 'reviews', id))
    list.value = list.value.filter((r) => r.id !== id)
  }

  return { list, loading, load, add, remove }
}
