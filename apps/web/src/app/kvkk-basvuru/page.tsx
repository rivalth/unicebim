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
  title: "KVKK Başvuru Formu",
  description:
    "6698 sayılı Kanun'un 11. maddesi kapsamındaki haklarını nasıl kullanacağın, başvurunda bulunması gereken bilgiler ve cevap süresi.",
  path: "/kvkk-basvuru",
});

/**
 * The Communiqué on Applications to the Data Controller sets out exactly which
 * fields an application must contain and the 30-day response window. Listing
 * them here means an applicant's request is not rejected on a technicality.
 */
export default function KvkkApplicationPage() {
  return (
    <LegalPage
      title="KVKK Başvurusu"
      description="Kişisel verilerinle ilgili taleplerini bu sayfadaki yöntemle iletebilirsin. Başvurular en geç 30 gün içinde sonuçlandırılır."
    >
      <LegalSection title="Hangi taleplerde bulunabilirsin?">
        <P>6698 sayılı Kanun&apos;un 11. maddesi uyarınca:</P>
        <List
          items={[
            "Kişisel verilerinin işlenip işlenmediğini öğrenme",
            "İşlenmişse buna ilişkin bilgi talep etme",
            "İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme",
            "Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme",
            "Eksik veya yanlış işlenmişse düzeltilmesini isteme",
            "Silinmesini veya yok edilmesini isteme",
            "Düzeltme, silme veya yok etme işlemlerinin aktarılan üçüncü kişilere bildirilmesini isteme",
            "Münhasıran otomatik sistemlerle analiz sonucu aleyhine bir sonuç çıkmasına itiraz etme",
            "Kanuna aykırı işleme sebebiyle zarara uğraman hâlinde zararın giderilmesini talep etme",
          ]}
        />
      </LegalSection>

      <LegalSection title="Başvurunda bulunması gereken bilgiler">
        <P>
          Veri Sorumlusuna Başvuru Usul ve Esasları Hakkında Tebliğ uyarınca başvurunda şu bilgiler
          zorunludur:
        </P>
        <OrderedList
          items={[
            "Ad, soyad ve başvuru yazılı ise imza",
            "Türkiye Cumhuriyeti vatandaşları için T.C. kimlik numarası; yabancılar için uyruğu, pasaport numarası veya varsa kimlik numarası",
            "Tebligata esas yerleşim yeri veya iş yeri adresi",
            "Varsa bildirime esas elektronik posta adresi, telefon ve faks numarası",
            "Talep konusu (hangi hakkını kullanmak istediğin, açık ve anlaşılır biçimde)",
          ]}
        />
        <P>
          Talebine ilişkin bilgi ve belgeleri de başvuruna ekleyebilirsin. Başkası adına başvuru
          yapıyorsan özel yetki içeren vekâletname gerekir.
        </P>
      </LegalSection>

      <LegalSection title="Başvuru yöntemleri">
        <List
          items={[
            <>
              <strong>E-posta:</strong> Sistemimizde kayıtlı e-posta adresinden{" "}
              {DATA_CONTROLLER.privacyEmail} adresine yazabilirsin. Konu satırına &quot;KVKK
              Başvurusu&quot; yazman işlemi hızlandırır.
            </>,
            <>
              <strong>Yazılı başvuru:</strong> Islak imzalı dilekçeni {DATA_CONTROLLER.address}{" "}
              adresine iletebilirsin (kimliğini tevsik edici belge ile).
            </>,
            <>
              <strong>Güvenli elektronik imza / mobil imza / KEP:</strong> Bu yöntemlerle de
              başvurabilirsin.
            </>,
          ]}
        />
      </LegalSection>

      <LegalSection title="Cevap süresi ve ücret">
        <P>
          Başvurun, niteliğine göre en kısa sürede ve en geç <strong>30 gün</strong> içinde
          sonuçlandırılır. İşlem ayrıca bir maliyet gerektirmiyorsa ücret alınmaz; maliyet
          gerektiriyorsa Kurul&apos;un belirlediği tarifedeki ücret alınabilir. Yanıt, başvurudaki
          tercihine göre yazılı veya elektronik ortamda iletilir.
        </P>
        <Callout title="Başvurun reddedilirse">
          Başvurunun reddedilmesi, verilen cevabı yetersiz bulman veya süresinde cevap
          verilmemesi hâlinde; cevabı öğrendiğin tarihten itibaren 30 gün ve her hâlde başvuru
          tarihinden itibaren 60 gün içinde Kişisel Verileri Koruma Kurulu&apos;na şikâyette
          bulunabilirsin.
        </Callout>
      </LegalSection>

      <LegalSection title="Daha hızlı çözülen talepler">
        <P>
          Bazı talepler için başvuruya gerek yok, uygulama içinden kendin yapabilirsin:
        </P>
        <List
          items={[
            <>
              <strong>Verilerini görmek/almak:</strong> Raporlar sayfasından CSV veya JSON olarak
              dışa aktarabilirsin.
            </>,
            <>
              <strong>Düzeltme:</strong> Profil ve işlem kayıtlarını doğrudan düzenleyebilirsin.
            </>,
            <>
              <strong>Silme:</strong>{" "}
              <Link href="/hesap-silme" className="underline underline-offset-4">
                Hesap silme sayfasından
              </Link>{" "}
              hesabını ve tüm kayıtlarını kalıcı olarak silebilirsin.
            </>,
          ]}
        />
      </LegalSection>
    </LegalPage>
  );
}
