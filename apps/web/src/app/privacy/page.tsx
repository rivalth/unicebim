import Link from "next/link";

import {
  Callout,
  LegalPage,
  LegalSection,
  LegalSubsection,
  LegalTable,
  List,
  P,
} from "@/components/legal/legal-page";
import { DATA_CONTROLLER, PROCESSORS } from "@/content/legal";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "Gizlilik Politikası",
  description:
    "UniCebim gizlilik politikası: hangi verileri topluyoruz, neden topluyoruz, kimlerle paylaşıyoruz, ne kadar saklıyoruz ve hesabını nasıl silersin.",
  path: "/privacy",
});

/**
 * Plain-language companion to the KVKK disclosure. Also carries what the app
 * stores require: what is collected, whether it is shared, and how an account
 * (and its data) is deleted.
 */
export default function PrivacyPage() {
  return (
    <LegalPage
      title="Gizlilik Politikası"
      description="Kısaca: verilerini satmıyoruz, reklam için paylaşmıyoruz, bankana bağlanmıyoruz. Uzun hâli aşağıda."
    >
      <LegalSection title="Özet">
        <List
          items={[
            "Bankana bağlanmayız. Hesap numarası, kart bilgisi veya bankacılık şifresi istemeyiz.",
            "Kayıtlarını yalnızca sen görürsün; veritabanı satır bazında hesabına kilitlidir.",
            "Verilerini satmıyor, reklam amacıyla üçüncü taraflarla paylaşmıyoruz.",
            "Hesabını istediğin an silebilirsin; kayıtların kalıcı olarak silinir.",
            "Verilerini dilediğin an CSV veya JSON olarak dışa aktarabilirsin.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Kim sorumlu?">
        <P>
          Bu hizmet {DATA_CONTROLLER.name} tarafından sunulmaktadır ({DATA_CONTROLLER.legalForm}).
          İletişim: {DATA_CONTROLLER.email} · Gizlilikle ilgili talepler:{" "}
          {DATA_CONTROLLER.privacyEmail}. KVKK kapsamındaki resmî bildirim için{" "}
          <Link href="/kvkk-aydinlatma" className="underline underline-offset-4">
            aydınlatma metnine
          </Link>{" "}
          bakabilirsin.
        </P>
      </LegalSection>

      <LegalSection title="Hangi verileri topluyoruz?">
        <LegalSubsection title="Senin girdiklerin">
          <List
            items={[
              "Hesap bilgileri: e-posta adresi, parola (şifrelenmiş biçimde saklanır, biz göremeyiz), isteğe bağlı ad soyad ve profil fotoğrafı",
              "Bütçe verileri: gelir ve gider kayıtları, kategoriler, tarihler, açıklamalar",
              "Cüzdanlar, sabit giderler, abonelikler ve yaklaşan ödemeler",
              "Ayarlar: aylık bütçe hedefi, yemek fiyatı, sonraki gelir tarihi",
            ]}
          />
        </LegalSubsection>

        <LegalSubsection title="Otomatik toplananlar">
          <List
            items={[
              "Oturum ve güvenlik kayıtları (giriş zamanı, IP adresi, istek sınırlama kayıtları)",
              "Hata ve çökme kayıtları (hangi ekranda ne hata oluştu, cihaz/tarayıcı türü)",
              "Sayfa görüntüleme istatistikleri — çerezsiz ve kişi bazlı olmayan biçimde",
            ]}
          />
        </LegalSubsection>

        <LegalSubsection title="Toplamadıklarımız">
          <List
            items={[
              "Banka hesap bilgisi, kart numarası, bankacılık şifresi veya açık bankacılık izni",
              "Konum verisi",
              "Rehber, fotoğraf galerisi veya cihazındaki diğer dosyalar",
              "Reklam kimliği ve reklam amaçlı takip verisi",
            ]}
          />
        </LegalSubsection>
      </LegalSection>

      <LegalSection title="Banka ekstresi yüklersen ne olur?">
        <P>
          İçe aktarma özelliğinde yüklediğin dosya sunucuda işlenir, işlemler ekranda önizleme
          olarak gösterilir ve yalnızca onayladıkların hesabına kaydedilir. Dosyanın kendisi
          işlemden sonra saklanmaz. Yüklemeden önce dosyadan gereksiz sütunları silmen tavsiye
          edilir.
        </P>
      </LegalSection>

      <LegalSection title="Verileri kimlerle paylaşıyoruz?">
        <P>
          Kimseyle satmıyoruz. Yalnızca hizmeti çalıştıran altyapı sağlayıcıları verileri bizim
          adımıza işler:
        </P>
        <LegalTable
          head={["Sağlayıcı", "Ne için", "Nerede"]}
          rows={PROCESSORS.map((processor) => [
            <a
              key={processor.name}
              href={processor.privacyUrl}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4"
            >
              {processor.name}
            </a>,
            processor.purpose,
            processor.location,
          ])}
        />
        <P>
          Bunların dışında, yalnızca yasal zorunluluk hâlinde yetkili kurumlarla, talebin kapsamıyla
          sınırlı olarak paylaşım yapılır.
        </P>
      </LegalSection>

      <LegalSection title="Verilerin nerede tutuluyor?">
        <P>
          Veritabanı Birleşik Krallık (Londra) bölgesinde çalışıyor; bazı destek hizmetleri ABD ve
          Avrupa Birliği&apos;nde bulunuyor. Türkiye dışına yapılan bu aktarımlar KVKK m.9
          kapsamındadır ve uygun güvencelerle yürütülür.
        </P>
      </LegalSection>

      <LegalSection title="Güvenlik">
        <List
          items={[
            "Tüm trafik HTTPS ile şifrelenir; veriler sunucuda şifreli olarak saklanır.",
            "Veritabanında satır düzeyi güvenlik (RLS) uygulanır: bir kullanıcının sorgusu başkasının satırlarına erişemez.",
            "Parolalar geri döndürülemez biçimde özetlenerek saklanır; kimse göremez.",
            "Mobil uygulamada oturum bilgisi cihazın güvenli saklama alanında (keychain/keystore) tutulur.",
            "Yazma işlemlerinde hız sınırlama ve aynı kaynak (CSRF) kontrolleri uygulanır.",
          ]}
        />
        <P>
          Hiçbir sistem %100 güvenli değildir. Bir güvenlik açığı fark edersen{" "}
          {DATA_CONTROLLER.privacyEmail} adresine bildir; en kısa sürede dönüş yaparız.
        </P>
      </LegalSection>

      <LegalSection title="Ne kadar saklıyoruz?">
        <LegalTable
          head={["Veri", "Saklama süresi"]}
          rows={[
            ["Hesap ve bütçe kayıtları", "Hesabın açık olduğu sürece"],
            ["Silinen hesap", "Anında silinir; yedeklerden en geç 30 günde düşer"],
            ["Güvenlik ve hata kayıtları", "En fazla 90 gün"],
            ["Yasal saklama gerektiren kayıtlar", "İlgili mevzuatın öngördüğü süre"],
          ]}
        />
      </LegalSection>

      <LegalSection title="Hesabını silmek">
        <P>
          Hesabını uygulama içinden (Profil → Hesabı sil) veya{" "}
          <Link href="/hesap-silme" className="underline underline-offset-4">
            hesap silme sayfasından
          </Link>{" "}
          silebilirsin. Silme işlemi geri alınamaz: işlemlerin, cüzdanların, abonelikleriniz ve
          profil bilgilerin kalıcı olarak silinir. Silmeden önce verilerini raporlar sayfasından
          dışa aktarmanı öneririz.
        </P>
      </LegalSection>

      <LegalSection title="Çocukların gizliliği">
        <P>
          Hizmet üniversite öğrencilerine yöneliktir ve 18 yaşından küçüklerin kullanımı için
          tasarlanmamıştır. 18 yaşından küçüksen hizmeti ancak veli veya vasinin bilgisi ve onayı
          ile kullanabilirsin. Velisinin onayı olmadan veri verildiğini öğrenirsek ilgili kaydı
          sileriz.
        </P>
      </LegalSection>

      <LegalSection title="Haklarını nasıl kullanırsın?">
        <P>
          KVKK m.11 kapsamındaki haklarını{" "}
          <Link href="/kvkk-basvuru" className="underline underline-offset-4">
            başvuru sayfasındaki
          </Link>{" "}
          yöntemle kullanabilirsin. Avrupa Birliği&apos;nde bulunuyorsan GDPR kapsamındaki erişim,
          düzeltme, silme, işlemeyi kısıtlama, veri taşınabilirliği ve itiraz haklarını aynı adrese
          yazarak kullanabilirsin.
        </P>
      </LegalSection>

      <LegalSection title="Çerezler">
        <P>
          Yalnızca oturumun açık kalması için gereken zorunlu çerezleri ve tercihlerini hatırlayan
          çerezleri kullanırız; reklam veya profil çıkarma amaçlı çerez kullanmayız. Ayrıntılar{" "}
          <Link href="/cerez-politikasi" className="underline underline-offset-4">
            çerez politikasında
          </Link>
          .
        </P>
      </LegalSection>

      <Callout title="Bu politika değişirse">
        Güncel sürüm her zaman bu sayfada yayımlanır. Esaslı bir değişiklik olursa uygulama içinde
        veya e-posta ile ayrıca haber veririz; değişiklik tarihi sayfanın başında görünür.
      </Callout>
    </LegalPage>
  );
}
