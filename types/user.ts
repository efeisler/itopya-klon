// Kullanıcıya özel tipler: Firestore koleksiyonlarında saklanır.

export interface UserProfile {
  uid: string
  email: string
  firstName: string
  lastName: string
  phone: string
  createdAt: string
}

export interface Address {
  id: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  line: string
  postalCode: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id'>

export interface CartItem {
  productId: number
  slug: string
  name: string
  image: string
  price: number
  quantity: number
  stock: number
}

export type OrderStatus = 'hazirlaniyor' | 'kargoda' | 'teslim-edildi' | 'iptal' | 'iade'

export type ShippingMethod = 'standart' | 'hizli' | 'magazadan-teslim'

export interface ShippingOption {
  id: ShippingMethod
  label: string
  description: string
  price: number
}

export interface PaymentInfo {
  method: 'kart' | 'havale'
  /** Yalnızca son 4 hane saklanır; kart bilgisi asla tutulmaz */
  cardLast4: string | null
  installments: number
}

export interface Order {
  id: string
  userId: string
  items: CartItem[]
  address: Address
  shipping: ShippingOption
  payment: PaymentInfo
  subtotal: number
  shippingCost: number
  total: number
  status: OrderStatus
  createdAt: string
}

export interface Review {
  id: string
  userId: string
  userName: string
  productId: number
  productName: string
  rating: number
  comment: string
  createdAt: string
}

export interface FavoriteItem {
  productId: number
  addedAt: string
}
