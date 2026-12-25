# itopya klon: Nuxt 3 e-ticaret ön yüzü

Web Programlama dersi dönem projesi. Hedef site: **[itopya.com](https://www.itopya.com)** (bilgisayar donanımı e-ticareti).

**Neden itopya?** Projede istenen her şey sitenin kendi yapısında zaten var:
- Çok sayıda filtreyle çalışan kategori sayfaları (soket, bellek tipi, marka, fiyat aralığı)
- Kampanya sayfaları ve geri sayım
- Hazır sistem (OEM) paketleri
- Parça uyumluluğunu kontrol eden **"Kendin Topla"** PC toplama sihirbazı
- Çok adımlı ödeme akışı
- Hesap altında iç içe sayfalar

Bu sayede SSR, SSG ve CSR ayrımı, karmaşık Pinia state'i ve dinamik rotalar doğal biçimde kullanıldı.

> Bu proje eğitim amaçlı bir kopyadır; itopya ile ilişkisi yoktur. Ürünler, fiyatlar ve stoklar üretilmiş örnek verilerdir. Hiçbir gerçek ödeme alınmaz.

## Teknoloji yığını

| Katman | Kullanılan |
|---|---|
| Çatı | Nuxt 3.21, Vue 3 (`<script setup lang="ts">`), TypeScript strict (`any` yok) |
| State | Pinia 3 (setup store), 7 store |
| API | Express 5 + JSON dosyaları (`server-api/`), 19 GET uç noktası (18 katalog + sağlık kontrolü) |
| Kimlik / veritabanı | Firebase Authentication + Cloud Firestore (6 koleksiyon) |
| Mimari | Atomic Design: 18 atom, 24 molekül, 21 organizma, 4 layout |

## Kurulum

Gereksinim: Node.js 20 veya üstü.

```bash
npm install
cp .env.example .env    # Firebase değerlerini kendiniz doldurun (aşağıya bakın)

npm run api             # Express API → http://localhost:3001/api
npm run dev             # Nuxt       → http://localhost:3000
# veya ikisi birden:
npm start
```

Diğer komutlar:

| Komut | Açıklama |
|---|---|
| `npm run build` | Üretim derlemesi (SSR sunucu + SSG sayfaları) |
| `npm run generate` | Tüm siteyi statik üretir (API çalışıyor olmalı) |
| `npm run preview` | Derlemeyi yerelde çalıştırır |
| `npm run typecheck` | `vue-tsc` ile tip kontrolü |
| `npm run data:generate` | `server-api/data/*.json` örnek verisini yeniden üretir (tohumlu, her seferinde aynı çıktı) |
| `npm run data:placeholders` | `public/images` altındaki yer tutucu SVG'leri üretir |

> API, JSON dosyalarını açılışta bir kez belleğe yükler. Veriyi yeniden ürettikten sonra API'yi yeniden başlatın.

### Firebase kurulumu

Giriş, kayıt, sipariş, adres, liste ve yorum özellikleri Firebase ister. `.env` boşsa site çalışmaya devam eder, yalnızca bu özellikler kapalı kalır.

1. [console.firebase.google.com](https://console.firebase.google.com) adresinde yeni proje açın.
2. **Authentication** → Sign-in method → **E-posta/Şifre** yöntemini etkinleştirin.
3. **Firestore Database** → veritabanı oluşturun (production mode).
4. **Firestore → Rules** sekmesine bu depodaki `firestore.rules` içeriğini yapıştırıp yayınlayın.
5. Proje ayarları → "Uygulamalarınız" → **Web uygulaması ekle** → çıkan `firebaseConfig` değerlerini `.env` dosyasına yazın:

```
NUXT_PUBLIC_FIREBASE_API_KEY=...
NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NUXT_PUBLIC_FIREBASE_PROJECT_ID=...
NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NUXT_PUBLIC_FIREBASE_APP_ID=...
```

`.env` depoya eklenmez (`.gitignore`); depoda yalnızca `.env.example` bulunur. Projenin kendi Firebase projesine bağlanmak için gereken `.env` değerleri öğretim üyesine teslimle birlikte ayrıca iletilir.

### Test kullanıcısı ve örnek veri

| | |
|---|---|
| E-posta | `test@itopyaklon.dev` |
| Şifre | `Test1234` |

Bu hesapta örnek bir sipariş, kayıtlı bir adres, Listelerim'de ürün ve bir ürün yorumu bulunur. Ödeme adımında test kartı olarak `4242 4242 4242 4242` (ileri bir tarih, herhangi 3 hane) kullanılabilir. Ödeme simülasyondur.

### Görseller

Varsayılan görseller `server-api/scripts/product-art.ts` ile üretilen SVG çizimlerdir: her kategori için 3 renk varyantı, kategori kutuları ve kampanya banner'ları. Yeniden üretmek için `npm run data:placeholders` çalıştırılır.

Gerçek fotoğraf kullanmak için dosyayı elle indirip `public/images/` altına **SVG ile aynı adla** koymak yeterli; uzantı `.webp`, `.jpg`, `.jpeg`, `.png` veya `.avif` olabilir. API açılışta bu dosyaları bulur ve SVG yerine onları döndürür (`server-api/src/lib/db.ts`), JSON'u değiştirmeye gerek yok. Fotoğraf ekledikten sonra API'yi yeniden başlatın.

| Ne değişir | Dosya adı örneği |
|---|---|
| Kategorideki tüm ürünlerin 1. görseli | `public/images/products/ekran-karti-1.jpg` |
| Tek bir ürünün görselleri | `public/images/products/<ürün-slug>.jpg`, `<ürün-slug>-2.jpg` (slug, ürün sayfasının adresindeki addır) |
| Ana sayfa kategori kutusu | `public/images/categories/ekran-karti.jpg` |
| Kampanya / hero banner'ı | `public/images/banners/yilin-son-super-firsatlari.jpg` |
| Marka logosu | `public/images/brands/msi.png` |

## Render stratejisi

Render modu sayfa bazında `nuxt.config.ts` → `routeRules` ile seçilir.

| Mod | Sayfalar | Neden |
|---|---|---|
| **SSR** (8) | `/`, `/kategori/[slug]`, `/urun/[slug]`, `/arama`, `/marka/[slug]`, `/kampanyalar`, `/kampanya/[slug]`, `/oem-paketler` | SEO kritik, fiyat ve stok güncel olmalı; arama motoru tam HTML görür (ürün sayfasında JSON-LD) |
| **SSG** (7) | `/hakkimizda`, `/sss`, `/iletisim`, `/magazalarimiz`, `/gizlilik-politikasi`, `/iade-kosullari`, `/kullanim-kosullari` | İçerik değişmez; derlemede HTML üretilir, CDN'den anında gelir |
| **CSR** (8 + hesap) | `/sepet`, `/odeme`, `/siparis-onay`, `/kendin-topla`, `/giris`, `/kayit`, `/sifre-sifirlama`, `/hesabim/**` | Kullanıcıya özel (localStorage / Firebase oturumu), SEO gerekmez; sunucuda render etmek hydration uyuşmazlığına yol açardı |

Hydration güvenliği için alınan önlemler:
- Sepet `app:mounted` sonrası yüklenir; sayaçlar `<ClientOnly>` içinde gösterilir.
- Geri sayım `onMounted`'da başlar.
- İstemci tarafı veri çekiminde iskelet (skeleton) hem `idle` hem `pending` durumunda gösterilir.

**Performans:** Firebase SDK'sı (~600 KB) dinamik import ile ayrı bir pakete alındı (`composables/useFirebase.ts`). Katalog sayfalarının giriş paketi 859 KB'tan 266 KB'a indi.

## Sayfalar (25 rota)

| Rota | Layout | Açıklama |
|---|---|---|
| `/` | default | Hero slider, kampanya kutuları, ürün carousel'leri, markalar |
| `/kategori/[slug]` | default | Filtre + sıralama + sayfalama (URL'ye yazılır) |
| `/urun/[slug]` | default | Galeri, varyantlar, taksit, sekmeler, yorumlar, benzer ürünler |
| `/arama?q=` | default | Arama sonuçları + filtreler |
| `/marka/[slug]` | default | Marka ürünleri |
| `/kampanyalar`, `/kampanya/[slug]` | default | Kampanya listesi / detay (geri sayım) |
| `/oem-paketler` | default | Hazır sistemler, kademe filtresi |
| `/kendin-topla` | default | 8 adımlı PC toplama, soket/DDR/PSU uyumluluğu |
| `/sepet` | default | Sepet, kargo eşiği çubuğu |
| `/odeme` | checkout | Adres → kargo → ödeme (Luhn kontrolü, taksit) |
| `/siparis-onay` | default | Sipariş özeti |
| `/giris`, `/kayit`, `/sifre-sifirlama` | auth | Firebase Auth formları |
| `/hesabim` (profil) + `siparisler`, `siparisler/[id]`, `adresler`, `listelerim`, `yorumlarim` | account | İç içe (nested) rotalar |
| 7 statik sayfa | default | SSG |
| `/[...slug]`, `error.vue` | — | 404 / hata sayfası |

**Dinamik / iç içe rotalar:** `kategori/[slug]`, `urun/[slug]`, `marka/[slug]`, `kampanya/[slug]`, `hesabim/siparisler/[id]` (`hesabim.vue` içinde iç içe), `[...slug]`.

## Klasör yapısı

```
├─ assets/css/main.css        CSS değişkenleri, kırılım noktaları (768 / 1024)
├─ components/
│  ├─ atoms/                  18 temel bileşen (Button, Price, Icon…)
│  ├─ molecules/              24 (ProductCard, CartItem, FormField…)
│  └─ organisms/              21 (AppHeader, ProductListing, MiniCartDrawer…)
├─ composables/               10 (useApi, useProducts, useFormValidation…)
├─ layouts/                   default, checkout, account, auth
├─ middleware/                auth, guest, cart-not-empty
├─ pages/                     30 dosya
├─ plugins/                   firebase.client, session.client
├─ stores/                    ui, catalog, auth, cart, favorites, checkout, builder
├─ types/                     catalog, api, user, ui (43 tip)
├─ utils/format.ts            fiyat, tarih, yüzde biçimlendirme
├─ server-api/
│  ├─ data/*.json             107 ürün, 15 kategori, 16 marka, kampanyalar, OEM paketleri
│  ├─ scripts/                veri ve görsel üretici
│  └─ src/                    Express uygulaması (routes, lib/query.ts)
├─ docs/BILESEN-HARITASI.md   Hangi bileşen nerede kullanılıyor
├─ firestore.rules            Güvenlik kuralları
├─ AGENTS.md                  Yapay zeka ajanı için proje kuralları
└─ AI-LOG.md                  Yapay zeka kullanım günlüğü
```

## Express API

Tüm yanıtlar `{ success, data, meta? }` zarfıyla döner. Hatalarda `{ success: false, error: { code, message } }` ve 400/404 kodu kullanılır.

| Uç nokta | Açıklama |
|---|---|
| `GET /api/products` | **Filtre + sıralama + sayfalama:** `category, brand (virgülle çoklu), minPrice, maxPrice, inStock, spec=Soket:AM5, sort, page, limit` |
| `GET /api/search?q=` | **Arama + filtre + sıralama + sayfalama**, facet'lerle birlikte |
| `GET /api/search/suggestions?q=` | Otomatik tamamlama |
| `GET /api/products/by-ids?ids=1,2` | Liste / sepet için toplu getirme |
| `GET /api/products/:slug` | Ürün detayı |
| `GET /api/products/:slug/similar` | Benzer ürünler |
| `GET /api/builder/:category?socket=&memoryType=` | Kendin Topla için uyumlu parçalar |
| `GET /api/categories`, `/categories/:slug` | Kategoriler, kategori + filtre facet'leri |
| `GET /api/category-groups` | Mega menü grupları |
| `GET /api/brands?featured=`, `/brands/:slug` | Markalar |
| `GET /api/campaigns`, `/campaigns/:slug` | Kampanyalar |
| `GET /api/banners?position=` | Banner'lar |
| `GET /api/oem-packages?tier=`, `/oem-packages/:slug` | Hazır sistemler |
| `GET /api/home` | Ana sayfa bölümleri |
| `GET /api/health` | Sağlık kontrolü |

## Firestore koleksiyonları

| Koleksiyon | İçerik | Erişim kuralı |
|---|---|---|
| `users/{uid}` | Profil | Yalnızca sahibi |
| `carts/{uid}` | Sepet (cihazlar arası senkron) | Yalnızca sahibi |
| `favorites/{uid}` | Listelerim | Yalnızca sahibi |
| `addresses` | Adresler (`userId` alanı) | `userId == auth.uid` |
| `orders` | Siparişler | Sahibi okur; yalnızca `iptal` durumuna güncelleyebilir |
| `reviews` | Ürün yorumları | Herkes okur; puan 1–5, yorum 10–1000 karakter |

## Duyarlı tasarım

Üç kırılım noktası kullanıldı:
- **Mobil** (<768 px): hamburger menü, filtreler çekmecede, tek ya da iki sütunlu ızgara.
- **Tablet** (768–1023 px): üç sütun.
- **Masaüstü** (≥1024 px): mega menü, sabit filtre kenar çubuğu, dört sütun.

## Bilinen eksikler

- Ödeme simülasyondur; kart bilgisi hiçbir yere gönderilmez, siparişe yalnızca son 4 hane yazılır.
- Ürün verisi üretilmiştir; teknik özellikler gerçekçi ama birebir doğru değildir.
- Yorumlar ürün puan ortalamasını güncellemez: ortalama JSON verisinden gelir, Firestore yorumları ayrıca listelenir.
- Admin paneli ve gerçek stok düşümü yoktur.
- Dev modunda konsolda görülen `manifest dev.json 404` mesajı Nuxt'ın geliştirme sunucusuna aittir; üretim derlemesinde görülmez.
