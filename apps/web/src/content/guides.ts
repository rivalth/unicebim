/**
 * Guides are stored as structured data rather than MDX: one renderer, one look,
 * and every article automatically gets the same schema.org markup, table of
 * contents and call to action.
 *
 * Rule for writing them: anything that changes year to year (amounts, dates,
 * discount lists) is written as "check the official source", never as a number
 * we would have to remember to update.
 */

export type GuideBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "ordered"; items: string[] }
  | { type: "callout"; title: string; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

export type Guide = {
  slug: string;
  title: string;
  /** Meta description and index card copy. */
  summary: string;
  /** ISO date — shown to the reader and used in Article schema. */
  updated: string;
  readingMinutes: number;
  /** Rendered as the article's lead paragraph. */
  lede: string;
  blocks: GuideBlock[];
  /** Slugs of related tools, linked at the end of the article. */
  relatedTools?: string[];
};

export const GUIDES: Guide[] = [
  {
    slug: "kyk-burs-kredi-odeme-takvimi",
    title: "KYK burs ve kredi ödemeleri: takvim nasıl işler?",
    summary:
      "KYK burs ve öğrenim kredisi ödemelerinin hangi mantıkla, ayın hangi günlerinde yattığını ve parayı aya nasıl yayacağını anlatır.",
    updated: "2026-08-15",
    readingMinutes: 4,
    lede:
      "Burs ve kredi ödemeleri her ay aynı mantıkla yapılır: ödeme günü kimlik numaranın son hanesine göre belirlenir. Bu yüzden paranın ne zaman geleceği tahmin edilebilir — asıl mesele geldikten sonra ne olduğu.",
    blocks: [
      { type: "heading", text: "Ödeme günü nasıl belirleniyor?" },
      {
        type: "paragraph",
        text: "Gençlik ve Spor Bakanlığı ödemeleri tek günde değil, birkaç güne yayarak yapar. Sıralama TC kimlik numarasının son hanesine göre işler: son hanesi küçük olanların ödemesi ayın ilk günlerinde, büyük olanlarınki sonraki günlerde hesaba geçer. Yani her ay aynı gün ödeme alırsın; ilk ay hangi güne denk geldiyse takip eden aylarda da o gün civarındadır.",
      },
      {
        type: "callout",
        title: "Tutarlar her yıl değişir",
        text: "Burs ve kredi tutarları her öğretim yılı yeniden belirlenir. Güncel tutar ve ödeme takvimi için tek doğru kaynak gsb.gov.tr ve e-Devlet'teki KYK ekranıdır. Buradaki yöntem aynı kalır, rakamı oradan al.",
      },
      { type: "heading", text: "Burs ile kredi arasındaki fark" },
      {
        type: "list",
        items: [
          "Burs geri ödenmez; başarı ve ihtiyaç kriterlerine göre verilir.",
          "Öğrenim kredisi geri ödenir. Mezuniyetten sonra iki yıllık ödemesiz dönem işler, ardından taksitler başlar.",
          "Her ikisi de aynı takvimle, aynı yöntemle ödenir. Fark, ileride borç çıkıp çıkmayacağıdır.",
        ],
      },
      { type: "heading", text: "Parayı 30 güne yaymanın pratik yolu" },
      {
        type: "ordered",
        items: [
          "Para yattığı gün önce sabit giderleri ayır: kira/yurt, ulaşım kartı, telefon, abonelikler.",
          "Kalan tutarı ay sonuna kalan gün sayısına böl — günlük harcama sınırın budur.",
          "Bu sınırı gün içinde takip et. Bir gün aşarsan ertesi gün otomatik olarak daralır; ayın 20'sinde sürprizle karşılaşmazsın.",
        ],
      },
      {
        type: "paragraph",
        text: "unicebim bu üç adımı senin yerine yapar: sabit giderleri ve yaklaşan ödemeleri bakiyeden düşer, kalanı kalan güne böler ve panoda \"bugün harcayabileceğin tutar\" olarak gösterir. Bir sonraki ödeme gününü girdiğinde geri sayımı da takip eder.",
      },
    ],
    relatedTools: ["butce-sablonu", "kyk-geri-odeme"],
  },

  {
    slug: "universite-ogrencisi-aylik-gider-listesi",
    title: "Üniversite öğrencisinin aylık gider listesi",
    summary:
      "Bir öğrencinin ayda hangi kalemlere para ödediğini eksiksiz bir listeyle çıkarır; unutulan giderleri ve bütçe dağılımı önerisini içerir.",
    updated: "2026-08-15",
    readingMinutes: 5,
    lede:
      "Bütçe tutturamamanın en sık sebebi harcama fazlalığı değil, listede olmayan kalemler. Aşağıdaki liste, ay içinde para çıkan her yeri kategorileriyle birlikte toparlıyor.",
    blocks: [
      { type: "heading", text: "Sabit giderler: her ay aynı, unutulması zor" },
      {
        type: "list",
        items: [
          "Kira veya yurt ücreti",
          "Aidat, elektrik, su, doğal gaz, internet",
          "Telefon hattı",
          "Ulaşım kartı veya aylık abonman",
          "Dijital abonelikler: müzik, dizi, bulut depolama, oyun",
        ],
      },
      { type: "heading", text: "Değişken giderler: asıl kontrol burada" },
      {
        type: "list",
        items: [
          "Market alışverişi ve yemek (yemekhane, kafeterya, dışarıda yemek)",
          "Kahve ve atıştırmalık — küçük görünür, ay sonunda büyük çıkar",
          "Sosyal hayat: sinema, konser, dışarı çıkma",
          "Kişisel bakım, kıyafet",
          "Şehir içi ek ulaşım, şehirlerarası eve gidiş-geliş",
        ],
      },
      { type: "heading", text: "Dönemsel giderler: aylık değil ama kaçınılmaz" },
      {
        type: "paragraph",
        text: "Bu kalemler her ay çıkmadığı için bütçeden düşülmez, sonra da sürpriz olur. Doğru yöntem, yıllık tutarı 12'ye bölüp her ay kenara ayırmaktır.",
      },
      {
        type: "list",
        items: [
          "Kitap, kırtasiye, fotokopi ve ders materyalleri",
          "Sınav ve sertifika ücretleri",
          "Ev eşyası, tadilat, taşınma masrafı",
          "Sağlık: gözlük, diş, ilaç",
          "Doğum günleri ve hediyeler",
        ],
      },
      { type: "heading", text: "Bütçeyi nasıl dağıtmalı?" },
      {
        type: "paragraph",
        text: "Kesin bir formül yok, ama bir başlangıç noktası işi kolaylaştırır. Aşağıdaki dağılım, barınma masrafı olan bir öğrenci için makul bir çerçevedir; kendi rakamlarına göre kaydır.",
      },
      {
        type: "table",
        head: ["Kalem", "Gelirin payı", "Not"],
        rows: [
          ["Barınma (kira/yurt + fatura)", "%35–45", "En büyük kalem; şehir farkı burada ortaya çıkar"],
          ["Beslenme", "%20–25", "Yemekhane kullanımı bu oranı ciddi düşürür"],
          ["Ulaşım", "%5–10", "Aylık abonman genelde tek tek bilet almaktan ucuzdur"],
          ["Sosyal ve keyfi", "%10–15", "Kısmak yerine sınır koymak daha sürdürülebilir"],
          ["Dönemsel için kenara", "%5–10", "Kitap, sınav, sağlık gibi ani çıkanlar buradan karşılanır"],
        ],
      },
      {
        type: "callout",
        title: "Listeyi bir kez kur, her ay tekrar kurma",
        text: "Sabit giderleri bir kez uygulamaya girdiğinde her ay otomatik hesaba katılır; sen yalnızca değişken harcamaları kaydedersin. Ayda beş dakikalık iş kalır.",
      },
    ],
    relatedTools: ["butce-sablonu", "yurt-mu-ev-mi"],
  },

  {
    slug: "ogrenci-indirimleri",
    title: "Öğrenci indirimleri: nerede, nasıl kullanılır?",
    summary:
      "Ulaşımdan yazılıma, müzelerden dijital aboneliklere kadar öğrenci belgesiyle alınabilecek indirimlerin kategorik listesi.",
    updated: "2026-08-15",
    readingMinutes: 4,
    lede:
      "Öğrenci indirimi çoğu yerde var ama sorulmadığı için uygulanmıyor. Aşağıdaki kategorilerde indirim istemek neredeyse her zaman işe yarar; gereken tek şey öğrenci belgesi veya öğrenci kimliği.",
    blocks: [
      { type: "heading", text: "Ulaşım" },
      {
        type: "list",
        items: [
          "Şehir içi toplu taşımada öğrenci kartı — en yüksek tasarruf kalemi, ilk hafta içinde çıkart.",
          "TCDD ve otobüs firmalarında öğrenci tarifesi; bilet alırken belge sorulur.",
          "Havayolu firmalarının gençlik/öğrenci tarifeleri (genelde yaş sınırı vardır).",
        ],
      },
      { type: "heading", text: "Yazılım ve dijital" },
      {
        type: "list",
        items: [
          "Müzik ve dizi aboneliklerinin öğrenci paketleri — genelde yarı fiyat.",
          "Tasarım, ofis ve geliştirici araçlarının eğitim lisansları; üniversite e-posta adresi yeterli olur.",
          "Bulut depolama ve not tutma uygulamalarının öğrenci planları.",
        ],
      },
      { type: "heading", text: "Kültür ve günlük hayat" },
      {
        type: "list",
        items: [
          "Müze ve ören yerlerinde öğrenci bileti; Müzekart öğrenci sürümü.",
          "Sinema ve tiyatroda öğrenci seansları — hafta içi gündüz en ucuzudur.",
          "Kampüs çevresindeki kafe, kırtasiye ve spor salonlarında öğrenci fiyatı; sormak yeterli.",
          "Bazı bankaların öğrenci hesapları: kart aidatı ve havale ücreti alınmaz.",
        ],
      },
      {
        type: "callout",
        title: "Kampanyalar değişir, yöntem değişmez",
        text: "Buradaki listeler kategori düzeyinde tutuldu, çünkü tek tek markalar ve oranlar sürekli değişiyor. Alışverişten önce \"öğrenci indiriminiz var mı?\" diye sormak, güncel liste aramaktan daha hızlı sonuç verir.",
      },
      { type: "heading", text: "İndirimi tasarrufa çevirmek" },
      {
        type: "paragraph",
        text: "İndirim tek başına para biriktirmez; farkı görmek biriktirir. Abonelik ve ulaşım gibi tekrar eden kalemleri uygulamada sabit gider olarak takip edersen, öğrenci tarifesine geçtiğinde aylık yükünün ne kadar düştüğünü doğrudan görürsün.",
      },
    ],
    relatedTools: ["butce-sablonu"],
  },

  {
    slug: "ilk-kez-evden-ayrilanlar-icin-butce",
    title: "İlk kez evden ayrılanlar için bütçe kurulumu",
    summary:
      "Üniversite için ilk kez evden ayrılırken kurulması gereken bütçenin adım adım rehberi: başlangıç masrafları, ilk ay ve alışkanlığa dönüştürme.",
    updated: "2026-08-15",
    readingMinutes: 6,
    lede:
      "İlk ay her zaman en pahalı aydır ve bunun sebebi savurganlık değil, bir kerelik kurulum masraflarıdır. Bunları ayrı tutmazsan \"benim harcamam çok fazla\" gibi yanlış bir sonuca varırsın.",
    blocks: [
      { type: "heading", text: "1. Başlangıç masraflarını ayrı yaz" },
      {
        type: "paragraph",
        text: "Depozito, komisyon, ilk ay peşin kira, beyaz eşya, mutfak eşyası, nevresim, temizlik malzemesi. Bunlar aylık bütçenin parçası değil; bir kerelik kurulum bütçesidir. Ayrı yazıldığında ikinci ayın neden çok daha ucuz olduğu net görünür.",
      },
      { type: "heading", text: "2. Sabit giderleri sabitle" },
      {
        type: "list",
        items: [
          "Kira ve aidatın ödeme gününü not et.",
          "Elektrik, su, doğal gaz, internet aboneliklerini kendi adına aç; ortalama tutarları ilk üç ayda oturur.",
          "Ulaşım kartını öğrenci tarifesine geçir.",
          "Telefon paketini gerçek kullanımına göre seç; kullanmadığın GB için ödeme yapma.",
        ],
      },
      { type: "heading", text: "3. İlk ay her harcamayı kaydet" },
      {
        type: "paragraph",
        text: "Hedef kısıtlamak değil, kendi gerçek rakamlarını öğrenmek. Market ne kadar tutuyor, kaç kere dışarıda yiyorsun, ulaşıma ne gidiyor — bir ay sonunda bunlar tahminden veriye dönüşür. İkinci ayın bütçesi artık gerçek rakamlar üzerine kurulur.",
      },
      { type: "heading", text: "4. Acil durum tamponu kur" },
      {
        type: "paragraph",
        text: "Bir aylık sabit giderin kadar dokunulmaz bir tutar hedefle. Bir kerede biriktirmek zorunda değilsin; her ay küçük bir pay ayır. Bu tampon, bozulan bir telefonun ya da beklenmedik bir sınav ücretinin ayı batırmasını engeller.",
      },
      {
        type: "callout",
        title: "En sık yapılan hata",
        text: "Ayın başında \"bu ay idareli olacağım\" demek ama harcamayı takip etmemek. Niyet ölçmez; kayıt ölçer. Günde iki dakika harcama girmek, ay sonunda parasız kalmamanın en ucuz yolu.",
      },
      { type: "heading", text: "5. Alışkanlığa dönüştür" },
      {
        type: "ordered",
        items: [
          "Harcamayı yaptığın anda kaydet — akşama bırakınca unutuluyor.",
          "Haftada bir, beş dakikalık kontrol: hangi kategori beklediğinden yüksek?",
          "Ay sonunda gelir ve gideri karşılaştır, bir sonraki ayın hedefini buna göre güncelle.",
        ],
      },
    ],
    relatedTools: ["yurt-mu-ev-mi", "butce-sablonu", "ev-arkadasi-gider"],
  },

  {
    slug: "burs-parasini-ay-sonuna-yetistirmek",
    title: "Burs parasını ay sonuna yetiştirmenin yolu",
    summary:
      "Ayın 20'sinde para bitmesinin sebebini ve günlük harcanabilir limit yöntemiyle bunu nasıl çözeceğini anlatır.",
    updated: "2026-08-15",
    readingMinutes: 4,
    lede:
      "Para ayın ortasında bitiyorsa sorun genelde toplam tutar değil, dağılım. Ayın ilk haftasında harcanan oran, kalan üç haftayı belirliyor.",
    blocks: [
      { type: "heading", text: "Neden hep ayın 20'si?" },
      {
        type: "paragraph",
        text: "Para hesaba geçtiğinde bakiye yüksek görünür ve harcama kararları bu yüksek rakama göre verilir. Oysa o rakamın büyük kısmı zaten söz verilmiştir: kira, faturalar, ulaşım. İlk hafta bu \"söz verilmiş\" parayı da harcanabilir sanmak, ayın ikinci yarısını sıkıştırır.",
      },
      { type: "heading", text: "Çözüm: harcanabilir bakiye" },
      {
        type: "ordered",
        items: [
          "Bakiyeden yaklaşan tüm ödemeleri düş (kira, fatura, taksit, abonelik).",
          "Kalan tutar gerçek harcanabilir bakiyendir — ekranda gördüğün rakam değil.",
          "Bunu ay sonuna kalan gün sayısına böl. Çıkan rakam bugünün sınırı.",
          "Bugün sınırın altında kalırsan fark yarına eklenir; aşarsan yarın daralır.",
        ],
      },
      {
        type: "callout",
        title: "Rakamı somutlaştır",
        text: "\"Günde 180 lira\" soyut kalıyorsa öğün cinsinden düşün: yemekhane fiyatına bölündüğünde bu para kaç öğün ediyor? Alım gücünü öğün olarak görmek, harcama kararını anında değiştirir.",
      },
      { type: "heading", text: "Ayı kurtaran üç küçük alışkanlık" },
      {
        type: "list",
        items: [
          "Ödeme günü sabit giderleri hemen ayır; kalanla yaşa.",
          "Küçük ve sık harcamaları (kahve, atıştırmalık) ayrı bir kategori olarak takip et — toplamı görünce karar kendiliğinden değişir.",
          "Ay ortasında bir kez dur ve kalan güne bak: kalan para, kalan güne bölündüğünde makul mü?",
        ],
      },
      {
        type: "paragraph",
        text: "unicebim'de bu hesap otomatik yapılır: yaklaşan ödemeler bakiyeden düşülür, kalan tutar kalan güne bölünür ve panoda günlük limit olarak görünür. Yemek fiyatını girdiysen aynı rakamı öğün cinsinden de gösterir.",
      },
    ],
    relatedTools: ["butce-sablonu", "hesap-bolustur"],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}
