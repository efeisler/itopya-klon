// Arayüz durumu tipleri (ui store).

export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  type: ToastType
  message: string
}

export type ModalName = 'login' | 'address' | 'quick-view' | null

export type DrawerName = 'mini-cart' | 'mobile-menu' | 'filters' | null

export interface BreadcrumbItem {
  label: string
  to?: string
}

/** Form doğrulama kuralı: geçerliyse true, değilse hata mesajı döner */
export type ValidationRule = (value: string) => true | string
