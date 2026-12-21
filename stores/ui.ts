// UI store: hangi modal/çekmece açık, toast bildirimleri, hızlı bakış ürünü.
import { defineStore } from 'pinia'
import type { DrawerName, ModalName, ProductSummary, Toast, ToastType } from '~/types'

export const useUiStore = defineStore('ui', () => {
  const modal = ref<ModalName>(null)
  const drawer = ref<DrawerName>(null)
  const toasts = ref<Toast[]>([])
  const quickViewProduct = ref<ProductSummary | null>(null)
  /** Giriş modalı başarıyla kapanınca yönlendirilecek adres */
  const afterLoginRedirect = ref<string | null>(null)
  let nextId = 1

  function openModal(name: Exclude<ModalName, null>): void {
    drawer.value = null
    modal.value = name
  }
  function closeModal(): void {
    modal.value = null
  }
  function openDrawer(name: Exclude<DrawerName, null>): void {
    modal.value = null
    drawer.value = name
  }
  function closeDrawer(): void {
    drawer.value = null
  }

  function openQuickView(product: ProductSummary): void {
    quickViewProduct.value = product
    openModal('quick-view')
  }

  function showToast(message: string, type: ToastType = 'success', duration = 3000): void {
    const id = nextId++
    toasts.value.push({ id, type, message })
    if (import.meta.client) setTimeout(() => removeToast(id), duration)
  }
  function removeToast(id: number): void {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return {
    modal,
    drawer,
    toasts,
    quickViewProduct,
    afterLoginRedirect,
    openModal,
    closeModal,
    openDrawer,
    closeDrawer,
    openQuickView,
    showToast,
    removeToast
  }
})
