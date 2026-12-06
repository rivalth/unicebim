import Link from "next/link";

import {
  Callout,
  LegalPage,
  LegalSection,
  List,
  OrderedList,
  P,
} from "@/components/legal/legal-page";
import { DATA_CONTROLLER } from "@/content/legal";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "Kullanım Şartları",
  description:
    "UniCebim kullanım şartları: hizmetin kapsamı, hesap kuralları, finansal sorumluluk reddi, fikri mülkiyet, sorumluluk sınırı ve uyuşmazlık çözümü.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Kullanım Şartları"
      description="Hizmeti kullanarak bu şartları kabul etmiş olursun. Kabul etmiyorsan hizmeti kullanma."
    >
      <LegalSection title="1. Taraflar ve kapsam">
        <P>
          Bu Kullanım Şartları, {DATA_CONTROLLER.name} ({DATA_CONTROLLER.legalForm}) tarafından
          sunulan UniCebim web uygulaması ve mobil uygulaması (&quot;Hizmet&quot;) ile hizmeti
          kullanan kişi (&quot;Kullanıcı&quot;, &quot;sen&quot;) arasındaki kullanım koşullarını
          düzenler. Hesap oluşturarak veya hizmeti kullanarak bu şartları ve{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            Gizlilik Politikası
          </Link>
          &apos;nı kabul etmiş sayılırsın.
        </P>
      </LegalSection>

      <LegalSection title="2. Hizmetin niteliği">
        <P>
          UniCebim, kendi girdiğin gelir ve giderleri kaydetmene, kategorilere ayırmana ve bunlar
          üzerinden özet/hesaplama görmene yarayan bir kişisel bütçe takip aracıdır. Hizmet
          ücretsizdir.
        </P>
        <List
          items={[
            "Bir banka, ödeme kuruluşu veya elektronik para kuruluşu değiliz.",
            "Para transferi yapmaz, ödeme almaz, hesap açmaz, kredi kullandırmayız.",
            "Bankana veya herhangi bir finansal kuruma bağlanmaz, senin adına işlem yapmayız.",
            "Verdiğimiz rakamlar, senin girdiğin veriler üzerinden yapılan aritmetik hesaplardır.",
          ]}
        />
      </LegalSection>

      <LegalSection title="3. Finansal sorumluluk reddi">
        <Callout title="Bu hizmet yatırım veya finansal danışmanlık değildir">
          <p className="mb-2">
            Hizmet kapsamında gösterilen harcanabilir bakiye, günlük harcama limiti, yemekhane
            endeksi, geri sayım, kategori analizleri ve hesaplayıcı araçların sonuçları yalnızca
            bilgilendirme amaçlıdır. Bunlar yatırım danışmanlığı, finansal danışmanlık, vergi veya
            hukuki tavsiye değildir ve öyle yorumlanmamalıdır.
          </p>
          <p>
            Yatırım danışmanlığı, yetkili kuruluşlarla imzalanacak sözleşme çerçevesinde sunulur.
            Buradaki genel nitelikli bilgiler mali durumun ile risk ve getiri tercihlerine uygun
            olmayabilir; yalnızca bu bilgilere dayanarak verilecek kararlar beklentilerine uygun
            sonuç doğurmayabilir.
          </p>
        </Callout>

        <P>
          Hesaplamalar girdiğin verilerin doğruluğuna bağlıdır. Eksik veya hatalı giriş yaparsan
          sonuçlar da hatalı olur. KYK geri ödeme hesaplayıcısı gibi araçlar tahmin üretir; resmî ve
          bağlayıcı tutarlar yalnızca ilgili kurumun (ör. e-Devlet, Gençlik ve Spor Bakanlığı)
          kayıtlarında yer alır. Finansal kararlarının sorumluluğu sana aittir.
        </P>
      </LegalSection>

      <LegalSection title="4. Hesap ve yaş şartı">
        <List
          items={[
            "Hesap oluşturmak için 18 yaşını doldurmuş olmalısın. 18 yaşından küçüksen hizmeti ancak veli veya vasinin onayıyla kullanabilirsin.",
            "Verdiğin bilgilerin doğru ve güncel olmasından sen sorumlusun.",
            "Hesabının güvenliği (parola gizliliği, cihaz güvenliği) senin sorumluluğundadır.",
            "Hesabını başkasıyla paylaşamaz, başkasının hesabını izinsiz kullanamazsın.",
            "Hesabında yetkisiz bir erişim fark edersen derhal bize bildirmelisin.",
          ]}
        />
      </LegalSection>

      <LegalSection title="5. Kabul edilmeyen kullanımlar">
        <List
          items={[
            "Hizmeti hukuka aykırı amaçlarla kullanmak",
            "Sistemin güvenliğini test etmeye, aşmaya veya bozmaya çalışmak",
            "Otomatik araçlarla aşırı istek göndererek hizmeti yavaşlatmak veya erişilemez kılmak",
            "Başkasının kişisel verilerini izinsiz girmek veya işlemek",
            "Hizmeti tersine mühendislik yoluyla kopyalamak veya izinsiz ticari biçimde yeniden sunmak",
          ]}
        />
        <P>
          Bu kurallara aykırılık hâlinde hesabın askıya alınabilir veya kapatılabilir. Ciddi
          ihlallerde yasal yollara başvurma hakkımız saklıdır.
        </P>
      </LegalSection>

      <LegalSection title="6. Kullanılabilirlik ve değişiklikler">
        <P>
          Hizmet &quot;olduğu gibi&quot; sunulur. Kesintisiz veya hatasız çalışacağını taahhüt
          etmeyiz; bakım, güncelleme veya altyapı kaynaklı kesintiler olabilir. Özellikleri
          değiştirme, ekleme veya kaldırma hakkımız saklıdır. Hizmetin tamamen sonlandırılması
          hâlinde, verilerini dışa aktarabilmen için makul bir süre önceden bilgilendirme yaparız.
        </P>
      </LegalSection>

      <LegalSection title="7. Veri yedekleme ve kayıp">
        <P>
          Verilerini düzenli olarak dışa aktarmanı öneririz (Raporlar → CSV/JSON). Teknik bir
          arızadan, üçüncü taraf altyapı hatasından veya senin hesabını silmenden kaynaklanan veri
          kayıplarından sorumlu değiliz.
        </P>
      </LegalSection>

      <LegalSection title="8. Fikri mülkiyet ve açık kaynak">
        <P>
          UniCebim&apos;in kaynak kodu MIT lisansı ile açık kaynak olarak yayımlanmaktadır; koda
          lisans şartları çerçevesinde erişebilir ve kullanabilirsin. Bununla birlikte
          &quot;UniCebim&quot; adı, logosu ve marka unsurları lisans kapsamında değildir; izinsiz
          kullanılamaz. Hizmete girdiğin veriler sana aittir; bize yalnızca hizmeti sunabilmek için
          gerekli olan sınırlı işleme yetkisini vermiş olursun.
        </P>
      </LegalSection>

      <LegalSection title="9. Sorumluluğun sınırı">
        <P>
          Yürürlükteki mevzuatın izin verdiği azami ölçüde; hizmetin kullanımından doğan dolaylı
          zararlar, kâr kaybı, veri kaybı ve finansal kararlarının sonuçları bakımından sorumluluk
          kabul edilmez. Bu sınırlama, kasıt veya ağır ihmalden kaynaklanan zararlar ile tüketici
          mevzuatının emredici hükümlerini etkilemez.
        </P>
      </LegalSection>

      <LegalSection title="10. Ticari elektronik iletiler">
        <P>
          Hizmetin işleyişine ilişkin bildirimler (hesap doğrulama, güvenlik uyarısı, ödeme ve gelir
          günü hatırlatmaları) hizmetin bir parçasıdır ve ayrı onay gerektirmez. Tanıtım içeren
          ticari elektronik iletiler ise yalnızca ayrıca onay vermen hâlinde gönderilir; bu onayı
          her iletideki bağlantıdan veya {DATA_CONTROLLER.email} adresine yazarak ücretsiz olarak
          geri alabilirsin.
        </P>
      </LegalSection>

      <LegalSection title="11. Hesabın kapatılması">
        <P>
          Hesabını dilediğin an, sebep göstermeksizin silebilirsin (Profil → Hesabı sil veya{" "}
          <Link href="/hesap-silme" className="underline underline-offset-4">
            hesap silme sayfası
          </Link>
          ). Silme işlemi geri alınamaz.
        </P>
      </LegalSection>

      <LegalSection title="12. Şartlardaki değişiklikler">
        <P>
          Bu şartlar güncellenebilir. Esaslı değişikliklerde uygulama içinde veya e-posta ile
          bilgilendirme yapılır; değişiklik sonrası hizmeti kullanmaya devam etmen güncel şartları
          kabul ettiğin anlamına gelir.
        </P>
      </LegalSection>

      <LegalSection title="13. Uygulanacak hukuk ve uyuşmazlık">
        <P>
          Bu şartlara Türkiye Cumhuriyeti hukuku uygulanır. Uyuşmazlıklarda, tüketici mevzuatının
          öngördüğü hâllerde tüketicinin yerleşim yerindeki Tüketici Hakem Heyetleri ve Tüketici
          Mahkemeleri; diğer hâllerde {DATA_CONTROLLER.address} yerleşim yerindeki mahkemeler ve
          icra daireleri yetkilidir.
        </P>
      </LegalSection>

      <LegalSection title="14. İletişim">
        <OrderedList
          items={[
            <>Genel sorular: {DATA_CONTROLLER.email}</>,
            <>Kişisel verilerle ilgili talepler: {DATA_CONTROLLER.privacyEmail}</>,
            <>
              Tanıtıcı bilgiler ve adres:{" "}
              <Link href="/iletisim" className="underline underline-offset-4">
                iletişim sayfası
              </Link>
            </>,
          ]}
        />
      </LegalSection>
    </LegalPage>
  );
}
