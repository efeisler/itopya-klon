// JSON dosyalarını açılışta bir kez belleğe yükler (salt okunur katalog).
import { readFileSync } from 'node:fs'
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

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'data')

function load<T>(file: string): T {
  return JSON.parse(readFileSync(join(dataDir, file), 'utf8')) as T
}

export const db = {
  products: load<Product[]>('products.json'),
  categories: load<Category[]>('categories.json'),
  categoryGroups: load<CategoryGroup[]>('category-groups.json'),
  brands: load<Brand[]>('brands.json'),
  campaigns: load<Campaign[]>('campaigns.json'),
  banners: load<Banner[]>('banners.json'),
  oemPackages: load<OemPackage[]>('oem-packages.json'),
  homeSections: load<HomeSection[]>('home-sections.json')
}
