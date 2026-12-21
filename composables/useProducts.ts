// Katalog veri çekme composable'ları. useAsyncData sayesinde SSR'da sunucuda çekilir, istemciye payload ile taşınır.
import type { Ref } from 'vue'
import type { ApiQuery } from './useApi'
import type { Facet, Paginated, Product, ProductSummary, SearchSuggestion, SortOption } from '~/types'

export interface ListingFilters {
  page: number
  sort: SortOption
  brands: string[]
  specs: Record<string, string[]>
  minPrice?: number
  maxPrice?: number
  inStock: boolean
}

export type SearchResult = Paginated<ProductSummary> & { facets: Facet[]; priceRange: [number, number] }

/** Filtre nesnesini API sorgusuna çevirir: specs → spec=Anahtar:Değer listesi */
export function filtersToQuery(f: ListingFilters): ApiQuery {
  return {
    page: f.page,
    sort: f.sort,
    brand: f.brands,
    spec: Object.entries(f.specs).flatMap(([k, values]) => values.map((v) => `${k}:${v}`)),
    minPrice: f.minPrice,
    maxPrice: f.maxPrice,
    inStock: f.inStock
  }
}

/** Kategori/marka listeleme: filtre değiştikçe otomatik yeniden çeker */
export function useProductList(key: string, base: ApiQuery, filters: Ref<ListingFilters>) {
  const api = useApi()
  return useAsyncData(
    key,
    () => api.get<Paginated<ProductSummary>>('/products', { ...base, ...filtersToQuery(filters.value), limit: 24 }),
    { watch: [filters], deep: true }
  )
}

export function useSearch(q: Ref<string>, filters: Ref<ListingFilters>) {
  const api = useApi()
  return useAsyncData(
    'search',
    () => api.get<SearchResult>('/search', { q: q.value, ...filtersToQuery(filters.value), limit: 24 }),
    { watch: [q, filters], deep: true }
  )
}

export function useProduct(slug: Ref<string>) {
  const api = useApi()
  return useAsyncData(`product-${slug.value}`, () => api.get<Product>(`/products/${slug.value}`), { watch: [slug] })
}

export function useSimilarProducts(slug: Ref<string>) {
  const api = useApi()
  return useAsyncData(`similar-${slug.value}`, () => api.get<ProductSummary[]>(`/products/${slug.value}/similar`), {
    watch: [slug],
    lazy: true,
    server: false
  })
}

/** id listesinden ürünleri getirir (favoriler, sipariş tekrar) — istemci tarafı */
export function useProductsByIds(ids: Ref<number[]>) {
  const api = useApi()
  return useAsyncData(
    'products-by-ids',
    () => (ids.value.length ? api.get<ProductSummary[]>('/products/by-ids', { ids: ids.value.join(',') }) : Promise.resolve([])),
    { watch: [ids], server: false, default: () => [] as ProductSummary[] }
  )
}

/** Arama kutusu önerileri: 300ms debounce */
export function useSearchSuggestions(query: Ref<string>) {
  const api = useApi()
  const debounced = useDebounce(query, 300)
  const suggestions = ref<SearchSuggestion[]>([])
  const loading = ref(false)

  watch(debounced, async (q) => {
    if (q.trim().length < 2) {
      suggestions.value = []
      return
    }
    loading.value = true
    try {
      suggestions.value = await api.get<SearchSuggestion[]>('/search/suggestions', { q })
    } catch {
      suggestions.value = []
    } finally {
      loading.value = false
    }
  })

  return { suggestions, loading }
}
