# Dönem Projesi Raporu: itopya.com Ön Yüz Klonu

**Ders:** Web Programlama · **Öğrenci:** [Ad Soyad] · **Numara:** [Öğrenci no] · **Hedef site:** itopya.com
**Yığın:** Nuxt 3, Vue 3, TypeScript (strict), Pinia, Express, Firebase Auth + Firestore, Atomic Design

## 1. Özet

itopya.com'un ön yüzünü 31 sayfa dosyası, 4 layout, 18 atom, 24 molekül, 21 organizma, 7 Pinia store, 10 composable ve 3 middleware ile yeniden geliştirdim. Katalog verisi kendi yazdığım 21 uç noktalı Express API'den gelir (107 ürün, 15 kategori, 16 marka). Kullanıcıya özel veri ise 6 Firestore koleksiyonunda tutulur. Render modları:
- **SSR (8 sayfa):** katalog sayfaları
- **SSG (7 sayfa):** bilgilendirme sayfaları
- **CSR:** sepet, ödeme, giriş ve hesap sayfaları

`nuxt build` ve `nuxt generate` hatasız tamamlanıyor; masaüstü, tablet ve mobilde tarayıcı konsolu temiz.

## 2. Karşılaşılan zorluklar

**Hydration uyuşmazlığı.** Ürün sayfasındaki "Benzer Ürünler" listesi yalnızca istemcide çekiliyor. Sunucu bu veriyi `idle` durumunda boş liste olarak çiziyordu, istemci ise `pending` durumunda iskelet gösteriyordu. Bu fark yalnızca gerçek tarayıcıda görülen bir uyarıya yol açtı; `curl` ile yaptığım SSR testleri bunu yakalamadı. İki durumu da "yükleniyor" sayan bir hesaplanmış değerle çözdüm ve bunu AGENTS.md'ye kural olarak ekledim. Sepet ve oturum gibi tarayıcıya bağlı verileri de aynı sebeple CSR sayfalarına ve `<ClientOnly>` bloklarına aldım.

**Sürüm uyumsuzluğu.** `@pinia/nuxt`'ın en güncel sürümü Nuxt 4 istiyordu. Peer bağımlılıklarını inceleyip Nuxt 3 ile uyumlu 0.11.3 sürümüne geçtim.

**Paket boyutu.** İlk derlemede 859 KB'lık bir JavaScript paketi oluştu. Sebebi, Firebase SDK'sının store'larda statik olarak içe aktarılmasıydı; Firebase'e hiç ihtiyacı olmayan katalog sayfaları bile bu yükü taşıyordu. Firebase'i ilk ihtiyaç anında dinamik olarak yükleyen bir composable yazdım ve giriş paketi 266 KB'a indi.

**`nuxt generate` hatası.** Statik üretimde 36 sayfa Windows'a özgü bir dosya yeniden adlandırma hatası (`EPERM`) verdi. Nuxt, `?kategori=` gibi sorgu parametreli varyantları ayrı sayfa olarak üretmeye çalışıyor ve hepsini aynı önbellek dosyasına yazıyordu. Filtre varyantları zaten ayrı sayfa olmadığı için bunları prerender dışında bıraktım.

**Ödeme sayfasının layout'u.** Adım göstergesini checkout layout'unun başlığına taşımak için önce `<Teleport>` denendi. SSR'da hedefin bulunamama riski olduğu için yerine Nuxt'ın `<NuxtLayout>` adlandırılmış slot yöntemini kullandım.

**Atomic Design sınırları.** Molekülün store'a erişmemesi kuralı yüzünden `ProductCard` yalnızca olay yayıyor; sepete ekleme işini onu kullanan organizma yapıyor. Başta fazladan iş gibi görünse de aynı kart carousel, grid ve listelerde değişmeden kullanılabildi.

## 3. Yapay zekanın katkısı

