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
