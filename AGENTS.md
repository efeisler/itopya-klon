# AGENTS.md — Yapay zeka ajanı kural dosyası

Bu dosya, projede çalışan kodlama ajanlarının (Claude Code vb.) uyması gereken kuralları içerir.
Ajan her oturumda önce bu dosyayı okur.

## Proje
- itopya.com ön yüzünün eğitim amaçlı klonu (Web Programlama dönem projesi).
- Gerçek ödeme, kargo, stok entegrasyonu YOK; bu adımlar simüle edilir.
- itopya'nın API'lerine otomatik istek atılmaz (scraping yasak). Görseller elle indirilip `public/images/` altına konur.

## Teknoloji yığını
| Katman | Teknoloji |
|---|---|
| Çatı | Nuxt 3 (3.21.x) — Nuxt 4'e YÜKSELTME |
| UI | Vue 3, yalnızca `<script setup lang="ts">` (Options API yasak) |
| Durum | Pinia 3 (`@pinia/nuxt` 0.11.x), setup store sözdizimi |
| Katalog verisi | `server-api/` altındaki Express 5 sunucusu, veri `server-api/data/*.json` |
| Kullanıcı verisi | Firebase Auth + Firestore, yalnızca `plugins/firebase.client.ts` üzerinden |
| Dil | TypeScript strict, `any` yasak |
| Stil | Düz CSS + `assets/css/main.css` içindeki CSS değişkenleri, bileşenlerde `<style scoped>` |

## Atomic Design kuralları
- `components/atoms/` — tek sorumlu en küçük parça. Başka bileşen, store, composable (useId vb. Vue/Nuxt yerleşikleri hariç) veya API kullanmaz.
- `components/molecules/` — atomlardan oluşur. Yalnızca props/emit ile çalışır, **store'a erişmez**, API çağırmaz. Aynı seviyedeki küçük bir molecule'ü içerebilir (ör. `ProductCard` → `ProductPrice`, `CartItem` → `QuantitySelector`); organism'i asla içe aktarmaz.
- `components/organisms/` — bağımsız arayüz bölümü. Store ve composable kullanabilir.
- `layouts/` — template katmanı. Veri çekmez; yalnızca yerleşim ve `<slot />` sağlar.
- `pages/` — veri çeker (`useAsyncData` / `useFetch`), organism'leri birleştirir, `useSeoMeta` tanımlar.
- Bağımlılık yönü yalnızca yukarı: atom → molecule'ü, molecule → organism'i içe aktaramaz.
- Nuxt auto-import isimleri klasör önekiyle kullanılır: `<AtomsButton>`, `<MoleculesSearchBar>`, `<OrganismsAppHeader>`.

## İsimlendirme
- Bileşen dosyaları PascalCase: `ProductCard.vue`.
- Composable'lar `useXxx.ts`, store'lar `stores/xxx.ts` ve `useXxxStore` export eder.
- Rotalar Türkçe ve kebab-case: `/kategori/ekran-karti`, `/hesabim/siparisler`.
- Tipler `types/` altında, `export interface` ile; `import type` kullanılır.

## TypeScript kuralları
- `any` yazılmaz; bilinmeyen veri `unknown` olarak alınıp daraltılır.
- API yanıtları `ApiResponse<T>` / `Paginated<T>` ile tiplenir. Express ve Nuxt aynı `types/` klasörünü kullanır.
- Props `defineProps<{...}>()`, emits `defineEmits<{...}>()` ile tiplenir.
- Paylaşılan tüm tipler `types/` klasöründe tanımlanır; composable, store ve bileşenler tip tanımlamaz, oradan içe aktarır. Tek istisna, bir sabitten türetilen tiplerdir: `IconName` (`atoms/Icon.vue` içindeki ikon listesinden) ve `BuilderStep` (`stores/builder.ts` içindeki `BUILDER_STEPS`'ten). Bunlar sabitle aynı yerde durur ki liste değişince tip kendiliğinden güncellensin.

## Render modları
- SSR: ana sayfa, kategori, ürün, arama, marka, kampanya, OEM paketler.
- SSG: hakkımızda, SSS, iletişim, gizlilik, iade, kullanım koşulları, mağazalarımız.
- CSR: sepet, ödeme, sipariş onayı, kendin topla, giriş/kayıt/şifre, hesabım/**.
- Yeni sayfa eklenince `nuxt.config.ts > routeRules` ve README tablosu güncellenir.
- SSR sayfalarında `window`, `localStorage`, Firebase gibi yalnızca tarayıcıda çalışan kodlar `onMounted` veya `import.meta.client` dışında kullanılmaz (hidrasyon hatası olmasın).

## Yapılmaması gerekenler
- Gizli anahtar (Firebase config, API key) koda veya sohbete yazmak — yalnızca `.env`.
- `json-server` vb. hazır mock araçları kullanmak.
- Molecule veya atom içinden store/API çağırmak.
- UI kütüphanesi (Vuetify, Tailwind UI vb.) eklemek — tasarım elle yazılır.
- Tek seferde devasa commit — her özellik ayrı, anlamlı commit.
- Çalıştırılıp test edilmemiş kodu commit etmek.
- Var olmayan paket/API uydurmak; emin olunmayan API için belgeye bakılır.
- `firebase/*` paketlerini statik import etmek (`import type` hariç). SDK `useFirebase().load()`, `loadFirestore()` ve `loadFirebaseAuth()` ile ihtiyaç anında yüklenir; aksi hâlde giriş paketi ~600 KB büyür.
- `nuxt build` ve `nuxt generate` başarısız olacak değişiklik bırakmak; ikisi de commit öncesi denenir.

## Bileşen haritası
Yeni bileşen/store eklendiğinde `docs/BILESEN-HARITASI.md` güncellenir (hangi sayfa ve layout'ta kullanıldığı). Bu dosya video sunumu ve sözlü savunma için kullanılır.
