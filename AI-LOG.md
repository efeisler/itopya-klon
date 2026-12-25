# AI-LOG.md — Yapay zeka kullanım günlüğü

Kullanılan araç: **Claude Code** (VS Code eklentisi, model: Claude Opus 5.5).

Her kayıt: tarih · istem (özet) · çıktı · değerlendirme · elle yapılan düzeltme.

---

### 1. Gereksinim analizi — 21.12.2026
- **İstem:** Proje gereksinim PDF'i ve hocanın ek notları (7,5 dk video, görsellerin kullanılabilmesi) verilip "itopya.com'u yapacağım" denildi.
- **Çıktı:** Sayfa envanteri, render modu dağılımı, belirsiz noktalar listesi (logo/metin izni, Nuxt 3 ↔ 4, "tüm sayfalar" yorumu, deploy çelişkisi).
- **Değerlendirme:** Belirsizlikler doğru tespit edildi; hocaya sorulacak sorular listesi çıkarıldı.
- **Düzeltme:** —

### 2. Ortam kurulumu ve sürüm uyumsuzluğu — 21.12.2026
- **İstem:** Node.js kur, Nuxt 3 iskeletini oluştur.
- **Çıktı:** Node 26 LTS winget ile kuruldu. `npm install @pinia/nuxt` en güncel sürümü (1.0.4) getirdi.
- **Değerlendirme:** `@pinia/nuxt@1.x` `nuxt@^4.7` istiyor, Nuxt 3 ile uyumsuz. Ajan `npm view` ile peer bağımlılıklarını kontrol edip `@pinia/nuxt@0.11.3` (+ `pinia@3.0.4`) sürümüne indirdi; modülün `compatibility: nuxt ^3.15 || ^4` olduğu doğrulandı. TypeScript 6 yerine 5.9'a sabitlendi.
- **Ders:** "En güncel paketi kur" her zaman doğru değil; peer dependency kontrolü şart.

### 3. Hedef site analizi — 21.12.2026
- **İstem:** itopya.com ana sayfa, kategori ve ürün sayfasının yapısını çıkar (yalnızca sayfa okuma, API isteği yok).
- **Çıktı:** Menü kategorileri, ana sayfa bölüm sırası, filtre grupları, sıralama seçenekleri, URL kalıpları.
- **Değerlendirme:** PC toplama sayfasının adı "Sistem Topla" değil **"Kendin Topla"**; favoriler **"Listelerim"** olarak geçiyor — ilk tahmin düzeltildi. Renk kodları metinden alınamadı, `main.css` değişkenlerinde elle ayarlanacak.

### 4. Veri modeli ve örnek veri üretici — 21.12.2026
- **İstem:** itopya'nın kategori/filtre yapısına uygun 100+ ürün, 10+ kategori, 8+ marka üret; her çalıştırmada aynı çıksın.
- **Çıktı:** `server-api/scripts/generate-data.ts`: tohumlu (mulberry32) rastgele üretici. 107 ürün, 15 kategori, 16 marka, kampanyalar, OEM paketleri.
- **Değerlendirme:** Ürün özellikleri (soket, DDR, watt) Kendin Topla uyumluluk kontrolüyle tutarlı olacak şekilde üretildi. `Math.random` yerine tohumlu üretici seçildi ki commit'ler arasında veri değişmesin.
- **Düzeltme:** —

### 5. Express API tasarımı — 21.12.2026
- **İstem:** En az 12 uç nokta; en az ikisinde filtre, sıralama ve sayfalama olsun.
- **Çıktı:** 19 GET uç noktası (18 katalog + `/api/health`), ortak `{ success, data, meta }` zarfı, `HttpError` ile 400/404 yanıtları.
- **Değerlendirme:** Tüm uç noktalar curl ile denendi (geçersiz `sort` → 400, olmayan slug → 404). Sorgu ayrıştırma `lib/query.ts`'te toplandı; `/products` ve `/search` aynı motoru kullanıyor.

