import Link from "next/link";

import { LegalPage, LegalSection, LegalTable, List, P } from "@/components/legal/legal-page";
import { DATA_CONTROLLER } from "@/content/legal";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "İletişim",
  description:
    "UniCebim iletişim ve tanıtıcı bilgileri: hizmeti kimin sunduğu, nasıl ulaşacağın ve hangi konuda nereye yazman gerektiği.",
  path: "/iletisim",
});

/**
 * 5651 m.3 requires content providers to publish identifying information under
 * a visible "İletişim" heading, reachable from the home page — the footer links
 * here. 6563 m.3 asks for the same set for service providers.
 */
export default function ContactPage() {
  return (
    <LegalPage
      title="İletişim"
      description="5651 sayılı Kanun'un 3. maddesi ve 6563 sayılı Kanun'un 3. maddesi kapsamında tanıtıcı bilgiler."
    >
      <LegalSection title="Tanıtıcı bilgiler">
        <LegalTable
          head={["Bilgi", "İçerik"]}
          rows={[
            ["Hizmeti sunan", DATA_CONTROLLER.name],
            ["Sıfat", DATA_CONTROLLER.legalForm],
            ["Adres", DATA_CONTROLLER.address],
            ["E-posta", DATA_CONTROLLER.email],
            ["İnternet adresi", DATA_CONTROLLER.website],
          ]}
        />
      </LegalSection>

      <LegalSection title="Hangi konuda nereye yazmalısın?">
        <LegalTable
          head={["Konu", "Adres"]}
          rows={[
            ["Genel sorular, geri bildirim, iş birliği", DATA_CONTROLLER.email],
            ["Kişisel verilerle ilgili talepler (KVKK m.11)", DATA_CONTROLLER.privacyEmail],
            ["Güvenlik açığı bildirimi", DATA_CONTROLLER.privacyEmail],
            [
              "Hata bildirimi ve özellik isteği",
              <a
                key="github"
                href="https://github.com/rivalth/unicebim/issues"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-4"
              >
                GitHub Issues
              </a>,
            ],
          ]}
        />
      </LegalSection>

      <LegalSection title="Sık gereken bağlantılar">
        <List
          items={[
            <Link key="a" href="/kvkk-aydinlatma" className="underline underline-offset-4">
              KVKK Aydınlatma Metni
            </Link>,
            <Link key="b" href="/kvkk-basvuru" className="underline underline-offset-4">
              KVKK başvurusu nasıl yapılır
            </Link>,
            <Link key="c" href="/hesap-silme" className="underline underline-offset-4">
              Hesabımı silmek istiyorum
            </Link>,
            <Link key="d" href="/privacy" className="underline underline-offset-4">
              Gizlilik Politikası
            </Link>,
            <Link key="e" href="/terms" className="underline underline-offset-4">
              Kullanım Şartları
            </Link>,
          ]}
        />
      </LegalSection>

      <LegalSection title="Yanıt süresi">
        <P>
          Genel sorulara birkaç iş günü içinde dönüş yapmaya çalışırız. KVKK kapsamındaki
          başvurular ise mevzuat gereği en geç 30 gün içinde sonuçlandırılır.
        </P>
      </LegalSection>
    </LegalPage>
  );
}
