# Hukuki Uyumluluk Rehberi

> **Bu belge hukuki tavsiye değildir.** Metinler ve kontrol listeleri, yürürlükteki mevzuat
> araştırılarak hazırlanmış taslaklardır. Yayına çıkmadan önce bir avukata gözden geçirtmen
> önerilir; özellikle veri sorumlusu sıfatının kimde olacağı ve yurt dışına aktarım güvencesi
> konularında.

Kapsanan mevzuat ve kurallar:

- **6698 sayılı KVKK** — aydınlatma (m.10), ilgili kişi hakları (m.11), başvuru (m.13), yurt dışına
  aktarım (m.9, 2024 değişikliği), VERBİS
- **6563 sayılı ETK** — bilgi verme yükümlülüğü (m.3), ticari elektronik ileti onayı (m.6), İYS
- **5651 sayılı Kanun** — içerik sağlayıcı tanıtıcı bilgi yükümlülüğü (m.3)
- **SPK mevzuatı** — yatırım tavsiyesi olmadığına dair uyarı
- **Apple App Store / Google Play** — gizlilik politikası, veri beyanı, hesap silme

---

## 1. Kodda tamamlananlar

| Alan | Nerede | Not |
| --- | --- | --- |
| KVKK Aydınlatma Metni | `/kvkk-aydinlatma` | m.10'daki beş unsur ayrı başlıklar hâlinde |
| Gizlilik Politikası | `/privacy` | Sade dille, mağaza beyanlarıyla uyumlu |
| Kullanım Şartları | `/terms` | Finansal sorumluluk reddi, yaş şartı, yetki maddesi |
| Çerez Politikası | `/cerez-politikasi` | Kullanılan çerezlerin tam listesi |
| KVKK Başvuru | `/kvkk-basvuru` | Tebliğdeki zorunlu unsurlar + 30 gün |
| İletişim / tanıtıcı bilgiler | `/iletisim` | 5651 m.3 ve 6563 m.3 |
| Hesap silme (web sayfası) | `/hesap-silme` | Play Store'un istediği web URL'i |
| Hesap silme (uygulama içi) | Profil → Verilerin ve hesabın | Yazarak onay, geri alınamaz |
| Hesap silme (mobil) | Daha fazla → Profil → Hesabımı sil | İki adımlı onay |
| Hesap silme (API) | `DELETE /api/me` | Servis rolü ile gerçek silme |
| Ayrı pazarlama izni | Kayıt formu | İşaretsiz gelir, `marketing_consent` olarak saklanır |
| Yasal linkler | Footer + mobil "Yasal" ekranı | Ana sayfadan erişilebilir |
| Yatırım tavsiyesi uyarısı | Footer + Kullanım Şartları | SPK yaklaşımına uygun |

**Silme gerçekten siler:** `auth.users` kaydı silindiğinde `profiles` ve ona bağlı tüm tablolar
`ON DELETE CASCADE` ile temizlenir; avatar dosyaları ayrıca silinir.

---

## 2. Yayına çıkmadan önce SENİN yapman gerekenler

### 2.1 Kimlik bilgilerini doldur — zorunlu

`apps/web/src/content/legal.ts` içindeki `FILL_IN` alanları:

- [ ] `address` — tebligata esas adres (en az ilçe/il)
- [ ] `email` — genel iletişim adresi
- [ ] `privacyEmail` — KVKK başvuruları için adres (aynı olabilir)

Bu alanlar dolana kadar her yasal sayfanın başında kırmızı bir uyarı görünür. 5651 m.3 kapsamında
tanıtıcı bilgi bulundurmamanın idari para cezası vardır.

### 2.2 Servis rolü anahtarını tanımla — zorunlu

Hesap silme, `SUPABASE_SERVICE_ROLE_KEY` olmadan çalışmaz (kullanıcıya "destek adresine yaz"
mesajı gösterir). Bu anahtar **yalnızca sunucuda** tanımlanmalı, asla `NEXT_PUBLIC_` ile
başlamamalı.

