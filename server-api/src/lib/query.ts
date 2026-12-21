// Ürün listesi için filtre, sıralama, sayfalama ve filtre panelinin seçenek sayıları (facet).
import type { Request } from 'express'
import type { Facet, Product, ProductSummary } from '../../../types/catalog'
import type { Paginated, SortOption } from '../../../types/api'
import { SORT_LABELS } from '../../../types/api'
import { db } from './db'
import { HttpError, toList, toNumber, toPositiveInt, toStr } from './http'

export interface ParsedQuery {
  category?: string
  brands: string[]
  q?: string
  minPrice?: number
  maxPrice?: number
  inStock: boolean
  sort: SortOption
  page: number
  limit: number
  /** spec=Soket:AM5&spec=Soket:AM4  →  { Soket: ['AM5','AM4'] } */
  specs: Record<string, string[]>
}

const SORTS = Object.keys(SORT_LABELS) as SortOption[]

export function parseProductQuery(req: Request): ParsedQuery {
  const sortRaw = toStr(req.query.sort) ?? 'yeni'
  if (!SORTS.includes(sortRaw as SortOption)) throw new HttpError(400, `Geçersiz sıralama: ${sortRaw}`)

  const specs: Record<string, string[]> = {}
  for (const pair of toList(req.query.spec)) {
    const [key, value] = pair.split(':')
    if (!key || !value) throw new HttpError(400, `Geçersiz özellik filtresi: ${pair}`)
    ;(specs[key] ??= []).push(value)
  }

  return {
    category: toStr(req.query.category),
    brands: toList(req.query.brand),
    q: toStr(req.query.q),
    minPrice: toNumber(req.query.minPrice),
    maxPrice: toNumber(req.query.maxPrice),
    inStock: req.query.inStock === 'true',
    sort: sortRaw as SortOption,
    page: toPositiveInt(req.query.page, 1),
    limit: toPositiveInt(req.query.limit, 24, 60),
    specs
  }
}

/** Türkçe karakterlere duyarsız arama için normalleştirme */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
}

export function matchesText(p: Product, q: string): boolean {
  const hay = normalize(`${p.name} ${p.brandSlug} ${p.categorySlug}`)
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => hay.includes(word))
}

/** Özellik filtreleri hariç temel filtreler (facet sayıları bunun üzerinden hesaplanır) */
function baseFilter(list: Product[], q: ParsedQuery): Product[] {
  return list.filter((p) => {
    if (q.category && p.categorySlug !== q.category) return false
    if (q.q && !matchesText(p, q.q)) return false
    if (q.inStock && p.stock === 0) return false
    if (q.minPrice !== undefined && p.price < q.minPrice) return false
    if (q.maxPrice !== undefined && p.price > q.maxPrice) return false
    return true
  })
}

function specFilter(list: Product[], q: ParsedQuery): Product[] {
  return list.filter((p) => {
    if (q.brands.length && !q.brands.includes(p.brandSlug)) return false
    for (const [key, values] of Object.entries(q.specs)) {
      const v = p.specs[key]
      if (v === undefined || !values.includes(v)) return false
    }
    return true
  })
}

const sorters: Record<SortOption, (a: Product, b: Product) => number> = {
  yeni: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'fiyat-artan': (a, b) => a.price - b.price,
  'fiyat-azalan': (a, b) => b.price - a.price,
  'ad-az': (a, b) => a.name.localeCompare(b.name, 'tr'),
  'ad-za': (a, b) => b.name.localeCompare(a.name, 'tr'),
  'cok-satan': (a, b) => b.soldCount - a.soldCount,
  puan: (a, b) => b.rating - a.rating,
  yorum: (a, b) => b.reviewCount - a.reviewCount
}

export function toSummary(p: Product): ProductSummary {
  const { description: _d, specs: _s, variants: _v, ...summary } = p
  return summary
}

export function paginate<T>(items: T[], page: number, limit: number): Paginated<T> {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  return { items: items.slice(start, start + limit), meta: { page, limit, total, totalPages } }
}

export function runProductQuery(q: ParsedQuery): Paginated<ProductSummary> {
  const filtered = specFilter(baseFilter(db.products, q), q).sort(sorters[q.sort])
  return paginate(filtered.map(toSummary), q.page, q.limit)
}

/** Filtre paneli: marka + kategori filtre anahtarları için seçenek ve sayıları */
export function buildFacets(q: ParsedQuery, filterKeys: string[]): { facets: Facet[]; priceRange: [number, number] } {
  const base = baseFilter(db.products, { ...q, minPrice: undefined, maxPrice: undefined })
  const count = (getter: (p: Product) => string | undefined): Facet['options'] => {
    const map = new Map<string, number>()
    for (const p of base) {
      const v = getter(p)
      if (v) map.set(v, (map.get(v) ?? 0) + 1)
    }
    return [...map.entries()].map(([value, c]) => ({ value, count: c })).sort((a, b) => a.value.localeCompare(b.value, 'tr'))
  }
  const facets: Facet[] = [
    { key: 'brand', label: 'Marka', options: count((p) => p.brandSlug) },
    ...filterKeys.map((key) => ({ key, label: key, options: count((p) => p.specs[key]) }))
  ]
  const prices = base.map((p) => p.price)
  const priceRange: [number, number] = prices.length ? [Math.min(...prices), Math.max(...prices)] : [0, 0]
  return { facets, priceRange }
}
