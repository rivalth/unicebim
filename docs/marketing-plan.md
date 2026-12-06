# Pazarlama & Büyüme Planı

> **Durum (2026-08-15):** Faz 0, 1, 2 ve 3'ün kod tarafı uygulandı. Aşağıdaki onay kutuları
> gerçek durumu yansıtır. Kalanlar dış hesap veya elle çalışma gerektiriyor; her birinin yanında
> ne beklediği yazılı.

Ürün hazır: web uygulaması, mobil uygulama, çalışan bir API. Eksik olan, ürünü hiç duymamış bir
öğrencinin buraya nasıl geleceği. Bu plan önce mevcut pazarlama yüzeyindeki kırıkları kapatıyor,
sonra tekrarlanabilir bir trafik ve dönüşüm motoru kuruyor.

- **Hedef kitle:** Türkiye'de üniversite öğrencisi
- **Kanal önceliği:** arama + topluluk
- **Kapsam:** 5 faz, 30/60/90 gün

---

## 1. Durum tespiti

Aşağıdakiler `apps/web` kaynak kodundan doğrulandı, tahmin değil. İlk üçü ücretsiz trafik ve
paylaşım kaybettiriyor; plan bu yüzden onlarla başlıyor.

| Durum | Bulgu | Detay |
| --- | --- | --- |
| 🔴 Kırık | Header'daki "Özellikler" linki hiçbir yere gitmiyor | `public-header.tsx` `/#features` adresine gidiyor ama ana sayfada `id="features"` yok. Ziyaretçi tıklıyor, sayfa kıpırdamıyor. |
| 🔴 Kırık | Sosyal paylaşım görseli 404 veriyor | Metadata `/og-image.png` gösteriyor; `apps/web/public/` klasörü hiç yok. WhatsApp, X, LinkedIn'de link paylaşıldığında görsel çıkmıyor. |
| 🔴 Eksik | Hiçbir ölçüm yok | Sentry hata takibi var, ürün analitiği yok. Kaç kişi geliyor, kaçı kayıt oluyor, nerede düşüyor bilinmiyor. |
| 🟠 Yetersiz | Sitemap yalnızca 3 sayfa içeriyor | Ana sayfa, giriş, kayıt. `/about`, `/privacy`, `/terms`, `/tools/bill-splitter` dizine sunulmuyor. |
| 🟠 Yetersiz | Landing yeni tasarım dilinin dışında kaldı | Uygulama içi arayüz marka mavisine geçti; ana sayfa hâlâ eski jenerik düzende. Ürün görseli tek ve uzak bir Supabase URL'inden yükleniyor. |
| 🟠 Fırsat | Mobil uygulamadan sitede hiç bahsedilmiyor | Çalışan bir Expo uygulaması var ama landing yalnızca web'i anlatıyor. |
| 🟢 Güçlü yan | Hesap bölüştürücü aracı | Kayıt istemeyen, tek başına işe yarayan bir araç. Arama trafiği için doğru format — ama tek başına duruyor. |

---

## 2. Hedef ve ölçüm

İndirme ya da kayıt sayısı yanıltıcı: bütçe uygulamalarında kayıt olup hiç işlem girmeyen kullanıcı
normaldir. Tek bir kuzey yıldızı seç ve hunideki her adımı ona göre ölç.

> **Kuzey yıldızı:** ilk 7 gün içinde en az 5 işlem girmiş haftalık aktif kullanıcı sayısı.
> "Kaydoldu" ile "gerçekten kullanıyor" arasındaki farkı ayırt eden tek metrik.

| Huni adımı | Ölçüm | Başlangıç hedefi |
| --- | --- | --- |
| Ziyaret → kayıt | Landing görüntüleme, kayıt tamamlama | %4–6 |
| Kayıt → e-posta doğrulama | Doğrulanmış hesap oranı | %70+ |
| Doğrulama → kurulum | Onboarding tamamlama (bütçe + cüzdan) | %60+ |
| Kurulum → ilk işlem | İlk 24 saatte işlem giren oran | %50+ |
| 7. gün dönüş | Kayıttan 7 gün sonra tekrar açan | %25+ |

**Araç seçimi**