### 6. Atomic Design sınırları — 21.12.2026
- **İstem:** Atom, molekül ve organizmaları oluştur; molekül store'a erişmesin.
- **Çıktı:** 18 atom, 24 molekül, 21 organizma. `ProductCard` olay yayıyor (`add-to-cart`, `toggle-favorite`, `quick-view`), store çağrısını üst organizma yapıyor.
- **Değerlendirme:** İlk sürümde `AddressModal` kendi içinde `saving` durumunu tutuyordu ama kaydı üst bileşen yaptığı için bu durum hiç doğru olmuyordu. Prop'a çevrildi.

### 7. Varyant bağlantıları ve OEM sepete ekleme hatası — 21.12.2026
- **İstem:** Ürün sayfası kodunu gözden geçir.
- **Çıktı:** İki hata bulundu. (1) Varyant linkleri yalnızca istemcide yüklenen "benzer ürünler" listesine bakarak slug buluyordu; SSR'da linkler kırıktı. (2) OEM paketi sepete eklenirken `id: 0` olan sahte bir ürün nesnesi oluşturuluyordu.
- **Düzeltme:** `ProductVariant` tipine `slug`, `OemPackage` tipine `productId` eklendi; veri yeniden üretildi; OEM sayfası gerçek ürünü `/products/by-ids` ile çekiyor.

### 8. Hydration uyuşmazlığı (Benzer Ürünler) — 21.12.2026
- **İstem:** Playwright ile masaüstü, tablet ve mobilde tüm sayfaların konsolunu tara.
- **Çıktı:** Ürün sayfasında "Hydration mismatch" uyarısı. Sebep: `server: false` ile çekilen veride sunucu durumu `idle`, istemcinin ilk durumu `pending`; biri iskelet, diğeri boş liste çiziyordu.
- **Düzeltme:** `similarLoading = status === 'idle' || status === 'pending'` hesaplanan değeri eklendi. Aynı kalıp AGENTS.md'ye kural olarak yazıldı.
- **Ders:** Hydration hatası yalnızca gerçek tarayıcıda görülüyor; `curl` ile SSR testi yetmiyor.

### 9. Ödeme layout'una adım göstergesi — 21.12.2026
- **İstem:** Ödeme sayfasındaki adım göstergesi checkout layout'unun başlığında görünsün.
- **Çıktı:** İlk öneri `<Teleport>` ile layout içindeki bir div'e taşımaktı.
- **Değerlendirme:** Teleport hedefi SSR sırasında mevcut olmayabilir ve kırılgan. Yerine sayfada `definePageMeta({ layout: false })` ile `<NuxtLayout name="checkout">` ve `#steps` adlı slot kullanıldı; bu Nuxt'ın önerdiği yol.

### 10. Başkasının siparişini açma — 21.12.2026
- **İstem:** `/hesabim/siparisler/[id]` sayfasında başka kullanıcıya ait id ile ne olur?
- **Çıktı:** Firestore kuralı okumayı reddediyor (`permission-denied`) ama hata yakalanmadığı için konsolda "Uncaught (in promise)" kalıyordu.
- **Düzeltme:** `getById` hatayı yakalayıp `null` döndürüyor; sayfa "Sipariş bulunamadı" boş durumunu gösteriyor. Güvenlik kuralın kendisinde, istemci yalnızca kullanıcıya düzgün mesaj gösteriyor.

### 11. Arayüz düzeltmeleri (mobil ekran görüntüleriyle) — 21.12.2026
- **İstem:** Playwright ekran görüntülerini incele, görsel hataları bul.
- **Çıktı:** (1) Hero banner ızgara hücresini doldurmuyordu. (2) Mobilde banner yazısı kesiliyordu. (3) Toast bildirimi mini sepet başlığının üstüne biniyordu.
- **Düzeltme:** Slider iz ve slaytlarına `height: 100%`, mobilde 3/1 oran ve yatay kaydırmalı küçük banner'lar, toast'lar sol alta taşındı.

