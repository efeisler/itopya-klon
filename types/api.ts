// API sözleşmesi: Express her yanıtı bu zarflarla döner.

export interface ApiResponse<T> {
  success: true
  data: T
}

export interface ApiError {
  success: false
  error: {
    status: number
    code: 'NOT_FOUND' | 'BAD_REQUEST' | 'INTERNAL'
    message: string
  }
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface Paginated<T> {
  items: T[]
  meta: PaginationMeta
}

export type SortOption =
  | 'yeni'
  | 'fiyat-artan'
  | 'fiyat-azalan'
  | 'ad-az'
  | 'ad-za'
  | 'cok-satan'
  | 'puan'
  | 'yorum'

export interface ProductQuery {
  category?: string
  brand?: string | string[]
  q?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  sort?: SortOption
  page?: number
  limit?: number
  /** Özellik filtreleri: spec.<anahtar>=<değer> */
  specs?: Record<string, string[]>
}

export const SORT_LABELS: Record<SortOption, string> = {
  yeni: 'En Yeni Ürünler',
  'fiyat-artan': 'En Düşük Fiyat',
  'fiyat-azalan': 'En Yüksek Fiyat',
  'ad-az': 'Ürün Adına Göre A > Z',
  'ad-za': 'Ürün Adına Göre Z > A',
  'cok-satan': 'Çok Satan Ürünler',
  puan: 'Puana Göre Ürünler',
  yorum: 'Yoruma Göre Ürünler'
}