- **Plausible** veya **Umami** — çerezsiz, KVKK/GDPR dostu, çerez bandı gerektirmez.
- Alternatif: Vercel Analytics (deploy Vercel'deyse tek satır kurulum).
- Huni sorguları için Supabase üzerinde basit bir SQL view yeterli; üçüncü taraf gerekmez.

**İzlenecek olaylar**

- `signup_started` / `signup_completed`
- `onboarding_step` (adım kimliğiyle), `onboarding_skipped`
- `transaction_created` (ilk mi, kaçıncı mı)
- `tool_used` (hangi ücretsiz araç)

---

## 3. Faz 0 — Kırıkları kapat

**Süre: 1–2 gün**

- [x] **Dinamik OG görseli üret.** Statik PNG yerine `opengraph-image.tsx` ile Next'in
      `ImageResponse`'unu kullan: marka mavisi zemin, logo, tek cümle vaat. Her sayfa kendi
      görselini üretir, dosya bakımı olmaz.
      _Neden önce bu: paylaşılan her link şu an görselsiz gidiyor._
- [x] **Analitiği kur ve huni olaylarını gönder.** _(kod hazır; `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` girilince aktifleşir)_ Yukarıdaki dört olayı bağla. Faz 1'e geçmeden
      önce en az bir haftalık taban veri toplanmış olmalı — yoksa yeni landing'in işe yarayıp
      yaramadığı bilinemez.
- [x] **Kırık anchor'ı ve sitemap'i düzelt.** Özellikler bölümüne `id="features"` ekle; sitemap'i
      sayfaları otomatik toplayacak şekilde yaz, böylece yeni rehber ve araç sayfaları elle
      eklenmeyi beklemez.
- [x] **PWA manifesti ekle.** `app/manifest.ts` ile ad, ikonlar, tema rengi ve `standalone` modu.
      Öğrenciler mağazaya gitmeden "ana ekrana ekle" diyebilir.

---

## 4. Faz 1 — Landing'i yeniden yaz

**Süre: 3–5 gün**

Mevcut sayfa doğru şeyleri söylüyor ama herhangi bir bütçe uygulamasının söyleyeceği şekilde
söylüyor. Fark yaratan taraf ürünün içinde: yemekhane endeksi, harcanabilir bakiye, burs günü geri
sayımı. Bunlar başlıkta olmalı, altıncı özellik kartında değil.

- [x] **Hero: soyut vaat yerine somut soru.** "Öğrenci bütçeni yönet" herkesin cümlesi. Bunun
      yerine ürünün gerçekten cevapladığı soru: _"Ayın 20'sinde paran bitiyor mu?"_ — altında tek
      birincil buton ve gerçek ürün ekran görüntüsü (açık/koyu tema, yerel dosya, mockup değil).
- [x] **"Nasıl çalışır" — üç adım.** Kaydol → bütçeni gir → her harcamayı 5 saniyede kaydet.
      Sıra gerçek olduğu için numaralandırma burada anlamlı.
- [x] **Öğrenciye özel özellikleri öne çıkar.** Her biri kendi ekran görüntüsüyle: yemekhane
      endeksi ("bu para kaç öğün"), harcanabilir bakiye (rezerve edilmiş ödemeler düşülmüş), burs
      günü geri sayımı, banka ekstresi içe aktarma. Genel "raporlar/güvenlik" kartları alta iner.
- [x] **Mobil uygulama bölümü.** Telefon ekran görüntüsü + mağaza rozetleri (yayınlanana kadar
      "yakında, e-posta bırak" formu — aynı zamanda liste kurmanın en ucuz yolu).
- [x] **Dürüst sosyal kanıt.** Uydurma testimonial yok. Gerçek olan: açık kaynak olması (GitHub
      yıldızı), kullanıcı sayısı belli bir eşiği geçince sayaç, ilk kullanıcılardan birkaç gerçek
      yorum. Sayı küçükken "beta" çerçevesi dezavantajı avantaja çevirir.
- [x] **SSS'yi arama sorularıyla besle.** Mevcut 6 soru ürün merkezli. "Verilerim bankamla
      paylaşılıyor mu?", "KYK bursumu nasıl takip ederim?", "Ücretsiz kalacak mı?" gibi gerçek
      endişeler eklenmeli — FAQ schema ile arama sonuçlarında da yer kaplar.

---

## 5. Faz 2 — SEO motoru: araçlar ve rehberler

**Ritim: sürekli, haftada 1 içerik**

Bu planın en yüksek getirili parçası. Öğrenciler "bütçe uygulaması" aramaz; "KYK bursu ne zaman
yatar", "yurt mu ev mi ucuz", "ev arkadaşıyla fatura nasıl bölünür" arar. Her biri ayrı bir giriş
kapısı, her kapı ürüne çıkar.

### Ücretsiz araçlar (`/araclar`)

Kayıt istemeyen, tek işi olan sayfalar. Her araç sonunda "bunu her ay takip et" çağrısıyla ürüne
bağlanır.

- [x] Hesap bölüştürücü — `/araclar/hesap-bolustur`
- [x] KYK kredi geri ödeme hesaplayıcı — `/araclar/kyk-geri-odeme`
- [x] Yurt / ev maliyet karşılaştırma — `/araclar/yurt-mu-ev-mi`
- [x] Ev arkadaşı gider bölüştürme — `/araclar/ev-arkadasi-gider`
- [x] Aylık bütçe şablonu (CSV indirir) — `/araclar/butce-sablonu`

### Rehberler (`/rehber`)

Ayda 2–4 yazı yeter, ama her biri gerçek bir arama sorgusunu tam karşılamalı. Yayın ve güncelleme
tarihi görünsün; burs tutarları her yıl değişiyor.

- [x] KYK burs ve kredi ödeme takvimi
- [x] Üniversite öğrencisi aylık gider listesi
- [x] Öğrenci indirimleri
- [x] İlk kez evden ayrılanlar için bütçe kurulumu
- [x] Burs parasını ay sonuna yetiştirmek

### Diğer

- [ ] **Programatik şehir sayfaları.** _(bilinçli olarak beklemede: gerçek kira/ulaşım verisi
      olmadan bu sayfalar hem işe yaramaz hem güven kaybettirir. Veri kaynağı belirlenince şablon
      bir günlük iş.)_  `/ogrenci-yasam-maliyeti/[sehir]` — kira, ulaşım, yemek
      kalemleriyle 15–20 üniversite şehri. Tek şablon, çok sayfa; uzun kuyruk aramaları karşılar.
      Veri gerçek olmalı, yoksa hem işe yaramaz hem güven kaybettirir.
- [x] **Teknik SEO temizliği.** Breadcrumb ve Article schema, her sayfaya canonical, LCP için hero
      görselini yerel servis et, içerik sayfalarından ürün sayfalarına iç bağlantı.

---

## 6. Faz 3 — Dönüşümü artır

**Süre: 2–3 gün, veri geldikten sonra**

Trafik gelmeye başladığında kaybın nerede olduğu ölçümden görünecek. Muhtemel yerler ve hazır
çözümleri:

- [x] **Google ile giriş.** _(kod hazır; Supabase panelinden Google sağlayıcısı açılmalı)_ Supabase OAuth ile tek satırlık iş. E-posta + parola + doğrulama
      e-postası zinciri mobilde en çok terk edilen adım; Google girişi bunu tek dokunuşa indirir.
- [x] **Kayıtsız demo.** — `/demo` Örnek verilerle dolu bir `/demo` panosu. "Önce göreyim" diyen ziyaretçi
      kayıt formunda değil, ürünün içinde ikna olur. Demo içinde her aksiyon kayıt çağrısına bağlanır.
- [x] **İlk işleme kadar olan yolu kısalt.** Onboarding kuruldu; şimdi tamamlanma oranını ölç ve boş
      panoyu "ilk işlemini ekle" çağrısına çevir. Kurulumu bitirip hiç işlem girmeyen kullanıcı,
      kaybedilmiş kullanıcıdır.
- [x] **E-posta ile geri getirme.** _(kod hazır; `RESEND_API_KEY` + `CRON_SECRET` girilip günlük cron kurulmalı)_ Üç e-postalık kısa dizi: hoş geldin (kurulum bağlantısı), 3. gün
      (ilk işlem yoksa hatırlatma), burs günü hatırlatması (profildeki gelir tarihinden). Supabase +
      Resend ile basit bir cron yeter.

---

## 7. Faz 4 — Dağıtım: ilk 1000 kullanıcı

**Ritim: sürekli**

SEO'nun meyve vermesi 3–6 ay sürer. O süre boyunca trafik elle getirilir; bu kanallar aynı zamanda
ürünün kime hitap ettiğini öğrenmenin en hızlı yolu.

**Topluluk**

- Üniversite kulüpleri ve öğrenci konseyleri — tanıtım karşılığı ortak duyuru
- Ekşi Sözlük, Reddit (r/Turkey, üniversite alt forumları)
- KYK yurt WhatsApp / Telegram grupları
- Kampüs Instagram hesapları (itiraf/duyuru sayfaları)

**İçerik**

- TikTok / Reels: "burs yattı, 30 güne nasıl bölüyorum" formatı
- Ekran kaydı: 15 saniyede harcama ekleme
- Mikro etkileyiciler (10–50 bin takipçi öğrenci hesapları)
- Açık kaynak olması bir hikâye — geliştirici tarafında da anlatılabilir

**Yapılacaklar**

- [ ] **Mağaza yayını.** _(metinler hazır: `docs/store-listing.md`. Geliştirici hesabı, ikon/splash görselleri ve EAS derlemesi gerekiyor.)_ Mobil uygulama hazır. App Store ve Play Store listelemesi hem yeni bir
      keşif kanalı hem "gerçek uygulama" güveni sağlar. Mağaza açıklaması da SEO metnidir: yemekhane
      endeksi, burs takibi gibi aranan terimler geçmeli.
- [ ] **Davet mekanizması.** _(ürün özelliği; ev arkadaşı gider aracı bunun ilk adımı sayılabilir.)_ Ev arkadaşı gider bölüşme özelliği doğal olarak davete uygun: "bu
      hesabı arkadaşınla paylaş" bağlantısı, karşı taraf için hazır kurulmuş bir hesap. Zorlama
      referans kampanyasından daha iyi çalışır.

---

## 8. Etki / efor

Sınırlı zamanla çalışıyorsan sırayı bu tablo belirler: üstteki dört satır bir haftadan az sürer ve
en büyük farkı yaratır.

| İş | Etki | Efor | Faz |
| --- | --- | --- | --- |
| OG görseli üret | Yüksek | 2 saat | 0 |
| Analitik + huni olayları | Yüksek | 3 saat | 0 |
| Kırık anchor + sitemap | Orta | 1 saat | 0 |
| Google ile giriş | Yüksek | 3 saat | 3 |
| Landing yeniden yazımı | Yüksek | 3–5 gün | 1 |
| Araç koleksiyonu (araç başına) | Yüksek | 1 gün | 2 |
| Rehber yazıları (yazı başına) | Orta | 3–4 saat | 2 |
| Kayıtsız demo | Orta | 1–2 gün | 3 |
| Programatik şehir sayfaları | Orta | 2 gün + veri | 2 |
| Mağaza yayını | Orta | 2–3 gün | 4 |
| E-posta dizisi | Düşük–Orta | 1 gün | 3 |

---

## 9. Takvim: 30 / 60 / 90 gün

Her aşamanın sonunda tek bir soruya cevap verilebilmeli. Cevap yoksa ölçüm eksiktir; bir sonrakine
geçmeden önce o kapatılır.

### İlk 30 gün — Temeli kur, ölçmeye başla

Faz 0 tamamlanır, landing yeniden yazılır, ilk iki araç ve iki rehber yayınlanır. Google Search
Console'a site eklenir.

**Sorulacak soru:** huninin her adımında kaç kişi var?

### 31–60 gün — Dönüşümü sık, dağıtımı başlat

Google girişi, demo modu, e-posta dizisi. Topluluk kanallarında ilk paylaşımlar, mağaza başvurusu.
Haftada bir içerik ritmi oturur.

**Sorulacak soru:** gelen kullanıcıların kaçı ilk işlemini giriyor?

### 61–90 gün — Çalışanı büyüt

Search Console verisiyle hangi sorguların geldiği görülür; en çok trafik getiren araç veya rehber
formatı çoğaltılır. Programatik şehir sayfaları bu veriyle açılır.

**Sorulacak soru:** 7. gün dönüş oranı yükseliyor mu?
