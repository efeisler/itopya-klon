// API sözleşmesi: Express her yanıtı bu zarflarla döner.
import type { Facet, ProductSummary } from './catalog'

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

// ---- İstemci tarafı sorgu ve listeleme tipleri ----

/** useApi'ye verilen sorgu parametreleri (undefined/null olanlar gönderilmez) */
export type QueryValue = string | number | boolean | string[] | undefined | null
export type ApiQuery = Record<string, QueryValue>

/** Listeleme sayfalarındaki filtre durumu; URL sorgusuyla eşlenir (bkz. useListingFilters) */
export interface ListingFilters {
  page: number
  sort: SortOption
  brands: string[]
  specs: Record<string, string[]>
  minPrice?: number
  maxPrice?: number
  inStock: boolean
}

/** /search ve kategori listelemesinin yanıtı: sayfalı ürünler + filtre seçenekleri + fiyat aralığı */
export type SearchResult = Paginated<ProductSummary> & { facets: Facet[]; priceRange: [number, number] }
