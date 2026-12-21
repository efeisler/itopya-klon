/**
 * public/images altına SVG yer tutucu görseller üretir.
 * Gerçek görseller elle indirilip aynı dosya adlarıyla (veya JSON'daki yol güncellenerek) değiştirilebilir.
 * Çalıştırma: npm run data:placeholders
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Brand, Campaign, Category } from '../../types/catalog'
import { bannerSvg, categoryTileSvg, productSvg } from './product-art'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const dataDir = join(root, 'server-api', 'data')
const imgDir = join(root, 'public', 'images')

const read = <T>(file: string): T => JSON.parse(readFileSync(join(dataDir, file), 'utf8')) as T
const categories = read<Category[]>('categories.json')
const brands = read<Brand[]>('brands.json')
const campaigns = read<Campaign[]>('campaigns.json')


function save(sub: string, name: string, svg: string): void {
  mkdirSync(join(imgDir, sub), { recursive: true })
  writeFileSync(join(imgDir, sub, name), svg, 'utf8')
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

const palette = ['#1b1f3b', '#2d3561', '#3b2f63', '#123a52', '#4a2140']

// Ürün görselleri: kategoriye özel çizim, 3 renk varyantı (bkz. product-art.ts)
categories.forEach((c, ci) => {
  for (const v of [1, 2, 3] as const) save('products', `${c.slug}-${v}.svg`, productSvg(c.slug, v))
  save('categories', `${c.slug}.svg`, categoryTileSvg(c.slug, c.name, palette[ci % palette.length] ?? '#1b1f3b'))
})

brands.forEach((b) => {
  save('brands', `${b.slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80"><rect width="200" height="80" fill="#fff"/><text x="100" y="50" font-family="Arial" font-weight="800" font-size="24" fill="#111827" text-anchor="middle">${esc(b.name)}</text></svg>`)
})

// Banner başına ürün çizimi (hangi kampanyada hangi ürün görünsün)
const BANNER_ART: Record<string, string> = {
  'yilin-son-super-firsatlari': 'ekran-karti',
  'pesin-fiyatina-taksit': 'notebook',
  'odullu-kampanyalar': 'gaming-pc',
  'hazir-setup-alani': 'monitor',
  'steelseries-urunleri': 'kulaklik'
}
campaigns.forEach((c, i) =>
  save('banners', `${c.slug}.svg`, bannerSvg(c.title, c.discountText, palette[i % palette.length] ?? '#1b1f3b', BANNER_ART[c.slug] ?? 'gaming-pc'))
)
save('banners', 'oem-paketler.svg', bannerSvg('OEM Paketler', 'Uzmanların hazırladığı sistemler', '#123a52', 'gaming-pc'))
save('banners', 'kendin-topla.svg', bannerSvg('Kendin Topla', 'Hayalindeki sistemi parça parça topla', '#3b2f63', 'anakart'))
save('', 'logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 40"><text x="0" y="30" font-family="Arial" font-weight="800" font-size="30" fill="#fff">itopya</text><circle cx="150" cy="12" r="6" fill="#ff6a00"/></svg>`)

console.log('Yer tutucu görseller üretildi:', imgDir)