Claude Code'u (VS Code eklentisi) proje boyunca kullandım. Kuralları AGENTS.md'de tanımladım, önemli adımları AI-LOG.md'de 14 kayıt olarak belgeledim. En çok şu konularda hız kazandırdı:

- **İskelet ve tekrar eden kod:** Tipler, atom ve molekül bileşenleri, form doğrulama kuralları ve Express uç noktaları.
- **Örnek veri:** Tohumlu rastgele üreticiyle her çalıştırmada aynı 107 ürünü üreten bir betik. Ürün özellikleri (soket, DDR, watt) Kendin Topla uyumluluk kontrolüyle tutarlı.
- **Doğrulama:** Playwright ile üç ekran boyutunda konsol taraması ve 17 etkileşim testi (sepet, filtreler, modal, mobil menü, yönlendirmeler). Hydration hatasını bu testler yakaladı.
- **Hata ayıklama:** Derleme ve prerender hatalarının kök nedenini log'lardan çıkarmak.
- **Dokümantasyon:** README, bileşen haritası ve video senaryosu.

## 4. Yapay zekanın yetersiz kaldığı noktalar

- **Güncel ama uyumsuz paket seçti.** "En son sürüm" varsayımıyla Nuxt 3 ile çalışmayan bir Pinia modülü kurdu. Peer bağımlılık kontrolü yapılarak düzeltildi.
- **SSR'da kırılan kod üretti.** Ürün varyant linkleri yalnızca istemcide yüklenen veriye bağlıydı, bu yüzden SSR'da linkler kırıktı. OEM paketini sepete eklerken de `id: 0` olan sahte bir ürün oluşturuyordu. İkisi de kod incelemesinde yakalanıp veri modeli düzeltilerek çözüldü.
- **Sonradan düzeltme gerektiren mimari kararlar.** Firebase'i baştan statik import etti; performans sorunu ancak derleme çıktısı incelenince fark edildi ve altı dosya yeniden yazıldı.
- **Doğrulanmamış doküman üretti.** README'deki API parametrelerini kodda olmayan Türkçe adlarla yazdı (`minFiyat`; gerçeği `minPrice`). Bileşen haritası çıkarılırken de satır sonuyla biten etiketleri kaçırdığı için bazı bileşenleri "kullanılmıyor" gösterdi. İkisi de koda karşı kontrol edilerek düzeltildi.
- **Göremediği şeyleri test edemedi.** Firebase anahtarları güvenlik gereği ajana verilmediği için giriş, sipariş ve yorum akışlarını kendisi uçtan uca test edemedi. Firebase projesi kurulduktan sonra bu akışlar (kayıt, giriş, sepet senkronu, adres ekleme, sipariş, sipariş detayı, Listelerim, yorum, çıkış ve yanlış şifre mesajı) tarayıcı testiyle uçtan uca denendi; sipariş testi ilk denemede başarısız oldu, çünkü test betiği mesafeli satış sözleşmesi onay kutusunu işaretlemiyordu: form doğrulaması doğru çalışıyordu, betik düzeltildi.
- **Hedef sitenin görsel öğelerini kopyalamadı.** Hedef siteye otomatik istek yasak olduğu için görseller ve birebir renk tonları ajan tarafından alınamadı. Ürün görselleri SVG olarak çizildi; gerçek fotoğraflar elle eklenebilecek şekilde altyapı hazırlandı.

## 5. Sonuç

Yapay zeka kod yazma hızını belirgin şekilde artırdı. Buna karşılık her çıktının çalıştırılıp test edilmesi gerekti: bu projede yakalanan hataların neredeyse tamamı "derlenip çalışıyor görünen" ama gerçek tarayıcıda, SSR'da ya da derleme çıktısında ortaya çıkan hatalardı. En büyük ders, ajana net kurallar vermenin (AGENTS.md) ve ürettiğini koda karşı doğrulamanın, kodu yazdırmaktan daha önemli olduğuydu.
