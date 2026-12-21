// Checkout store: çok adımlı ödeme akışı (Adres → Kargo → Ödeme) ve siparişin Firestore'a yazılması.
import { defineStore } from 'pinia'
import type { Address, Order, PaymentInfo, ShippingMethod, ShippingOption } from '~/types'

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'standart', label: 'Standart Kargo', description: '2-4 iş günü içinde teslimat', price: 0 },
  { id: 'hizli', label: 'Hızlı Kargo', description: 'Ertesi iş günü teslimat', price: 149.9 },
  { id: 'magazadan-teslim', label: 'Mağazadan Teslim Al', description: 'İstanbul mağazasından ücretsiz teslim', price: 0 }
]

export const CHECKOUT_STEPS = ['Adres', 'Kargo', 'Ödeme'] as const

export const useCheckoutStore = defineStore('checkout', () => {
  const firebase = useFirebase()
  const step = ref(0)
  const address = ref<Address | null>(null)
  const shippingMethod = ref<ShippingMethod>('standart')
  const lastOrderId = ref<string | null>(null)
  const placing = ref(false)

  const shipping = computed(() => SHIPPING_OPTIONS.find((o) => o.id === shippingMethod.value) ?? SHIPPING_OPTIONS[0]!)

  /** Sepetin kargo ücreti + seçilen kargo yönteminin ek ücreti */
  const shippingCost = computed(() => useCartStore().shippingCost + shipping.value.price)
  const total = computed(() => useCartStore().subtotal + shippingCost.value)

  function canGoTo(target: number): boolean {
    if (target === 0) return true
    if (target === 1) return address.value !== null
    return address.value !== null && !!shippingMethod.value
  }

  function goTo(target: number): void {
    if (canGoTo(target)) step.value = target
  }

  /** Simüle ödeme: gerçek tahsilat yok, kart bilgisinin yalnızca son 4 hanesi saklanır */
  async function placeOrder(payment: PaymentInfo): Promise<string> {
    const auth = useAuthStore()
    const cart = useCartStore()
    const fb = await firebase.load()
    if (!fb || !auth.uid || !address.value) throw new Error('Sipariş için giriş ve adres gerekli')
    const { addDoc, collection } = await loadFirestore()

    placing.value = true
    try {
      await new Promise((r) => setTimeout(r, 800)) // ödeme sağlayıcısı simülasyonu
      const order: Omit<Order, 'id'> = {
        userId: auth.uid,
        items: cart.items.map((i) => ({ ...i })),
        address: address.value,
        shipping: shipping.value,
        payment,
        subtotal: cart.subtotal,
        shippingCost: shippingCost.value,
        total: total.value,
        status: 'hazirlaniyor',
        createdAt: new Date().toISOString()
      }
      const ref = await addDoc(collection(fb.db, 'orders'), order)
      lastOrderId.value = ref.id
      cart.clear()
      reset()
      return ref.id
    } finally {
      placing.value = false
    }
  }

  function reset(): void {
    step.value = 0
    address.value = null
    shippingMethod.value = 'standart'
  }

  return { step, address, shippingMethod, shipping, shippingCost, total, lastOrderId, placing, canGoTo, goTo, placeOrder, reset }
})
