/**
 * Örnek katalog verisini üretir: server-api/data/*.json
 * Çalıştırma: npm run data:generate
 *
 * Ürün adları gerçek donanım modellerine benzetilmiştir; fiyat, stok, puan gibi
 * değerler sabit tohumlu (deterministik) rastgele sayılarla üretilir — her çalıştırmada aynı sonuç.
 */
import { writeFileSync, mkdirSync } from 'node:fs'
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
  Product,
  ProductBadge
} from '../../types/catalog'

const outDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data')
mkdirSync(outDir, { recursive: true })

// --- deterministik rastgele (mulberry32) ---
let seed = 20261221
function rand(): number {
  seed |= 0
  seed = (seed + 0x6d2b79f5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)] as T
const between = (min: number, max: number): number => Math.floor(min + rand() * (max - min + 1))

function slugify(text: string): string {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', İ: 'i' }
  return text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüİ]/g, (ch) => map[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// --- markalar ---
const brands: Brand[] = [
  ['amd', 'AMD'], ['intel', 'Intel'], ['msi', 'MSI'], ['asus', 'ASUS'], ['gigabyte', 'GIGABYTE'],
  ['sapphire', 'SAPPHIRE'], ['corsair', 'CORSAIR'], ['kingston', 'Kingston'], ['samsung', 'Samsung'],
  ['logitech', 'Logitech'], ['razer', 'Razer'], ['steelseries', 'SteelSeries'], ['lenovo', 'Lenovo'],
  ['nzxt', 'NZXT'], ['aoc', 'AOC'], ['gamepower', 'GamePower']
].map(([slug, name], i) => ({
  slug: slug as string,
  name: name as string,
  logo: `/images/brands/${slug}.svg`,
  description: `${name} ürünlerinde kampanyalı fiyatlar ve peşin fiyatına taksit imkânı.`,
  featured: i < 8 || slug === 'steelseries'
}))

// --- kategoriler ---
type CatDef = [slug: string, name: string, group: string, filterKeys: string[], builder: boolean]
const catDefs: CatDef[] = [
  ['islemci', 'İşlemci', 'bilgisayar-parcalari', ['Soket', 'Çekirdek Sayısı', 'İşlemci Serisi'], true],
  ['anakart', 'Anakart', 'bilgisayar-parcalari', ['Soket', 'Bellek Tipi', 'Form Faktörü'], true],
  ['ekran-karti', 'Ekran Kartı', 'bilgisayar-parcalari', ['GPU Üreticisi', 'GPU Bellek Kapasitesi', 'Bellek Tipi'], true],
  ['ram', 'RAM (Bellek)', 'bilgisayar-parcalari', ['Bellek Tipi', 'Kapasite', 'Hız'], true],
  ['bilgisayar-kasalari', 'Bilgisayar Kasaları', 'bilgisayar-parcalari', ['Form Faktörü', 'Renk'], true],
  ['islemci-sogutucular', 'İşlemci Soğutucular', 'bilgisayar-parcalari', ['Soğutma Tipi', 'Radyatör Boyutu'], true],
  ['powersupply', 'Powersupply', 'bilgisayar-parcalari', ['Güç', 'Sertifika'], true],
  ['ssd', 'SSD', 'depolama', ['Kapasite', 'Arayüz'], true],
  ['notebook', 'Notebook', 'bilgisayar', ['İşlemci', 'Ekran Kartı', 'Ekran Boyutu'], false],
  ['gaming-pc', 'Gaming Bilgisayar', 'bilgisayar', ['İşlemci', 'Ekran Kartı', 'RAM'], false],
  ['monitor', 'Monitör', 'cevre-birimleri', ['Ekran Boyutu', 'Yenileme Hızı', 'Panel Tipi'], false],
  ['klavye', 'Klavye', 'cevre-birimleri', ['Switch Tipi', 'Bağlantı'], false],
  ['mouse', 'Mouse', 'cevre-birimleri', ['Bağlantı', 'DPI'], false],
  ['kulaklik', 'Kulaklık', 'cevre-birimleri', ['Bağlantı', 'Ses Teknolojisi'], false],
  ['oyuncu-koltuklari', 'Oyuncu Koltukları', 'cevre-birimleri', ['Renk', 'Malzeme'], false]
]
const categories: Category[] = catDefs.map(([slug, name, groupSlug, filterKeys, isBuilderSlot]) => ({
  slug, name, groupSlug, filterKeys, isBuilderSlot, image: `/images/categories/${slug}.svg`
}))

const groupNames: Record<string, string> = {
  'bilgisayar-parcalari': 'Bilgisayar Parçaları',
  bilgisayar: 'Bilgisayar',
  'cevre-birimleri': 'Çevre Birimleri',
  depolama: 'Depolama'
}
const categoryGroups: CategoryGroup[] = Object.entries(groupNames).map(([slug, name]) => ({
  slug, name, categories: categories.filter((c) => c.groupSlug === slug)
}))

// --- ürün şablonları: [marka, ad, taban fiyat, özellikler] ---
type Tpl = [brand: string, name: string, price: number, specs: Record<string, string>]
const templates: Record<string, Tpl[]> = {
  islemci: [
    ['amd', 'AMD Ryzen 5 7500F 3.7GHz 6 Çekirdek AM5 İşlemci', 5899, { Soket: 'AM5', 'Çekirdek Sayısı': '6', 'İşlemci Serisi': 'Ryzen 5', TDP: '65W' }],
    ['amd', 'AMD Ryzen 7 7800X3D 4.2GHz 8 Çekirdek AM5 İşlemci', 16499, { Soket: 'AM5', 'Çekirdek Sayısı': '8', 'İşlemci Serisi': 'Ryzen 7', TDP: '120W' }],
    ['amd', 'AMD Ryzen 7 9700X 3.8GHz 8 Çekirdek AM5 İşlemci', 13299, { Soket: 'AM5', 'Çekirdek Sayısı': '8', 'İşlemci Serisi': 'Ryzen 7', TDP: '65W' }],
    ['amd', 'AMD Ryzen 9 9950X 4.3GHz 16 Çekirdek AM5 İşlemci', 25999, { Soket: 'AM5', 'Çekirdek Sayısı': '16', 'İşlemci Serisi': 'Ryzen 9', TDP: '170W' }],
    ['amd', 'AMD Ryzen 5 5600 3.5GHz 6 Çekirdek AM4 İşlemci', 3799, { Soket: 'AM4', 'Çekirdek Sayısı': '6', 'İşlemci Serisi': 'Ryzen 5', TDP: '65W' }],
    ['intel', 'Intel Core Ultra 5 225F 3.3GHz 10 Çekirdek LGA1851 İşlemci', 7499, { Soket: 'LGA1851', 'Çekirdek Sayısı': '10', 'İşlemci Serisi': 'Core Ultra 5', TDP: '65W' }],
    ['intel', 'Intel Core Ultra 7 265K 3.9GHz 20 Çekirdek LGA1851 İşlemci', 14999, { Soket: 'LGA1851', 'Çekirdek Sayısı': '20', 'İşlemci Serisi': 'Core Ultra 7', TDP: '125W' }],
    ['intel', 'Intel Core i5-14400F 2.5GHz 10 Çekirdek LGA1700 İşlemci', 6299, { Soket: 'LGA1700', 'Çekirdek Sayısı': '10', 'İşlemci Serisi': 'Core i5', TDP: '65W' }]
  ],
  anakart: [
    ['msi', 'MSI MAG B650 TOMAHAWK WIFI DDR5 AM5 ATX Anakart', 8999, { Soket: 'AM5', 'Bellek Tipi': 'DDR5', 'Form Faktörü': 'ATX', Yonga: 'B650' }],
    ['asus', 'ASUS TUF GAMING B650-PLUS WIFI DDR5 AM5 ATX Anakart', 8499, { Soket: 'AM5', 'Bellek Tipi': 'DDR5', 'Form Faktörü': 'ATX', Yonga: 'B650' }],
    ['gigabyte', 'GIGABYTE X870 AORUS ELITE WIFI7 DDR5 AM5 ATX Anakart', 14499, { Soket: 'AM5', 'Bellek Tipi': 'DDR5', 'Form Faktörü': 'ATX', Yonga: 'X870' }],
    ['msi', 'MSI PRO B760M-P DDR4 LGA1700 mATX Anakart', 3999, { Soket: 'LGA1700', 'Bellek Tipi': 'DDR4', 'Form Faktörü': 'mATX', Yonga: 'B760' }],
    ['asus', 'ASUS PRIME B860M-A WIFI DDR5 LGA1851 mATX Anakart', 6799, { Soket: 'LGA1851', 'Bellek Tipi': 'DDR5', 'Form Faktörü': 'mATX', Yonga: 'B860' }],
    ['gigabyte', 'GIGABYTE Z890 AORUS ELITE WIFI7 DDR5 LGA1851 ATX Anakart', 13999, { Soket: 'LGA1851', 'Bellek Tipi': 'DDR5', 'Form Faktörü': 'ATX', Yonga: 'Z890' }],
    ['msi', 'MSI B550 GAMING GEN3 DDR4 AM4 ATX Anakart', 3499, { Soket: 'AM4', 'Bellek Tipi': 'DDR4', 'Form Faktörü': 'ATX', Yonga: 'B550' }]
  ],
  'ekran-karti': [
    ['msi', 'MSI GeForce RTX 5060 VENTUS 2X OC 8GB GDDR7 Ekran Kartı', 13999, { 'GPU Üreticisi': 'NVIDIA', 'GPU Bellek Kapasitesi': '8GB', 'Bellek Tipi': 'GDDR7', 'Önerilen PSU': '550W' }],
    ['asus', 'ASUS TUF Gaming GeForce RTX 5070 OC 12GB GDDR7 Ekran Kartı', 27999, { 'GPU Üreticisi': 'NVIDIA', 'GPU Bellek Kapasitesi': '12GB', 'Bellek Tipi': 'GDDR7', 'Önerilen PSU': '750W' }],
    ['gigabyte', 'GIGABYTE GeForce RTX 5070 Ti GAMING OC 16GB GDDR7 Ekran Kartı', 39999, { 'GPU Üreticisi': 'NVIDIA', 'GPU Bellek Kapasitesi': '16GB', 'Bellek Tipi': 'GDDR7', 'Önerilen PSU': '750W' }],
    ['msi', 'MSI GeForce RTX 5080 GAMING TRIO OC 16GB GDDR7 Ekran Kartı', 59999, { 'GPU Üreticisi': 'NVIDIA', 'GPU Bellek Kapasitesi': '16GB', 'Bellek Tipi': 'GDDR7', 'Önerilen PSU': '850W' }],
    ['sapphire', 'SAPPHIRE PULSE Radeon RX 9060 XT 16GB GDDR6 Ekran Kartı', 17499, { 'GPU Üreticisi': 'AMD', 'GPU Bellek Kapasitesi': '16GB', 'Bellek Tipi': 'GDDR6', 'Önerilen PSU': '650W' }],
    ['sapphire', 'SAPPHIRE NITRO+ Radeon RX 9070 XT 16GB GDDR6 Ekran Kartı', 32999, { 'GPU Üreticisi': 'AMD', 'GPU Bellek Kapasitesi': '16GB', 'Bellek Tipi': 'GDDR6', 'Önerilen PSU': '850W' }],
    ['gigabyte', 'GIGABYTE Radeon RX 7600 GAMING OC 8GB GDDR6 Ekran Kartı', 10499, { 'GPU Üreticisi': 'AMD', 'GPU Bellek Kapasitesi': '8GB', 'Bellek Tipi': 'GDDR6', 'Önerilen PSU': '550W' }],
    ['asus', 'ASUS DUAL GeForce RTX 3050 OC 6GB GDDR6 Ekran Kartı', 7999, { 'GPU Üreticisi': 'NVIDIA', 'GPU Bellek Kapasitesi': '6GB', 'Bellek Tipi': 'GDDR6', 'Önerilen PSU': '450W' }]
  ],
  ram: [
    ['corsair', 'CORSAIR Vengeance RGB 32GB (2x16GB) DDR5 6000MHz CL30 RAM', 4799, { 'Bellek Tipi': 'DDR5', Kapasite: '32GB', Hız: '6000MHz' }],
    ['kingston', 'Kingston FURY Beast 16GB (2x8GB) DDR5 5600MHz RAM', 2299, { 'Bellek Tipi': 'DDR5', Kapasite: '16GB', Hız: '5600MHz' }],
    ['kingston', 'Kingston FURY Beast RGB 32GB (2x16GB) DDR5 6000MHz RAM', 4399, { 'Bellek Tipi': 'DDR5', Kapasite: '32GB', Hız: '6000MHz' }],
    ['corsair', 'CORSAIR Vengeance LPX 16GB (2x8GB) DDR4 3200MHz RAM', 1599, { 'Bellek Tipi': 'DDR4', Kapasite: '16GB', Hız: '3200MHz' }],
    ['gamepower', 'GamePower Bloodborn RGB 16GB (2x8GB) DDR4 3600MHz RAM', 1399, { 'Bellek Tipi': 'DDR4', Kapasite: '16GB', Hız: '3600MHz' }],
    ['corsair', 'CORSAIR Dominator Titanium 64GB (2x32GB) DDR5 6400MHz RAM', 10999, { 'Bellek Tipi': 'DDR5', Kapasite: '64GB', Hız: '6400MHz' }],
    ['kingston', 'Kingston FURY Renegade 48GB (2x24GB) DDR5 7200MHz RAM', 7299, { 'Bellek Tipi': 'DDR5', Kapasite: '48GB', Hız: '7200MHz' }]
  ],
  'bilgisayar-kasalari': [
    ['nzxt', 'NZXT H5 Flow RGB Temperli Cam ATX Mid-Tower Kasa', 3999, { 'Form Faktörü': 'ATX', Renk: 'Siyah' }],
    ['nzxt', 'NZXT H6 Flow Beyaz Temperli Cam ATX Kasa', 4799, { 'Form Faktörü': 'ATX', Renk: 'Beyaz' }],
    ['corsair', 'CORSAIR 3500X ARGB Temperli Cam ATX Mid-Tower Kasa', 4299, { 'Form Faktörü': 'ATX', Renk: 'Siyah' }],
    ['msi', 'MSI MAG FORGE 120A AIRFLOW ATX Kasa', 1899, { 'Form Faktörü': 'ATX', Renk: 'Siyah' }],
    ['gamepower', 'GamePower Cyclone Beyaz 4 ARGB Fanlı mATX Kasa', 1299, { 'Form Faktörü': 'mATX', Renk: 'Beyaz' }],
    ['asus', 'ASUS TUF Gaming GT302 ARGB ATX Kasa', 4499, { 'Form Faktörü': 'ATX', Renk: 'Siyah' }],
    ['gigabyte', 'GIGABYTE C102 GLASS Beyaz mATX Kasa', 1599, { 'Form Faktörü': 'mATX', Renk: 'Beyaz' }]
  ],
  'islemci-sogutucular': [
    ['nzxt', 'NZXT Kraken 240 RGB 240mm Sıvı Soğutucu', 4499, { 'Soğutma Tipi': 'Sıvı', 'Radyatör Boyutu': '240mm' }],
    ['corsair', 'CORSAIR iCUE LINK H150i RGB 360mm Sıvı Soğutucu', 7499, { 'Soğutma Tipi': 'Sıvı', 'Radyatör Boyutu': '360mm' }],
    ['msi', 'MSI MAG CORELIQUID A13 360 ARGB Sıvı Soğutucu', 3999, { 'Soğutma Tipi': 'Sıvı', 'Radyatör Boyutu': '360mm' }],
    ['gamepower', 'GamePower Ice Storm 120 ARGB Hava Soğutucu', 599, { 'Soğutma Tipi': 'Hava', 'Radyatör Boyutu': 'Yok' }],
    ['asus', 'ASUS ROG STRIX LC III 360 ARGB Sıvı Soğutucu', 8499, { 'Soğutma Tipi': 'Sıvı', 'Radyatör Boyutu': '360mm' }],
    ['gigabyte', 'GIGABYTE GAMING 120 Hava Soğutucu', 549, { 'Soğutma Tipi': 'Hava', 'Radyatör Boyutu': 'Yok' }],
    ['corsair', 'CORSAIR A115 Çift Fanlı Hava Soğutucu', 3299, { 'Soğutma Tipi': 'Hava', 'Radyatör Boyutu': 'Yok' }]
  ],
  powersupply: [
    ['corsair', 'CORSAIR RM750e 750W 80+ Gold Full Modüler PSU', 3799, { Güç: '750W', Sertifika: '80+ Gold' }],
    ['corsair', 'CORSAIR RM850x 850W 80+ Gold Full Modüler PSU', 4999, { Güç: '850W', Sertifika: '80+ Gold' }],
    ['msi', 'MSI MAG A650BN 650W 80+ Bronze PSU', 1999, { Güç: '650W', Sertifika: '80+ Bronze' }],
    ['asus', 'ASUS ROG THOR 1000W 80+ Platinum Full Modüler PSU', 11999, { Güç: '1000W', Sertifika: '80+ Platinum' }],
    ['gigabyte', 'GIGABYTE P550B 550W 80+ Bronze PSU', 1599, { Güç: '550W', Sertifika: '80+ Bronze' }],
    ['gamepower', 'GamePower GP-650 650W 80+ Bronze PSU', 1399, { Güç: '650W', Sertifika: '80+ Bronze' }],
    ['nzxt', 'NZXT C1200 1200W 80+ Gold ATX 3.1 PSU', 7999, { Güç: '1200W', Sertifika: '80+ Gold' }]
  ],
  ssd: [
    ['samsung', 'Samsung 990 PRO 1TB NVMe M.2 SSD', 4299, { Kapasite: '1TB', Arayüz: 'NVMe PCIe 4.0' }],
    ['samsung', 'Samsung 990 EVO Plus 2TB NVMe M.2 SSD', 5999, { Kapasite: '2TB', Arayüz: 'NVMe PCIe 4.0' }],
    ['kingston', 'Kingston NV3 1TB NVMe M.2 SSD', 2199, { Kapasite: '1TB', Arayüz: 'NVMe PCIe 4.0' }],
    ['kingston', 'Kingston A400 480GB 2.5" SATA SSD', 1199, { Kapasite: '480GB', Arayüz: 'SATA' }],
    ['corsair', 'CORSAIR MP700 PRO 2TB NVMe Gen5 SSD', 9999, { Kapasite: '2TB', Arayüz: 'NVMe PCIe 5.0' }],
    ['samsung', 'Samsung 870 EVO 500GB 2.5" SATA SSD', 1999, { Kapasite: '500GB', Arayüz: 'SATA' }],
    ['gigabyte', 'GIGABYTE AORUS Gen4 7300 1TB NVMe SSD', 3499, { Kapasite: '1TB', Arayüz: 'NVMe PCIe 4.0' }]
  ],
  notebook: [
    ['lenovo', 'Lenovo LOQ 15AHP9 Ryzen 7 8845HS RTX 4060 16GB 512GB 15.6" Gaming Notebook', 44999, { İşlemci: 'Ryzen 7', 'Ekran Kartı': 'RTX 4060', 'Ekran Boyutu': '15.6"' }],
    ['lenovo', 'Lenovo LOQ Essential Core i5 RTX 3050 16GB 512GB 15.6" Notebook', 32999, { İşlemci: 'Core i5', 'Ekran Kartı': 'RTX 3050', 'Ekran Boyutu': '15.6"' }],
    ['msi', 'MSI Katana 15 Core i7 RTX 5060 16GB 1TB 15.6" Gaming Notebook', 54999, { İşlemci: 'Core i7', 'Ekran Kartı': 'RTX 5060', 'Ekran Boyutu': '15.6"' }],
    ['asus', 'ASUS TUF Gaming A16 Ryzen 7 RTX 5070 32GB 1TB 16" Notebook', 69999, { İşlemci: 'Ryzen 7', 'Ekran Kartı': 'RTX 5070', 'Ekran Boyutu': '16"' }],
    ['asus', 'ASUS ROG Strix G18 Core Ultra 9 RTX 5080 32GB 2TB 18" Notebook', 129999, { İşlemci: 'Core Ultra 9', 'Ekran Kartı': 'RTX 5080', 'Ekran Boyutu': '18"' }],
    ['gigabyte', 'GIGABYTE G6 Core i7 RTX 4060 16GB 1TB 16" Notebook', 47999, { İşlemci: 'Core i7', 'Ekran Kartı': 'RTX 4060', 'Ekran Boyutu': '16"' }],
    ['msi', 'MSI Thin 15 Core i5 RTX 4050 16GB 512GB 15.6" Notebook', 36999, { İşlemci: 'Core i5', 'Ekran Kartı': 'RTX 4050', 'Ekran Boyutu': '15.6"' }]
  ],
  'gaming-pc': [
    ['gamepower', 'DRAGON-5060 V21 Core Ultra 5 225F RTX 5060 16GB 500GB Gaming PC', 39999, { İşlemci: 'Core Ultra 5', 'Ekran Kartı': 'RTX 5060', RAM: '16GB' }],
    ['gamepower', 'THUNDER-5060T V16 Ryzen 5 7500F RTX 5060 Ti 32GB 1TB Gaming PC', 49999, { İşlemci: 'Ryzen 5', 'Ekran Kartı': 'RTX 5060 Ti', RAM: '32GB' }],
    ['gamepower', 'PHOENIX-3050 V10 Core i5-14400F RTX 3050 16GB 500GB Gaming PC', 27999, { İşlemci: 'Core i5', 'Ekran Kartı': 'RTX 3050', RAM: '16GB' }],
    ['gamepower', 'KAISER-27 Ryzen 7 7800X3D RTX 5070 Ti 32GB 2TB Gaming PC', 84999, { İşlemci: 'Ryzen 7', 'Ekran Kartı': 'RTX 5070 Ti', RAM: '32GB' }],
    ['gamepower', 'THUNDER-5090 Ryzen 9 9950X RTX 5090 64GB 4TB Gaming PC', 219999, { İşlemci: 'Ryzen 9', 'Ekran Kartı': 'RTX 5090', RAM: '64GB' }],
    ['gamepower', 'RADEON-OMEGA Ryzen 7 9700X RX 9070 XT 32GB 2TB Gaming PC', 74999, { İşlemci: 'Ryzen 7', 'Ekran Kartı': 'RX 9070 XT', RAM: '32GB' }],
    ['gamepower', 'ASGARD Core Ultra 7 265K RTX 5080 32GB 2TB Gaming PC', 119999, { İşlemci: 'Core Ultra 7', 'Ekran Kartı': 'RTX 5080', RAM: '32GB' }]
  ],
  monitor: [
    ['aoc', 'AOC 25G50Z 24.5" 240Hz 0.5ms Fast IPS Gaming Monitör', 6499, { 'Ekran Boyutu': '24.5"', 'Yenileme Hızı': '240Hz', 'Panel Tipi': 'IPS' }],
    ['msi', 'MSI MAG 245F X24 24.5" 240Hz Rapid IPS Gaming Monitör', 5999, { 'Ekran Boyutu': '24.5"', 'Yenileme Hızı': '240Hz', 'Panel Tipi': 'IPS' }],
    ['msi', 'MSI MAG 272F X24 27" 240Hz Rapid IPS Gaming Monitör', 7499, { 'Ekran Boyutu': '27"', 'Yenileme Hızı': '240Hz', 'Panel Tipi': 'IPS' }],
    ['asus', 'ASUS ROG Strix XG27ACS 27" 180Hz QHD Fast IPS Monitör', 10999, { 'Ekran Boyutu': '27"', 'Yenileme Hızı': '180Hz', 'Panel Tipi': 'IPS' }],
    ['samsung', 'Samsung Odyssey G6 27" 360Hz QHD OLED Monitör', 26999, { 'Ekran Boyutu': '27"', 'Yenileme Hızı': '360Hz', 'Panel Tipi': 'OLED' }],
    ['gigabyte', 'GIGABYTE G27Q 27" 170Hz QHD IPS Monitör', 7999, { 'Ekran Boyutu': '27"', 'Yenileme Hızı': '170Hz', 'Panel Tipi': 'IPS' }],
    ['aoc', 'AOC CQ32G3SE 31.5" 165Hz Curved VA Monitör', 8499, { 'Ekran Boyutu': '31.5"', 'Yenileme Hızı': '165Hz', 'Panel Tipi': 'VA' }]
  ],
  klavye: [
    ['razer', 'Razer Huntsman V3 Pro Analog Optik Gaming Klavye', 9999, { 'Switch Tipi': 'Optik', Bağlantı: 'Kablolu' }],
    ['corsair', 'CORSAIR K55 RGB PRO Membran Gaming Klavye', 1299, { 'Switch Tipi': 'Membran', Bağlantı: 'Kablolu' }],
    ['steelseries', 'SteelSeries Apex Pro TKL Gen 3 Mekanik Klavye', 8999, { 'Switch Tipi': 'Manyetik', Bağlantı: 'Kablolu' }],
    ['logitech', 'Logitech G PRO X TKL Lightspeed Kablosuz Mekanik Klavye', 7499, { 'Switch Tipi': 'Mekanik', Bağlantı: 'Kablosuz' }],
    ['gamepower', 'GamePower Ogre Red Switch Mekanik Klavye', 899, { 'Switch Tipi': 'Mekanik', Bağlantı: 'Kablolu' }],
    ['razer', 'Razer BlackWidow V4 75% Hot-Swap Mekanik Klavye', 6999, { 'Switch Tipi': 'Mekanik', Bağlantı: 'Kablolu' }],
    ['asus', 'ASUS ROG Azoth Kablosuz Mekanik Klavye', 9499, { 'Switch Tipi': 'Mekanik', Bağlantı: 'Kablosuz' }]
  ],
  mouse: [
    ['razer', 'Razer DeathAdder V4 Pro Kablosuz Gaming Mouse', 6499, { Bağlantı: 'Kablosuz', DPI: '45000' }],
    ['logitech', 'Logitech G PRO X SUPERLIGHT 2 Kablosuz Mouse', 5999, { Bağlantı: 'Kablosuz', DPI: '32000' }],
    ['steelseries', 'SteelSeries Rival 3 Gen 2 Kablosuz Mouse', 1499, { Bağlantı: 'Kablosuz', DPI: '8500' }],
    ['logitech', 'Logitech G102 Lightsync RGB Kablolu Mouse', 599, { Bağlantı: 'Kablolu', DPI: '8000' }],
    ['corsair', 'CORSAIR M75 Air Kablosuz Gaming Mouse', 3499, { Bağlantı: 'Kablosuz', DPI: '26000' }],
    ['gamepower', 'GamePower Kaiju RGB Kablolu Gaming Mouse', 399, { Bağlantı: 'Kablolu', DPI: '12000' }],
    ['razer', 'Razer Viper V3 HyperSpeed Kablosuz Mouse', 2999, { Bağlantı: 'Kablosuz', DPI: '30000' }]
  ],
  kulaklik: [
    ['corsair', 'CORSAIR Virtuoso RGB Hi-Fi 7.1 Surround Kablosuz Gaming Kulaklık', 11820, { Bağlantı: 'Kablosuz', 'Ses Teknolojisi': '7.1 Surround' }],
    ['steelseries', 'SteelSeries Arctis Nova 5 Kablosuz Gaming Kulaklık', 4999, { Bağlantı: 'Kablosuz', 'Ses Teknolojisi': '360° Uzamsal' }],
    ['razer', 'Razer BlackShark V3 Pro Kablosuz Gaming Kulaklık', 8999, { Bağlantı: 'Kablosuz', 'Ses Teknolojisi': 'THX Spatial' }],
    ['logitech', 'Logitech G435 Lightspeed Kablosuz Kulaklık', 2299, { Bağlantı: 'Kablosuz', 'Ses Teknolojisi': 'Stereo' }],
    ['steelseries', 'SteelSeries Arctis Nova 1 Kablolu Kulaklık', 1599, { Bağlantı: 'Kablolu', 'Ses Teknolojisi': 'Stereo' }],
    ['gamepower', 'GamePower Mitra 7.1 RGB Kablolu Kulaklık', 699, { Bağlantı: 'Kablolu', 'Ses Teknolojisi': '7.1 Surround' }],
    ['asus', 'ASUS ROG Delta II Kablosuz Gaming Kulaklık', 6999, { Bağlantı: 'Kablosuz', 'Ses Teknolojisi': '7.1 Surround' }]
  ],
  'oyuncu-koltuklari': [
    ['gamepower', 'GamePower Vesta Siyah Kumaş Oyuncu Koltuğu', 5499, { Renk: 'Siyah', Malzeme: 'Kumaş' }],
    ['corsair', 'CORSAIR TC100 RELAXED Siyah Oyuncu Koltuğu', 7999, { Renk: 'Siyah', Malzeme: 'Deri' }],
    ['razer', 'Razer Iskur V2 Siyah Ergonomik Oyuncu Koltuğu', 19999, { Renk: 'Siyah', Malzeme: 'Deri' }],
    ['asus', 'ASUS ROG Destrier Ergo Oyuncu Koltuğu', 24999, { Renk: 'Siyah', Malzeme: 'File' }],
    ['msi', 'MSI MAG CH130 X Oyuncu Koltuğu', 6499, { Renk: 'Siyah', Malzeme: 'Deri' }],
    ['gamepower', 'GamePower Fortress Beyaz Oyuncu Koltuğu', 4999, { Renk: 'Beyaz', Malzeme: 'Deri' }],
    ['corsair', 'CORSAIR TC500 LUXE Gri Oyuncu Koltuğu', 14999, { Renk: 'Gri', Malzeme: 'Kumaş' }]
  ]
}

// --- ürünleri üret ---
const products: Product[] = []
let id = 1000
for (const [categorySlug, list] of Object.entries(templates)) {
  for (const [brandSlug, name, basePrice, specs] of list) {
    id++
    const hasDiscount = rand() < 0.55
    const price = basePrice
    const oldPrice = hasDiscount ? Math.round((basePrice * (1 + between(8, 25) / 100)) / 10) * 10 - 1 : null
    const cartPrice = rand() < 0.35 ? Math.round(price * 0.95) : null
    const badges: ProductBadge[] = []
    if (rand() < 0.25) badges.push('yeni')
    if (price > 5000) badges.push('kargo-bedava')
    if (rand() < 0.2) badges.push('cok-satan')
    const stock = rand() < 0.08 ? 0 : between(1, 60)
    if (stock > 0 && stock < 5) badges.push('sinirli-stok')
    const imageCount = between(3, 5)
    products.push({
      id,
      slug: slugify(name),
      name,
      brandSlug,
      categorySlug,
      price,
      oldPrice,
      cartPrice,
      stock,
      rating: Math.round((3.6 + rand() * 1.4) * 10) / 10,
      reviewCount: between(0, 420),
      soldCount: between(5, 3000),
      images: Array.from({ length: imageCount }, (_, i) => `/images/products/${categorySlug}-${(i % 3) + 1}.svg`),
      specs: { Marka: brands.find((b) => b.slug === brandSlug)?.name ?? brandSlug, ...specs, Garanti: '2 Yıl' },
      badges,
      variants: [],
      description: `${name}, itopya klon mağazasında peşin fiyatına taksit imkânıyla. Ürün açıklaması örnek amaçlıdır.`,
      lowestPriceDays: hasDiscount ? pick([7, 14, 30] as const) : null,
      createdAt: new Date(Date.UTC(2026, between(0, 11), between(1, 28))).toISOString()
    })
  }
}

// Aynı kategori ve markadaki ürünleri birbirine varyant olarak bağla (ör. farklı kapasiteler)
for (const p of products) {
  const siblings = products.filter((o) => o.id !== p.id && o.categorySlug === p.categorySlug && o.brandSlug === p.brandSlug)
  p.variants = siblings.slice(0, 3).map((s) => ({
    group: 'Model',
    label: s.name.replace(/^\S+\s/, '').split(' ').slice(0, 4).join(' '),
    productId: s.id,
    slug: s.slug,
    priceDiff: s.price - p.price
  }))
}

const byCat = (slug: string): Product[] => products.filter((p) => p.categorySlug === slug)
const firstId = (slug: string, i = 0): number => byCat(slug)[i]?.id ?? 0

// --- OEM paketler (hazır sistem önerileri) ---
const oemPackages: OemPackage[] = byCat('gaming-pc').map((pc, i) => ({
  productId: pc.id,
  slug: pc.slug,
  code: pc.name.split(' ')[0] ?? pc.slug,
  name: pc.name,
  image: pc.images[0] ?? '',
  price: pc.price,
  oldPrice: pc.oldPrice,
  tier: pc.price > 70000 ? 'premium' : 'standart',
  components: [
    { categorySlug: 'islemci', productId: firstId('islemci', i % 8) },
    { categorySlug: 'anakart', productId: firstId('anakart', i % 7) },
    { categorySlug: 'ekran-karti', productId: firstId('ekran-karti', i % 8) },
    { categorySlug: 'ram', productId: firstId('ram', i % 7) },
    { categorySlug: 'ssd', productId: firstId('ssd', i % 7) },
    { categorySlug: 'powersupply', productId: firstId('powersupply', i % 7) },
    { categorySlug: 'bilgisayar-kasalari', productId: firstId('bilgisayar-kasalari', i % 7) }
  ]
}))

// --- kampanyalar ---
const discounted = products.filter((p) => p.oldPrice !== null)
const campaigns: Campaign[] = [
  { slug: 'yilin-son-super-firsatlari', title: 'Yılın Son Süper Fırsatları', discountText: "%30'a varan indirim", ids: discounted.slice(0, 16).map((p) => p.id) },
  { slug: 'pesin-fiyatina-taksit', title: 'Peşin Fiyatına 6 Taksit', discountText: '6 taksit, vade farksız', ids: products.filter((p) => p.price > 10000).slice(0, 12).map((p) => p.id) },
  { slug: 'odullu-kampanyalar', title: 'Ödüllü Kampanyalar', discountText: 'Seçili anakartlarda oyun kodu hediye', ids: byCat('anakart').map((p) => p.id) },
  { slug: 'hazir-setup-alani', title: 'Hazır Setup Alanı', discountText: 'Setup ürünlerinde fırsat', ids: [...byCat('klavye'), ...byCat('mouse'), ...byCat('kulaklik')].slice(0, 12).map((p) => p.id) },
  { slug: 'steelseries-urunleri', title: 'SteelSeries Ürünleri', discountText: 'SteelSeries ürünlerinde özel fiyat', ids: products.filter((p) => p.brandSlug === 'steelseries').map((p) => p.id) }
].map((c) => ({
  slug: c.slug,
  title: c.title,
  description: `${c.title} kampanyası kapsamındaki ürünler. Kampanya stoklarla sınırlıdır.`,
  image: `/images/banners/${c.slug}.svg`,
  productIds: c.ids,
  discountText: c.discountText,
  startsAt: '2026-12-01T00:00:00.000Z',
  endsAt: '2027-01-15T23:59:59.000Z'
}))

// --- bannerlar ---
const banners: Banner[] = [
  ...campaigns.slice(0, 3).map((c, i) => ({ id: i + 1, title: c.title, image: c.image, link: `/kampanya/${c.slug}`, position: 'hero' as const })),
  ...categories.slice(0, 8).map((c, i) => ({ id: 10 + i, title: c.name, image: c.image, link: `/kategori/${c.slug}`, position: 'small' as const })),
  { id: 30, title: 'OEM Paketler', image: '/images/banners/oem-paketler.svg', link: '/oem-paketler', position: 'spotlight' },
  { id: 31, title: 'Kendin Topla', image: '/images/banners/kendin-topla.svg', link: '/kendin-topla', position: 'spotlight' }
]

// --- ana sayfa bölümleri (itopya'daki ürün karuselleri) ---
const homeSections: HomeSection[] = [
  { title: 'Yılın Son Süper Fırsatları', link: '/kampanya/yilin-son-super-firsatlari', productIds: discounted.slice(0, 10).map((p) => p.id) },
  { title: 'Premium Monitörler', link: '/kategori/monitor', productIds: byCat('monitor').map((p) => p.id) },
  { title: 'Bilgisayarlar ve Notebooklar', link: '/kategori/notebook', productIds: byCat('notebook').map((p) => p.id) },
  { title: 'Ekran Kartları', link: '/kategori/ekran-karti', productIds: byCat('ekran-karti').map((p) => p.id) },
  { title: 'Oyuncu Ekipmanları', link: '/kategori/mouse', productIds: [...byCat('mouse'), ...byCat('klavye')].map((p) => p.id) }
]

const write = (file: string, data: unknown): void => {
  writeFileSync(join(outDir, file), JSON.stringify(data, null, 2) + '\n', 'utf8')
}
write('products.json', products)
write('categories.json', categories)
write('category-groups.json', categoryGroups)
write('brands.json', brands)
write('campaigns.json', campaigns)
write('banners.json', banners)
write('oem-packages.json', oemPackages)
write('home-sections.json', homeSections)

console.log(`${products.length} ürün, ${categories.length} kategori, ${brands.length} marka, ${campaigns.length} kampanya, ${oemPackages.length} OEM paket üretildi.`)
