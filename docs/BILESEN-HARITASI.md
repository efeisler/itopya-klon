# Bileşen Haritası

Bu doküman her atom, molekül, organizma ve store'un **nerede kullanıldığını** gösterir. Kod taranarak çıkarılmıştır (`grep "<MoleculesX"`). Yeni bir bileşen eklenince burası da güncellenir (bkz. AGENTS.md).

Kısaltmalar: `L:` → layout, diğerleri `pages/` altındaki sayfa ya da bir üst bileşendir.

## 1. Katmanlar (Atomic Design)

```
atoms (18)  →  molecules (24)  →  organisms (21)  →  layouts (4)  →  pages (30 dosya)
 Button          ProductCard         ProductListing      default         kategori/[slug]
 Price           CartItem            MiniCartDrawer      checkout        odeme
 Icon            FormField           AddressModal        account         hesabim/*
 ...             ...                 ...                 auth            giris / kayit
```

Kurallar:
- Atom başka bileşen içermez (yalnızca `AtomsIcon` istisna olarak kullanılabilir).
- Molekül yalnızca atom içerir (ör. `ProductCard` = `Image` + `Badge` + `Rating` + `ProductPrice` + `Button`). `ProductPrice` gibi küçük bir molekülü de içerebilir.
- Organizma molekül ve atomları birleştirir; store'a erişen ilk katmandır.
- Sayfa yalnızca veriyi çeker ve organizmaları yerleştirir.

## 2. Örnek bir akış: "Ürün kartı" nereden nereye?

```
AtomsImage, AtomsBadge, AtomsRating, AtomsButton
        └─► MoleculesProductPrice (AtomsPrice ×2)
              └─► MoleculesProductCard
                    ├─► OrganismsProductGrid ─► OrganismsProductListing ─► pages/kategori/[slug], arama, marka/[slug]
                    │                        └─► pages/kampanya/[slug], hesabim/listelerim
                    └─► OrganismsProductCarousel ─► pages/index, urun/[slug] (Benzer Ürünler)
```

`ProductCard` store'a dokunmaz; `add-to-cart`, `toggle-favorite`, `quick-view` olaylarını yayar (emit). Bunları üst organizma (`ProductGrid`, `ProductCarousel`) yakalayıp `useCart()` composable'ı üzerinden `cart` ve `favorites` store'larına iletir.

## 3. Atomlar (18)

| Atom | Kullanıldığı yerler |
|---|---|
| Button | Neredeyse her yerde (sayfa, molekül ve organizmalar), `error.vue` |
| Icon | Neredeyse her yerde (satır içi SVG, `IconName` tipiyle) |
| Badge | index, kampanyalar, magazalarimiz, oem-paketler, urun/[slug] · AddressCard, OrderCard, ProductCard · ProductListing |
| Checkbox | kayit, odeme · FilterGroup · AddressModal, FilterSidebar |
| CountBubble | AppHeader (sepet / liste sayacı) |
| Divider | LoginForm |
| Image | hesabim/siparisler/[id], index, kampanya/[slug], kampanyalar, kendin-topla, odeme, oem-paketler, urun/[slug] · BannerTile, CartItem, OrderCard, ProductCard · ProductGallery, QuickViewModal |
| Input | hesabim/index, kendin-topla, sepet, sss · FormField, PriceRangeFilter, SearchBar |
| Label | FormField |
| Logo | L:auth, L:checkout · AppHeader, AppFooter |
| Price | hesabim/siparisler/[id], index, kendin-topla, siparis-onay, urun/[slug] · CartItem, OrderCard, ProductPrice · CheckoutSummary, MiniCartDrawer |
| Radio | odeme · ShippingOption |
| Rating | urun/[slug] · ProductCard, ReviewItem · ProductReviews, QuickViewModal |
| Select | iletisim, kampanya/[slug] · SortSelect · AddressModal |
| Skeleton | hesabim/adresler, hesabim/siparisler, hesabim/yorumlarim, index, kampanyalar, oem-paketler · ProductCardSkeleton |
| Spinner | hesabim/siparisler/[id], kendin-topla, odeme, sepet, siparis-onay, urun/[slug] · SearchBar · ProductReviews |
| Tag | kendin-topla · ProductListing (aktif filtre etiketleri) |
| Textarea | iletisim · AddressModal, ProductReviews |