- [ ] Vercel ortam değişkenlerine `SUPABASE_SERVICE_ROLE_KEY` eklendi
- [ ] Silme akışı gerçek bir test hesabıyla denendi

### 2.3 Yurt dışına aktarım — KVKK m.9

Supabase projesi **eu-west-2 (Londra)** bölgesinde; Vercel, Sentry ve Resend ABD merkezli. Bunların
hepsi yurt dışına aktarım sayılır. 2024 değişikliği sonrası izlenecek yol:

- [ ] Supabase ile **Veri İşleme Sözleşmesi (DPA)** imzala (supabase.com/legal/dpa)
- [ ] Kullandığın diğer sağlayıcıların DPA'larını kabul et (Vercel, Sentry, Resend)
- [ ] Kurul'un yayımladığı **standart sözleşme** metnini imzala ve **imzadan itibaren 5 iş günü
      içinde** Kişisel Verileri Koruma Kurumu'na bildir
- [ ] Alternatif: aktarımı açık rızaya dayandırıyorsan, rızanın ayrı ve açık biçimde alındığından
      emin ol (bu yol pratikte kırılgandır, standart sözleşme tercih edilir)

### 2.4 VERBİS

Yıllık çalışan sayısı 50'den az **ve** yıllık mali bilanço toplamı eşiğin altında olan, ana
faaliyeti özel nitelikli veri işleme olmayan veri sorumluları kayıt yükümlülüğünden istisnadır.
UniCebim finansal veri işler ancak bu veriler KVKK m.6 anlamında **özel nitelikli değildir**.

- [ ] Durumunu güncel eşiklere göre teyit et; büyürsen kayıt yükümlülüğü doğar

### 2.5 İYS ve ticari elektronik ileti — pazarlama yapacaksan

Kayıt formundaki izin kutusu altyapıyı hazırlıyor ama **tek başına yeterli değil**:

- [ ] İleti Yönetim Sistemi'ne (İYS) hizmet sağlayıcı olarak kaydol
- [ ] Aldığın her izni **3 iş günü içinde** İYS'ye yükle
- [ ] Her tanıtım e-postasına ücretsiz "ret" (unsubscribe) bağlantısı koy
- [ ] Ret taleplerini 3 iş günü içinde işle

Hizmete ilişkin bildirimler (hesap doğrulama, ödeme/gelir günü hatırlatması) onay gerektirmez —
ancak bu iletilerin içinde tanıtım yapılamaz. Mevcut e-posta şablonları buna uygundur.

### 2.6 Apple App Store

- [ ] App Privacy (Nutrition Label) formunu doldur — bkz. aşağıdaki veri beyanı tablosu
- [ ] Gizlilik politikası URL'i: `https://unicebim.com/privacy`
- [ ] Hesap silme uygulama içinde çalışıyor (Profil → Hesabımı sil) ✅
- [ ] Destek URL'i: `https://unicebim.com/iletisim`
- [ ] İnceleme ekibi için test hesabı bilgisi ver

### 2.7 Google Play

- [ ] Data safety formunu doldur (aşağıdaki tabloyla tutarlı olmalı)
- [ ] "Delete Account URL" alanına `https://unicebim.com/hesap-silme` yaz — Play, bu URL'in
      gizlilik politikasında da geçmesini bekler ✅
- [ ] Uygulama içi silme yolu mevcut ✅
- [ ] Finans kategorisi ek beyanları varsa doldur

### 2.8 Mağaza veri beyanı (her iki mağaza için ortak tablo)

