// Kategori, marka, kampanya, banner, OEM paket ve ana sayfa uçları.
import { Router } from 'express'
import type { Banner, BannerPosition } from '../../../types/catalog'
import { db } from '../lib/db'
import { HttpError, ok, toStr } from '../lib/http'
import { buildFacets, parseProductQuery, toSummary } from '../lib/query'

export const catalogRouter = Router()

// GET /api/categories
catalogRouter.get('/categories', (_req, res) => {
  ok(res, db.categories)
})

// GET /api/category-groups — üst menü (mega menü) yapısı
catalogRouter.get('/category-groups', (_req, res) => {
  ok(res, db.categoryGroups)
})

// GET /api/categories/:slug — kategori bilgisi + filtre paneli seçenekleri
catalogRouter.get('/categories/:slug', (req, res) => {
  const category = db.categories.find((c) => c.slug === req.params.slug)
  if (!category) throw new HttpError(404, `Kategori bulunamadı: ${req.params.slug}`)
  const group = db.categoryGroups.find((g) => g.slug === category.groupSlug)
  const query = { ...parseProductQuery(req), category: category.slug }
  ok(res, { category, groupName: group?.name ?? '', ...buildFacets(query, category.filterKeys) })
})

// GET /api/brands?featured=true
catalogRouter.get('/brands', (req, res) => {
  const featuredOnly = req.query.featured === 'true'
  ok(res, featuredOnly ? db.brands.filter((b) => b.featured) : db.brands)
})

// GET /api/brands/:slug — marka + markanın bulunduğu kategoriler
catalogRouter.get('/brands/:slug', (req, res) => {
  const brand = db.brands.find((b) => b.slug === req.params.slug)
  if (!brand) throw new HttpError(404, `Marka bulunamadı: ${req.params.slug}`)
  const categorySlugs = new Set(db.products.filter((p) => p.brandSlug === brand.slug).map((p) => p.categorySlug))
  ok(res, { brand, categories: db.categories.filter((c) => categorySlugs.has(c.slug)) })
})

// GET /api/campaigns
catalogRouter.get('/campaigns', (_req, res) => {
  ok(res, db.campaigns)
})

// GET /api/campaigns/:slug — kampanya + ürünleri
catalogRouter.get('/campaigns/:slug', (req, res) => {
  const campaign = db.campaigns.find((c) => c.slug === req.params.slug)
  if (!campaign) throw new HttpError(404, `Kampanya bulunamadı: ${req.params.slug}`)
  const products = db.products.filter((p) => campaign.productIds.includes(p.id)).map(toSummary)
  ok(res, { campaign, products })
})

// GET /api/banners?position=hero|small|spotlight
catalogRouter.get('/banners', (req, res) => {
  const position = toStr(req.query.position) as BannerPosition | undefined
  const list: Banner[] = position ? db.banners.filter((b) => b.position === position) : db.banners
  ok(res, list)
})

// GET /api/oem-packages?tier=standart|premium
catalogRouter.get('/oem-packages', (req, res) => {
  const tier = toStr(req.query.tier)
  ok(res, tier ? db.oemPackages.filter((p) => p.tier === tier) : db.oemPackages)
})

// GET /api/oem-packages/:slug — paket + bileşen ürünleri
catalogRouter.get('/oem-packages/:slug', (req, res) => {
  const pkg = db.oemPackages.find((p) => p.slug === req.params.slug)
  if (!pkg) throw new HttpError(404, `OEM paket bulunamadı: ${req.params.slug}`)
  const components = pkg.components.map((c) => ({
    categorySlug: c.categorySlug,
    categoryName: db.categories.find((cat) => cat.slug === c.categorySlug)?.name ?? c.categorySlug,
    product: db.products.find((p) => p.id === c.productId) ?? null
  }))
  ok(res, { package: pkg, components })
})

// GET /api/home — ana sayfa bölümleri (ürün karuselleri) tek istekte
catalogRouter.get('/home', (_req, res) => {
  const sections = db.homeSections.map((s) => ({
    title: s.title,
    link: s.link,
    products: s.productIds
      .map((id) => db.products.find((p) => p.id === id))
      .filter((p) => p !== undefined)
      .map(toSummary)
  }))
  const flashDeal = [...db.products].filter((p) => p.oldPrice).sort((a, b) => b.soldCount - a.soldCount)[0]
  ok(res, { sections, flashDeal: flashDeal ? toSummary(flashDeal) : null })
})
