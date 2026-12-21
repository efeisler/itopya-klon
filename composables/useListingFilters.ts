// Listeleme filtrelerini URL sorgusuyla eşler: ?page=2&sort=fiyat-artan&brand=msi,asus&spec=Soket:AM5&inStock=1
// Böylece filtreli sayfa paylaşılabilir, geri tuşu çalışır ve SSR aynı sonucu üretir.
import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { SortOption } from '~/types'
import { SORT_LABELS } from '~/types'
import type { ListingFilters } from './useProducts'

const first = (v: LocationQuery[string]): string | undefined => {
  const x = Array.isArray(v) ? v[0] : v
  return typeof x === 'string' && x !== '' ? x : undefined
}
const all = (v: LocationQuery[string]): string[] =>
  (Array.isArray(v) ? v : [v]).filter((x): x is string => typeof x === 'string' && x !== '').flatMap((x) => x.split(','))
const num = (v: LocationQuery[string]): number | undefined => {
  const s = first(v)
  return s !== undefined && !Number.isNaN(Number(s)) ? Number(s) : undefined
}

export function parseFilters(q: LocationQuery): ListingFilters {
  const sortRaw = first(q.sort)
  const specs: Record<string, string[]> = {}
  for (const pair of all(q.spec)) {
    const [k, v] = pair.split(':')
    if (k && v) (specs[k] ??= []).push(v)
  }
  return {
    page: Math.max(1, num(q.page) ?? 1),
    sort: sortRaw && sortRaw in SORT_LABELS ? (sortRaw as SortOption) : 'yeni',
    brands: all(q.brand),
    specs,
    minPrice: num(q.minPrice),
    maxPrice: num(q.maxPrice),
    inStock: first(q.inStock) === '1'
  }
}

function toQuery(f: ListingFilters, keep: LocationQueryRaw): LocationQueryRaw {
  return {
    ...keep,
    page: f.page > 1 ? String(f.page) : undefined,
    sort: f.sort !== 'yeni' ? f.sort : undefined,
    brand: f.brands.length ? f.brands.join(',') : undefined,
    spec: Object.entries(f.specs).flatMap(([k, vs]) => vs.map((v) => `${k}:${v}`)),
    minPrice: f.minPrice !== undefined ? String(f.minPrice) : undefined,
    maxPrice: f.maxPrice !== undefined ? String(f.maxPrice) : undefined,
    inStock: f.inStock ? '1' : undefined
  }
}

/** keepKeys: filtre dışı korunacak sorgu anahtarları (ör. arama sayfasında "q") */
export function useListingFilters(keepKeys: string[] = []) {
  const route = useRoute()
  const router = useRouter()

  const filters = computed<ListingFilters>({
    get: () => parseFilters(route.query),
    set: (f) => {
      const keep = Object.fromEntries(keepKeys.map((k) => [k, route.query[k]]))
      void router.push({ query: toQuery(f, keep) })
    }
  })

  /** Seçili filtreleri etiket olarak göstermek için düz liste */
  const activeTags = computed(() => {
    const f = filters.value
    const tags: { key: string; value: string }[] = f.brands.map((b) => ({ key: 'brand', value: b }))
    for (const [k, vs] of Object.entries(f.specs)) vs.forEach((v) => tags.push({ key: k, value: v }))
    return tags
  })

  function removeTag(key: string, value: string): void {
    const f = filters.value
    if (key === 'brand') filters.value = { ...f, brands: f.brands.filter((b) => b !== value), page: 1 }
    else {
      const specs = { ...f.specs, [key]: (f.specs[key] ?? []).filter((v) => v !== value) }
      if (!specs[key]?.length) delete specs[key]
      filters.value = { ...f, specs, page: 1 }
    }
  }

  function clearAll(): void {
    filters.value = { page: 1, sort: filters.value.sort, brands: [], specs: {}, inStock: false }
  }

  function setPage(page: number): void {
    filters.value = { ...filters.value, page }
    if (import.meta.client) window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function setSort(sort: SortOption): void {
    filters.value = { ...filters.value, sort, page: 1 }
  }

  return { filters, activeTags, removeTag, clearAll, setPage, setSort }
}