| Veri türü | Topluyor muyuz? | Amaç | Kullanıcıya bağlı mı? | Üçüncü tarafla paylaşım |
| --- | --- | --- | --- | --- |
| E-posta adresi | Evet | Hesap yönetimi, kimlik doğrulama | Evet | Hayır |
| Ad soyad (isteğe bağlı) | Evet | Uygulama içi kişiselleştirme | Evet | Hayır |
| Profil fotoğrafı (isteğe bağlı) | Evet | Uygulama işlevselliği | Evet | Hayır |
| Finansal bilgi (kullanıcı girişli işlemler) | Evet | Uygulamanın temel işlevi | Evet | Hayır |
| Çökme ve tanılama kayıtları | Evet (Sentry açıksa) | Hata giderme | Hayır | İşleyen sıfatıyla Sentry |
| Kullanım istatistikleri | Evet (Plausible açıksa) | Ürün analizi, kişi bazlı değil | Hayır | İşleyen sıfatıyla Plausible |
| Konum, rehber, fotoğraf galerisi, reklam kimliği | Hayır | — | — | — |

Her iki mağazada da **"veriler reklam amacıyla kullanılmıyor"** ve **"veriler satılmıyor"**
seçenekleri işaretlenmeli; şifreleme (aktarımda) ve silme talebi seçenekleri "evet" olmalı.

---

## 3. Devam eden yükümlülükler

- [ ] **Veri ihlali:** Bir ihlal öğrenildiğinde en kısa sürede (Kurul uygulamasında 72 saat)
      Kurul'a ve ilgili kişilere bildirim yapılmalı. Bir olay müdahale planı yaz.
- [ ] **Belge güncelliği:** Yeni bir üçüncü taraf hizmet eklendiğinde `PROCESSORS` listesi ve
      aydınlatma metni güncellenmeli.
- [ ] **Sürüm takibi:** `LEGAL_VERSION` alanını her esaslı değişiklikte artır; kullanıcıya
      bildirim yap.
- [ ] **Saklama:** Güvenlik ve hata kayıtlarının 90 günde silindiğinden emin ol (Sentry ve log
      saklama ayarları).
- [ ] **Yaş şartı:** Şartlar 18 yaş diyor. Kayıt akışında yaş beyanı istemiyoruz; ileride 18 altı
      kullanıcı hedeflenirse veli onayı mekanizması gerekir.

---

## 4. Bilinçli olarak yapılmayanlar

| Konu | Neden |
| --- | --- |
| Çerez onay banner'ı | Yalnızca zorunlu ve tercih çerezleri kullanılıyor; analitik çerezsiz. KVKK Çerez Rehberi'ne göre bu durumda açık rıza gerekmiyor. Reklam/takip çerezi eklenirse banner zorunlu hâle gelir. |
| Mesafeli satış sözleşmesi / ön bilgilendirme formu | Hizmet ücretsiz; satış işlemi yok. Ücretli plan eklenirse gerekir. |
| KEP adresi, MERSİS | Gerçek kişi veri sorumlusu için zorunlu değil. Şirketleşirsen gerekir. |
| Veri sorumlusu temsilcisi | Türkiye'de yerleşik veri sorumlusu olduğun için gerekmiyor. |

---

## 5. Kaynaklar

- [KVKK — Aydınlatma Yükümlülüğü](https://www.kvkk.gov.tr/Icerik/2033/Aydinlatma-Yukumlulugu-)
- [KVKK — İlgili Kişinin Hakları (m.11)](https://www.kvkk.gov.tr/Icerik/2036/Ilgili-Kisinin-Haklari)
- [KVKK — Yurt Dışına Aktarım](https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim)
- [KVKK — Kişisel Verilerin Yurt Dışına Aktarılması Rehberi](https://www.kvkk.gov.tr/Icerik/8142/Kisisel-Verilerin-Yurt-Disina-Aktarilmasi-Rehberi)
- [Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ](https://www.resmigazete.gov.tr/eskiler/2018/03/20180310-6.htm)
- [6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun](https://mevzuat.gov.tr/MevzuatMetin/1.5.6563.pdf)
- [Apple — App Privacy Details](https://developer.apple.com/app-store/app-privacy-details/)
- [Google Play — Hesap silme gereklilikleri](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Supabase — Data Processing Addendum](https://supabase.com/legal/dpa)
