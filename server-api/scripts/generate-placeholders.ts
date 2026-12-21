/**
 * public/images altına SVG yer tutucu görseller üretir.
 * Gerçek görseller elle indirilip aynı dosya adlarıyla (veya JSON'daki yol güncellenerek) değiştirilebilir.
 * Çalıştırma: npm run data:placeholders
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Brand, Campaign, Category } from '../../types/catalog'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const dataDir = join(root, 'server-api', 'data')
const imgDir = join(root, 'public', 'images')

const read = <T>(file: string): T => JSON.parse(readFileSync(join(dataDir, file), 'utf8')) as T
const categories = read<Category[]>('categories.json')
const brands = read<Brand[]>('brands.json')
const campaigns = read<Campaign[]>('campaigns.json')

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

function save(sub: string, name: string, svg: string): void {
  mkdirSync(join(imgDir, sub), { recursive: true })
  writeFileSync(join(imgDir, sub, name), svg, 'utf8')
}

const palette = ['#1b1f3b', '#2d3561', '#3b2f63', '#123a52', '#4a2140']

// Ürün görselleri: kategori başına 3 farklı açı
categories.forEach((c, ci) => {
  for (let i = 1; i <= 3; i++) {
    const bg = ['#f3f4f6', '#eef2ff', '#fff7ed'][i - 1]
    save('products', `${c.slug}-${i}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${bg}"/><rect x="${70 + i * 10}" y="${90 + i * 8}" width="${240 - i * 20}" height="${200 - i * 10}" rx="18" fill="${palette[ci % palette.length]}" opacity="0.9"/><text x="200" y="350" font-family="Arial" font-size="22" fill="#374151" text-anchor="middle">${esc(c.name)}</text></svg>`)
  }
  save('categories', `${c.slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" rx="12" fill="${palette[ci % palette.length]}"/><text x="150" y="110" font-family="Arial" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">${esc(c.name)}</text></svg>`)
})

brands.forEach((b) => {
  save('brands', `${b.slug}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80"><rect width="200" height="80" fill="#fff"/><text x="100" y="50" font-family="Arial" font-weight="800" font-size="24" fill="#111827" text-anchor="middle">${esc(b.name)}</text></svg>`)
})

const banner = (title: string, sub: string, color: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 400"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${color}"/><stop offset="1" stop-color="#ff6a00"/></linearGradient></defs><rect width="1200" height="400" fill="url(#g)"/><text x="80" y="190" font-family="Arial" font-weight="800" font-size="64" fill="#fff">${esc(title)}</text><text x="80" y="260" font-family="Arial" font-size="32" fill="#fff" opacity="0.9">${esc(sub)}</text></svg>`

campaigns.forEach((c, i) => save('banners', `${c.slug}.svg`, banner(c.title, c.discountText, palette[i % palette.length] ?? '#1b1f3b')))
save('banners', 'oem-paketler.svg', banner('OEM Paketler', 'Uzmanların hazırladığı sistemler', '#123a52'))
save('banners', 'kendin-topla.svg', banner('Kendin Topla', 'Hayalindeki sistemi parça parça topla', '#3b2f63'))
save('', 'logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 40"><text x="0" y="30" font-family="Arial" font-weight="800" font-size="30" fill="#fff">itopya</text><circle cx="150" cy="12" r="6" fill="#ff6a00"/></svg>`)

console.log('Yer tutucu görseller üretildi:', imgDir)
