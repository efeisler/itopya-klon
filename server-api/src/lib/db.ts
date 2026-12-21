// JSON dosyalarını açılışta bir kez belleğe yükler (salt okunur katalog).
// Görsel yolları burada çözülür: public/images altına elle konan gerçek fotoğraf varsa SVG çizim yerine o kullanılır.
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type {
  Banner,
  Brand,
  Campaign,
  Category,
  CategoryGroup,
  HomeSection,
  OemPackage,
  Product
} from '../../../types/catalog'

const here = dirname(fileURLToPath(import.meta.url))
const dataDir = join(here, '..', '..', 'data')
const publicDir = join(here, '..', '..', '..', 'public')
const PHOTO_EXTS = ['.webp', '.jpg', '.jpeg', '.png', '.avif']

function load<T>(file: string): T {
  return JSON.parse(readFileSync(join(dataDir, file), 'utf8')) as T
}

/** "/images/x/ad" için var olan ilk fotoğraf uzantısını bulur */
function findPhoto(basePath: string): string | null {
  const ext = PHOTO_EXTS.find((e) => existsSync(join(publicDir, basePath + e)))
  return ext ? basePath + ext : null
}

/** "/images/products/ekran-karti-1.svg" → aynı adlı .jpg/.png/.webp varsa onun yolu */
function resolveImage(svgPath: string): string {
  if (!svgPath.endsWith('.svg')) return svgPath
  return findPhoto(svgPath.slice(0, -4)) ?? svgPath
}

/**
 * Ürün görselleri iki seviyede değiştirilebilir:
 *  1. Ürüne özel: /images/products/<ürün-slug>.jpg, <ürün-slug>-2.jpg, <ürün-slug>-3.jpg
 *  2. Kategoriye özel: /images/products/<kategori-slug>-1.jpg (o kategorideki tüm ürünler)
 */
function resolveProductImages(p: Product): string[] {
  const own = ['', '-2', '-3', '-4']
    .map((suffix) => findPhoto(`/images/products/${p.slug}${suffix}`))
    .filter((x): x is string => x !== null)
  return own.length ? own : p.images.map(resolveImage)
}

const products = load<Product[]>('products.json').map((p) => ({ ...p, images: resolveProductImages(p) }))

export const db = {
  products,
  categories: load<Category[]>('categories.json').map((c) => ({ ...c, image: resolveImage(c.image) })),
  categoryGroups: load<CategoryGroup[]>('category-groups.json'),
  brands: load<Brand[]>('brands.json').map((b) => ({ ...b, logo: resolveImage(b.logo) })),
  campaigns: load<Campaign[]>('campaigns.json').map((c) => ({ ...c, image: resolveImage(c.image) })),
  banners: load<Banner[]>('banners.json').map((b) => ({ ...b, image: resolveImage(b.image) })),
  // OEM paketi kendi ürününün (ilk) görselini kullanır, böylece ürüne konan fotoğraf pakete de yansır
  oemPackages: load<OemPackage[]>('oem-packages.json').map((o) => ({
    ...o,
    image: products.find((p) => p.id === o.productId)?.images[0] ?? resolveImage(o.image)
  })),
  homeSections: load<HomeSection[]>('home-sections.json')
}