## 4. Moleküller (24)

| Molekül | İçerdiği atomlar | Kullanıldığı yerler |
|---|---|---|
| ProductCard | Image, Badge, Rating, Button, Icon + ProductPrice | ProductGrid, ProductCarousel |
| ProductCardSkeleton | Skeleton | index · ProductGrid, ProductCarousel |
| ProductPrice | Price | index, oem-paketler, urun/[slug] · ProductCard · QuickViewModal |
| CartItem | Image, Price, Icon + QuantitySelector | sepet · MiniCartDrawer |
| QuantitySelector | Icon | urun/[slug] · CartItem · QuickViewModal |
| SearchBar | Input, Icon, Spinner | AppHeader |
| Breadcrumb | Icon | arama, kategori, marka, kampanya, kampanyalar, kendin-topla, oem-paketler, sepet, urun, hesabim/siparisler/[id] · InfoPageShell |
| FormField | Label, Input | hesabim/index, iletisim, kayit, odeme, sifre-sifirlama · AddressModal, LoginForm |
| FilterGroup | Checkbox, Icon | FilterSidebar |
| PriceRangeFilter | Input, Button | FilterSidebar |
| SortSelect | Select | ProductListing |
| Pagination | Icon | ProductListing |
| EmptyState | Icon, Button | 13 sayfa (boş sepet, boş arama, boş liste…) · MiniCartDrawer, ProductGrid |
| SectionHeader | Icon | index · BrandStrip, ProductCarousel |
| BannerTile | Image | index |
| ModalShell | Icon (Teleport + ESC) | AddressModal, LoginModal, QuickViewModal, ProductGallery |
| DrawerShell | Icon | MiniCartDrawer, MobileMenuDrawer, ProductListing (mobil filtre) |
| ToastItem | Icon | ToastContainer |
| AddressCard | Badge, Button, Icon | hesabim/adresler, odeme |
| ShippingOption | Radio | odeme |
| StepIndicator | — | odeme (L:checkout'un `#steps` slotuna) |
| OrderCard | Image, Badge, Price, Button | hesabim/siparisler |
| ReviewItem | Rating, Button, Icon | hesabim/yorumlarim · ProductReviews |
| Tabs | — | urun/[slug] (Açıklama / Özellikler / Yorumlar) |

## 5. Organizmalar (21)

| Organizma | Store / composable | Kullanıldığı yer |
|---|---|---|
| AppHeader | cart, favorites, ui · MegaMenu + SearchBar | L:default, L:account |
| MegaMenu | catalog | AppHeader |
| AppFooter | — | L:default, L:account |
| AccountSidebar | useAuth | L:account |
| HeroCarousel | — | index |
| BrandStrip | — | index |
| ProductCarousel | ui · useCart | index, urun/[slug] |
| ProductGrid | ui · useCart | ProductListing, kampanya/[slug], hesabim/listelerim |
| ProductListing | catalog, ui · useListingFilters | kategori/[slug], arama, marka/[slug] |
| FilterSidebar | catalog | ProductListing |
| ProductGallery | — | urun/[slug] |
| ProductReviews | auth · useMyReviews, useProductReviews | urun/[slug] |
| CheckoutSummary | cart | sepet, odeme |
| AddressModal | — (emit ile kaydeder) | odeme, hesabim/adresler |
| LoginForm | auth · useFormValidation | giris, LoginModal |
| InfoPageShell | — | 7 statik (SSG) sayfa |
| MiniCartDrawer | cart, ui | app.vue |
| MobileMenuDrawer | catalog, ui | app.vue |
| LoginModal | ui | app.vue |
| QuickViewModal | ui · useCart | app.vue |
| ToastContainer | ui | app.vue |

Global organizmalar (`MiniCartDrawer`, `MobileMenuDrawer`, `LoginModal`, `QuickViewModal`, `ToastContainer`) `app.vue` içinde `<ClientOnly>` ile bir kez yerleştirilir; açılıp kapanmaları `ui` store'undan yönetilir. Böylece herhangi bir sayfadan `ui.openDrawer('mini-cart')` demek yeterlidir.

## 6. Layout'lar (4)

| Layout | İçerik | Sayfalar |
|---|---|---|
| default | AppHeader + `<slot/>` + AppFooter | Katalog, kampanya ve statik sayfalar |
| checkout | Logo + "Güvenli Ödeme" + `#steps` slotu (StepIndicator) | odeme (`<NuxtLayout name="checkout">`) |
| account | AppHeader + AccountSidebar + iç içe `<NuxtPage/>` + AppFooter | hesabim ve 6 alt sayfası |
| auth | Ortalanmış kart + Logo | giris, kayit, sifre-sifirlama |

## 7. Pinia store'ları (7)

| Store | Görevi | Kullananlar |
|---|---|---|
| ui | Modal, çekmece, toast, hızlı bakış ürünü | AppHeader, MiniCartDrawer, MobileMenuDrawer, LoginModal, QuickViewModal, ToastContainer, ProductGrid/Carousel/Listing · useCart, useAuth, useToast · cart-not-empty middleware |
| catalog | Kategori grupları ve markalar (menü, filtre) | MegaMenu, MobileMenuDrawer, FilterSidebar, ProductListing · kendin-topla, urun/[slug] |
| auth | Firebase Auth oturumu + `users` profili | LoginForm, ProductReviews · kayit, sifre-sifirlama, hesabim · auth/guest middleware · session plugin |
| cart | Sepet (localStorage + Firestore `carts`), kargo eşiği | AppHeader, MiniCartDrawer, CheckoutSummary · sepet, odeme, kendin-topla, sipariş detayı (tekrar al) · cart-not-empty middleware |
| favorites | "Listelerim" (Firestore `favorites`) | AppHeader, hesabim/listelerim · useCart |
| checkout | Adım, adres, kargo, sipariş oluşturma (`orders`) | odeme |
| builder | Kendin Topla seçimleri, soket/DDR/PSU uyumluluk uyarıları | kendin-topla · session plugin |

## 8. Composable'lar (10) ve middleware (3)

| Composable | Görevi |
|---|---|
| useApi | Express API'ye tipli GET, `ApiResponse<T>` zarfını açar |
| useProducts | Ürün listesi, arama, ürün detayı, benzer ürünler, öneriler |
| useListingFilters | Filtre ↔ URL sorgu senkronizasyonu, aktif etiketler |
| useFormValidation | Kural tabanlı form doğrulama (e-posta, telefon, Luhn kart no…) |
| useCart | Sepete ekle / listeye ekle (giriş yoksa login modalı) |
| useAuth | `requireLogin`, `logoutAndRedirect` |
| useUserData | Firestore: adresler, siparişler, yorumlar |
| useFirebase | Firebase SDK'sını ilk ihtiyaçta yükler (ayrı JS paketi) |
| useToast | Bildirim kısayolu |
| useDebounce | Arama önerileri için gecikme |

| Middleware | Görevi | Sayfalar |
|---|---|---|
| auth | Giriş yoksa `/giris?redirect=` | odeme, hesabim/* |
| guest | Girişliyse hesaba yönlendir | giris, kayit, sifre-sifirlama |
| cart-not-empty | Sepet boşsa `/sepet` | odeme |
