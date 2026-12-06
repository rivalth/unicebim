import Link from "next/link";

import {
  Callout,
  LegalPage,
  LegalSection,
  LegalTable,
  List,
  P,
} from "@/components/legal/legal-page";
import { COOKIES, DATA_CONTROLLER } from "@/content/legal";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "Çerez Politikası",
  description:
    "UniCebim hangi çerezleri kullanıyor: oturum çerezleri, tercih çerezleri ve neden çerez onayı istemiyoruz.",
  path: "/cerez-politikasi",
});

const CATEGORY_LABELS: Record<string, string> = {
  zorunlu: "Zorunlu",
  tercih: "Tercih",
  analitik: "Analitik",
};

/**
 * Under the Board's cookie guidance, strictly necessary cookies do not need
 * consent — and everything we set falls in that bucket or is a preference the
 * user themselves triggered. That is why there is no consent banner, and this
 * page explains exactly that rather than leaving it unsaid.
 */
export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Çerez Politikası"
      description="Kısaca: reklam veya takip çerezi kullanmıyoruz, bu yüzden karşına çerez onay penceresi çıkmıyor."
    >
      <LegalSection title="Çerez nedir?">
        <P>
          Çerezler, ziyaret ettiğin sitelerin cihazına kaydettiği küçük metin dosyalarıdır. Bir
          kısmı sitenin çalışması için zorunludur (örneğin oturumun açık kalması), bir kısmı ise
          tercihlerini hatırlamak veya ziyaretçi davranışını ölçmek için kullanılır.
        </P>
      </LegalSection>

      <LegalSection title="Kullandığımız çerezler">
        <LegalTable
          head={["Ad", "Kategori", "Amaç", "Süre"]}
          rows={COOKIES.map((cookie) => [
            <code key={cookie.name} className="text-xs">
              {cookie.name}
            </code>,
            CATEGORY_LABELS[cookie.category] ?? cookie.category,
            cookie.purpose,
            cookie.duration,
          ])}
        />
        <P>
          Bu çerezlerin tamamı ya hizmetin çalışması için zorunludur ya da senin bir tercihini
          (tema, kurulumu atlama) hatırlamak için, yine senin bir işleminle oluşur.
        </P>
      </LegalSection>

      <LegalSection title="Neden çerez onay penceresi çıkmıyor?">
        <P>
          Kişisel Verileri Koruma Kurumu&apos;nun Çerez Uygulamaları Hakkında Rehberi&apos;ne göre,
          yalnızca hizmetin sunulabilmesi için kesinlikle gerekli olan çerezler açık rıza
          gerektirmez. Reklam, profilleme veya üçüncü taraf takip çerezi kullanmadığımız için onay
          penceresi göstermiyoruz.
        </P>
        <Callout title="Analitikte çerez kullanmıyoruz">
          Kullanım istatistiklerini ölçtüğümüzde çerezsiz ve kişi bazlı olmayan bir yöntem
          kullanırız: ziyaretçilere kimlik atanmaz, cihazlar arası takip yapılmaz, veriler
          Avrupa Birliği&apos;nde işlenir. İleride bu yaklaşımı değiştirirsek, öncesinde onay
          mekanizması ekler ve bu sayfayı güncelleriz.
        </Callout>
      </LegalSection>

      <LegalSection title="Yerel depolama (localStorage)">
        <P>
          Çerezlerin yanı sıra tarayıcının yerel deposunu da kullanırız: tema tercihi burada
          saklanır, mobil uygulamada ise oturum bilgisi cihazın güvenli saklama alanında
          (keychain/keystore) tutulur. Bunlar sunucuya gönderilmez.
        </P>
      </LegalSection>

      <LegalSection title="Çerezleri nasıl yönetirsin?">
        <List
          items={[
            "Tarayıcı ayarlarından çerezleri silebilir veya engelleyebilirsin.",
            "Zorunlu çerezleri engellersen giriş yapamaz ve hesap sayfalarını kullanamazsın.",
            "Tercih çerezlerini silersen tema ve kurulum tercihlerin sıfırlanır; hizmet çalışmaya devam eder.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Sorular">
        <P>
          Çerez kullanımıyla ilgili sorularını {DATA_CONTROLLER.privacyEmail} adresine
          iletebilirsin. Kişisel verilerinin işlenmesine dair ayrıntılar için{" "}
          <Link href="/kvkk-aydinlatma" className="underline underline-offset-4">
            aydınlatma metnine
          </Link>{" "}
          bakabilirsin.
        </P>
      </LegalSection>
    </LegalPage>
  );
}
