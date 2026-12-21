// Biçimlendirme yardımcıları (Nuxt utils/ klasörünü otomatik import eder).

const priceFormatter = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 5899 → "5.899,00 TL" */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(value)} TL`
}

/** İndirim oranı: %15,62 gibi iki ondalık */
export function discountPercent(price: number, oldPrice: number | null): number {
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round(((oldPrice - price) / oldPrice) * 10000) / 100
}

export function formatPercent(value: number): string {
  return value.toLocaleString('tr-TR', { maximumFractionDigits: 2 })
}

/** "Peşin fiyatına 6 Taksit" için aylık tutar */
export function installmentAmount(price: number, count = 6): number {
  return Math.round((price / count) * 100) / 100
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' })
}

export const ORDER_STATUS_LABELS = {
  hazirlaniyor: 'Hazırlanıyor',
  kargoda: 'Kargoda',
  'teslim-edildi': 'Teslim Edildi',
  iptal: 'İptal Edildi',
  iade: 'İade Edildi'
} as const
