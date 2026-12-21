// Sepete ekleme + geri bildirim (toast, mini sepet çekmecesi) ve "Listeye Ekle" işlemi.
import type { ProductSummary } from '~/types'

export function useCart() {
  const cart = useCartStore()
  const favorites = useFavoritesStore()
  const ui = useUiStore()
  const toast = useToast()
  const { requireLogin } = useAuth()

  function addToCart(product: ProductSummary, quantity = 1, openMiniCart = true): void {
    if (cart.add(product, quantity)) {
      toast.success('Ürün sepetinize eklendi.')
      if (openMiniCart) ui.openDrawer('mini-cart')
    } else {
      toast.error(product.stock === 0 ? 'Ürün stokta yok.' : 'Stoktaki maksimum adede ulaştınız.')
    }
  }

  async function toggleFavorite(productId: number): Promise<void> {
    if (!requireLogin()) return
    try {
      const added = await favorites.toggle(productId)
      toast.success(added ? 'Ürün listenize eklendi.' : 'Ürün listenizden çıkarıldı.')
    } catch {
      toast.error('Liste güncellenemedi.')
    }
  }

  return { addToCart, toggleFavorite, isFavorite: (id: number) => favorites.has(id) }
}
