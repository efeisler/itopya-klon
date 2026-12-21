// Ürün, arama ve Kendin Topla uyumluluk uçları.
import { Router } from 'express'
import type { Product, SearchSuggestion } from '../../../types/catalog'
import { db } from '../lib/db'
import { HttpError, ok, toList, toPositiveInt, toStr } from '../lib/http'
import { buildFacets, matchesText, normalize, parseProductQuery, runProductQuery, toSummary } from '../lib/query'

export const productsRouter = Router()

function findProduct(slug: string): Product {
  const product = db.products.find((p) => p.slug === slug)
  if (!product) throw new HttpError(404, `Ürün bulunamadı: ${slug}`)
  return product
}

// GET /api/products?category=&brand=&spec=Key:Val&minPrice=&maxPrice=&inStock=&sort=&page=&limit=
productsRouter.get('/products', (req, res) => {
  ok(res, runProductQuery(parseProductQuery(req)))
})

// GET /api/products/by-ids?ids=1001,1002 — sepet, favoriler, kampanya için toplu getirme
productsRouter.get('/products/by-ids', (req, res) => {
  const ids = toList(req.query.ids).map(Number).filter(Number.isInteger)
  const found = ids.map((id) => db.products.find((p) => p.id === id)).filter((p): p is Product => !!p)
  ok(res, found.map(toSummary))
})

// GET /api/products/:slug — ürün detayı
productsRouter.get('/products/:slug', (req, res) => {
  ok(res, findProduct(req.params.slug))
})

// GET /api/products/:slug/similar — aynı kategoriden, fiyatı en yakın ürünler
productsRouter.get('/products/:slug/similar', (req, res) => {
  const product = findProduct(req.params.slug)
  const limit = toPositiveInt(req.query.limit, 8, 20)
  const similar = db.products
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price))
    .slice(0, limit)
  ok(res, similar.map(toSummary))
})

// GET /api/search?q=&sort=&page=&brand= — arama sonuçları + marka facet'i
productsRouter.get('/search', (req, res) => {
  const query = parseProductQuery(req)
  if (!query.q) throw new HttpError(400, 'Arama terimi (q) zorunludur')
  ok(res, { ...runProductQuery(query), ...buildFacets(query, []) })
})

// GET /api/search/suggestions?q= — arama kutusu otomatik tamamlama
productsRouter.get('/search/suggestions', (req, res) => {
  const q = toStr(req.query.q)
  if (!q || q.length < 2) return ok(res, [] as SearchSuggestion[])
  const nq = normalize(q)
  const suggestions: SearchSuggestion[] = [
    ...db.categories
      .filter((c) => normalize(c.name).includes(nq))
      .slice(0, 3)
      .map((c): SearchSuggestion => ({ type: 'category', label: c.name, link: `/kategori/${c.slug}` })),
    ...db.brands
      .filter((b) => normalize(b.name).includes(nq))
      .slice(0, 2)
      .map((b): SearchSuggestion => ({ type: 'brand', label: b.name, link: `/marka/${b.slug}` })),
    ...db.products
      .filter((p) => matchesText(p, q))
      .slice(0, 6)
      .map((p): SearchSuggestion => ({ type: 'product', label: p.name, link: `/urun/${p.slug}` }))
  ]
  ok(res, suggestions)
})

// GET /api/builder/:category?socket=AM5&memoryType=DDR5 — Kendin Topla: uyumlu parçalar
productsRouter.get('/builder/:category', (req, res) => {
  const category = db.categories.find((c) => c.slug === req.params.category && c.isBuilderSlot)
  if (!category) throw new HttpError(404, `Toplama adımı bulunamadı: ${req.params.category}`)
  const socket = toStr(req.query.socket)
  const memoryType = toStr(req.query.memoryType)
  const items = db.products.filter((p) => {
    if (p.categorySlug !== category.slug || p.stock === 0) return false
    if (socket && p.specs['Soket'] && p.specs['Soket'] !== socket) return false
    if (memoryType && ['anakart', 'ram'].includes(category.slug) && p.specs['Bellek Tipi'] !== memoryType) return false
    return true
  })
  ok(res, items.sort((a, b) => a.price - b.price))
})