### 12. Paket boyutu: Firebase'in tembel yüklenmesi — 21.12.2026
- **İstem:** `nuxt build` çıktısındaki 500 KB uyarısını incele.
- **Çıktı:** Firebase SDK'sı eklenti ve store'larda statik import edildiği için her sayfanın giriş paketindeydi (859 KB). SSR katalog sayfalarının Firebase'e hiç ihtiyacı yok.
- **Düzeltme:** `plugins/firebase.client.ts` artık `load()` fonksiyonu sağlıyor; `composables/useFirebase.ts` üzerinden store'lar SDK'yı `await import()` ile ilk ihtiyaçta indiriyor. Giriş paketi **266 KB**'a indi. 17 Playwright akış testiyle davranışın değişmediği doğrulandı.

### 13. `nuxt generate` Windows hatası — 21.12.2026
- **İstem:** `nuxt generate` çalıştır.
- **Çıktı:** 36 sayfada 500 hatası: `EPERM: operation not permitted, rename ...payload_marka_...`. Tarayıcı (crawler) `/marka/asus?kategori=ram` gibi sorgu varyantlarını ayrı sayfa olarak üretmeye çalışıyor; önbellek anahtarı sorguyu kestiği için aynı dosyaya eşzamanlı yazılıyor.
- **Değerlendirme:** Uygulama kodunda hata yok; sorun Windows'ta dosya yeniden adlandırma yarışı. Filtre varyantlarının ayrı statik sayfa olması da anlamsız.
- **Düzeltme:** `nitro.prerender.ignore` ile `?` içeren rotalar atlandı. Sonuç: 322 rota, hatasız. `nuxt build` hâlâ yalnızca SSG sayfalarını üretiyor (kontrol edildi).

### 14. Dokümantasyon — 21.12.2026
- **İstem:** README ve video sunumu için "hangi bileşen nerede kullanılıyor" dokümanı.
- **Çıktı:** `docs/BILESEN-HARITASI.md`. Elle yazılmadı, `grep` ile koddan çıkarıldı.
- **Değerlendirme:** İlk taramada `ProductCard`, `CartItem` gibi bileşenler "hiç kullanılmıyor" çıktı; çünkü tag'in hemen ardından satır sonu geliyordu ve regex bunu kaçırıyordu. Regex düzeltilip tekrar tarandı. README'de API parametreleri önce Türkçe yazılmıştı (`minFiyat`); kodla karşılaştırınca gerçek adların İngilizce olduğu (`minPrice`) görülüp düzeltildi.
- **Ders:** Ajanın ürettiği dokümanı koda karşı doğrulamak gerekiyor.

### 15. Firebase kurulumu ve uçtan uca test — 25.12.2026
- **İstem:** Firebase projesini kur, `.env`'yi doldur, kuralları yükle, test kullanıcısı ve örnek sipariş oluştur.
- **Çıktı:** Firebase CLI ile web uygulaması eklendi. Yapılandırma doğrudan `.env`'ye yazıldı; değerler ekrana basılmadı, ajan görmedi. `firestore.rules` yüklendi. Google hesabı girişi, kullanım koşulları onayı ve E-posta/Şifre sağlayıcısının açılması öğrenci tarafından konsolda elle yapıldı.
- **Değerlendirme:** CLI ile proje oluşturma "Callers must accept Terms of Service" hatası verdi; ilk projede koşullar yalnızca konsoldan onaylanabiliyor. Playwright testinde (kayıt → sepet → adres → ödeme → sipariş → yorum → çıkış/giriş) üç sorun çıktı, üçü de uygulama hatası değildi: (1) `networkidle` beklemesi, Firebase açık bağlantı tuttuğu için hiç gerçekleşmedi; (2) katalog API'si bilgisayar uykuya geçince kapanmıştı; (3) betik sözleşme onay kutusunu işaretlemiyordu ve form doğrulaması siparişi doğru şekilde engelledi.
- **Düzeltme:** Test betiği düzeltildi; tüm akışlar geçti, konsolda hata yok.
