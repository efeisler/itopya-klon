// Katalog tipleri: Express API (server-api) ve Nuxt aynı tanımları kullanır.

export type ProductBadge = 'yeni' | 'kargo-bedava' | 'cok-satan' | 'firsat' | 'sinirli-stok'

export interface ProductVariant {
  /** Varyant grubu, ör. "Renk" veya "Kapasite" */
  group: string
  label: string
  /** Bu varyantın ayrı bir ürün olarak karşılığı (varsa) */
  productId: number
  slug: string
  priceDiff: number
}

export interface Product {
  id: number
  slug: string
  name: string
  brandSlug: string
  categorySlug: string
  price: number
  /** Üstü çizili eski fiyat */
  oldPrice: number | null
  /** itopya'daki "Sepette X TL" fiyatı */
  cartPrice: number | null
  stock: number
  rating: number
  reviewCount: number
  soldCount: number
  images: string[]
  specs: Record<string, string>
  badges: ProductBadge[]
  variants: ProductVariant[]
  description: string
  /** "Son 7/14/30 Günün En Düşük Fiyatı" etiketi */
  lowestPriceDays: 7 | 14 | 30 | null
  createdAt: string
}

/** Liste/kart görünümünde dönen hafif ürün özeti */
export type ProductSummary = Omit<Product, 'description' | 'specs' | 'variants'>

export interface Category {
  slug: string
  name: string
  /** Üst menü grubu, ör. "bilgisayar-parcalari" */
  groupSlug: string
  image: string
  /** Filtre panelinde gösterilecek özellik anahtarları (Product.specs içinden) */
  filterKeys: string[]
  /** Kendin Topla sihirbazında kullanılan bir parça mı */
  isBuilderSlot: boolean
}

export interface CategoryGroup {
  slug: string
  name: string
  categories: Category[]
}

export interface Brand {
  slug: string
  name: string
  logo: string
  description: string
  featured: boolean
}

export interface Campaign {
  slug: string
  title: string
  description: string
  image: string
  productIds: number[]
  discountText: string
  startsAt: string
  endsAt: string
}

export type BannerPosition = 'hero' | 'small' | 'spotlight'

export interface Banner {
  id: number
  title: string
  image: string
  link: string
  position: BannerPosition
}

export interface OemPackageComponent {
  categorySlug: string
  productId: number
}

export interface OemPackage {
  /** gaming-pc kategorisindeki karşılık gelen ürün (sepete eklenen) */
  productId: number
  slug: string
  code: string
  name: string
  image: string
  price: number
  oldPrice: number | null
  tier: 'standart' | 'premium'
  components: OemPackageComponent[]
}

export interface HomeSection {
  title: string
  link: string
  productIds: number[]
}

export interface SearchSuggestion {
  type: 'product' | 'category' | 'brand'
  label: string
  link: string
}

/** Filtre panelindeki bir özellik grubu ve seçenek sayıları */
export interface FacetOption {
  value: string
  count: number
}

export interface Facet {
  key: string
  label: string
  options: FacetOption[]
}
