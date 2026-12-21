// İstemci taraflı form doğrulama: alan başına kural listesi, blur'da ve gönderimde kontrol.
import type { ValidationRule } from '~/types'

export const rules = {
  required: (msg = 'Bu alan zorunludur'): ValidationRule => (v) => v.trim() !== '' || msg,
  email: (): ValidationRule => (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Geçerli bir e-posta adresi girin',
  minLength: (n: number): ValidationRule => (v) => v.length >= n || `En az ${n} karakter olmalı`,
  maxLength: (n: number): ValidationRule => (v) => v.length <= n || `En fazla ${n} karakter olabilir`,
  phone: (): ValidationRule => (v) => /^0?5\d{9}$/.test(v.replace(/\s/g, '')) || 'Geçerli bir cep telefonu girin (5XX XXX XX XX)',
  password: (): ValidationRule => (v) =>
    (v.length >= 8 && /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(v) && /\d/.test(v)) || 'Şifre en az 8 karakter, harf ve rakam içermeli',
  sameAs: (other: () => string, msg = 'Şifreler eşleşmiyor'): ValidationRule => (v) => v === other() || msg,
  digits: (n: number, msg?: string): ValidationRule => (v) => new RegExp(`^\\d{${n}}$`).test(v.replace(/\s/g, '')) || msg || `${n} haneli olmalı`,
  /** Luhn algoritması ile kart numarası kontrolü */
  cardNumber: (): ValidationRule => (v) => {
    const digits = v.replace(/\s/g, '')
    if (!/^\d{16}$/.test(digits)) return 'Kart numarası 16 haneli olmalı'
    let sum = 0
    for (let i = 0; i < 16; i++) {
      let d = Number(digits[15 - i])
      if (i % 2 === 1) {
        d *= 2
        if (d > 9) d -= 9
      }
      sum += d
    }
    return sum % 10 === 0 || 'Geçersiz kart numarası'
  },
  expiry: (): ValidationRule => (v) => {
    const m = /^(\d{2})\/(\d{2})$/.exec(v)
    if (!m) return 'AA/YY biçiminde girin'
    const month = Number(m[1])
    const year = 2000 + Number(m[2])
    if (month < 1 || month > 12) return 'Geçersiz ay'
    const now = new Date()
    const end = new Date(year, month, 0, 23, 59, 59)
    return end >= now || 'Kartın son kullanma tarihi geçmiş'
  },
  checked: (msg: string): ValidationRule => (v) => v === 'true' || msg
}

export function useFormValidation<K extends string>(schema: Record<K, ValidationRule[]>, values: Record<K, string>) {
  const errors = reactive({}) as Record<K, string | null>
  const keys = Object.keys(schema) as K[]
  keys.forEach((k) => (errors[k] = null))

  function validateField(key: K): boolean {
    for (const rule of schema[key]) {
      const result = rule(values[key])
      if (result !== true) {
        errors[key] = result
        return false
      }
    }
    errors[key] = null
    return true
  }

  function validate(): boolean {
    // map + every yerine: tüm alanların hatası aynı anda gösterilsin
    return keys.map(validateField).every(Boolean)
  }

  function reset(): void {
    keys.forEach((k) => (errors[k] = null))
  }

  return { errors, validate, validateField, reset }
}
