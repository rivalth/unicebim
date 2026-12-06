# Mağaza Listeleme Metinleri

App Store ve Google Play başvurusunda kullanılacak hazır metinler. Mağaza açıklaması aynı zamanda
bir SEO metnidir: mağaza içi arama, aranan terimlerle eşleşir. Bu yüzden "yemekhane endeksi", "burs
takibi", "öğrenci bütçe" gibi ifadeler bilinçli olarak geçiyor.

---

## Uygulama adı

**UniCebim — Öğrenci Bütçe Takibi**

Karakter sınırı olan yerlerde: `UniCebim: Öğrenci Bütçe`

## Alt başlık (App Store, 30 karakter)

`Bugün ne kadar harcayabilirsin?`

## Kısa açıklama (Google Play, 80 karakter)

`Bursunu ay sonuna yetiştir. Günlük harcama limitini gösteren öğrenci bütçe uygulaması.`

---

## Uzun açıklama

```
Ayın 20'sinde paran bitiyor mu?

UniCebim, üniversite öğrencileri için tasarlanmış ücretsiz bir bütçe ve harcama
takip uygulamasıdır. Hesabındaki tüm parayı değil, kira ve faturaları düştükten
sonra GERÇEKTEN harcayabileceğin tutarı gösterir.

NELER YAPABİLİRSİN

• Harcanabilir bakiye — yaklaşan ödemeler rezerve edilir, kalan tutar senindir
• Günlük harcama limiti — kalan paran, kalan güne bölünür
• Yemekhane endeksi — bakiyen kaç öğün yemek eder, lira yerine öğün olarak gör
• Burs günü geri sayımı — bir sonraki bursa/harçlığa kaç gün kaldığını takip et
• Cüzdanlar — nakit, banka ve kartı ayrı ayrı yönet, aralarında transfer yap
• Sabit giderler ve abonelikler — kira, ulaşım, dijital abonelikler tek yerde
• Yaklaşan ödemeler — vadesi gelenleri kaçırma
• Kategori analizi — paranın nereye gittiğini grafikle gör
• Raporlar — dönem seç, özet çıkar, CSV veya JSON olarak dışa aktar

NEDEN ÖĞRENCİLERE ÖZEL?

Genel bütçe uygulamaları maaşlı çalışanlara göre tasarlanır. UniCebim, ayda bir
kez gelen bursla 30 gün geçirmeye çalışan bir öğrencinin sorularını cevaplar:
Bu para kaç öğün eder? Bugün ne kadar harcayabilirim? Kira çıktıktan sonra ne
kalıyor?

GİZLİLİK

• Bankana bağlanmaz. Hesap bilgisi, şifre veya açık bankacılık izni istemez.
• Verilerin yalnızca sana açıktır (Row Level Security).
• Reklam yok, veri satışı yok.
• Verilerini istediğin an dışa aktarabilirsin.

TAMAMEN ÜCRETSİZ

Gizli ücret, deneme süresi veya ücretli plan yok. Kaynak kodu açıktır.

Web sürümü: unicebim.com
```

---

## Anahtar kelimeler (App Store, 100 karakter)

```
öğrenci,bütçe,harcama,burs,kyk,gider,takip,tasarruf,para,üniversite,cüzdan,fatura
```

## Kategori

- **Birincil:** Finans
- **İkincil:** Verimlilik (Play), Eğitim (App Store alternatif)

## Yaş sınırı

4+ / Herkes — uygulama finansal içerik barındırır ama kısıtlayıcı içeriği yoktur.

---

## Ekran görüntüsü planı (6 adet, sırayla)

Her görselin üstünde tek satır başlık olsun; ekran görüntüsü tek başına anlatmaz.

| # | Ekran | Üst başlık |
| --- | --- | --- |
| 1 | Pano — harcanabilir bakiye | "Bugün ne kadar harcayabilirsin?" |
| 2 | Pano — günlük limit + yemekhane endeksi | "Bu para kaç öğün eder?" |
| 3 | İşlem ekleme sayfası | "Harcamayı 30 saniyede kaydet" |
| 4 | İşlem listesi + kategori filtreleri | "Paran nereye gitti, gör" |
| 5 | Cüzdanlar | "Nakit, banka, kart — hepsi bir arada" |
| 6 | Yaklaşan ödemeler | "Kira ve faturalar seni şaşırtmasın" |

Koyu tema ile çekilsin: marka mavisi koyu zeminde daha güçlü duruyor.

---

## Yayın öncesi kontrol listesi

- [ ] `apps/mobile/app.json` içindeki `version` ve `ios.buildNumber` / `android.versionCode` güncel
- [ ] Uygulama ikonu ve splash görseli eklendi (`icon`, `splash` alanları)
- [ ] Gizlilik politikası URL'i: `unicebim.com/privacy`
- [ ] Destek URL'i: GitHub issues veya iletişim e-postası
- [ ] App Store gizlilik formu: "Veri toplanmıyor" değil — hesap bilgisi ve kullanıcı içeriği
      toplanıyor, üçüncü tarafla paylaşılmıyor olarak işaretle
- [ ] EAS Build ile production derleme alındı ve gerçek cihazda test edildi
- [ ] Test hesabı bilgileri inceleme ekibine sağlandı (App Store zorunlu)
