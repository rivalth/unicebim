import Link from "next/link";

import { LegalPage, LegalSection, LegalTable, List, OrderedList, P } from "@/components/legal/legal-page";
import { DeleteAccountForm } from "@/features/profile/delete-account-form";
import { DATA_CONTROLLER } from "@/content/legal";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";
import { getCachedUser } from "@/lib/supabase/server";

export const metadata = generateSeoMetadata({
  title: "Hesap Silme",
  description:
    "UniCebim hesabını ve tüm verilerini nasıl silersin: uygulama içinden, bu sayfadan veya e-posta ile talep ederek.",
  path: "/hesap-silme",
});

/**
 * Google Play requires a web-reachable page where an account deletion can be
 * requested — reachable without reinstalling the app — and Apple requires the
 * privacy policy to describe the same route. This page is that URL, and it also
 * performs the deletion directly for anyone already signed in.
 */
export default async function AccountDeletionPage() {
  const user = await getCachedUser();

  return (
    <LegalPage
      title="Hesap Silme"
      description="Hesabını ve tüm kayıtlarını kalıcı olarak silebilirsin. İşlem geri alınamaz."
    >
      <LegalSection title="Silindiğinde ne olur?">
        <LegalTable
          head={["Veri", "Ne olur"]}
          rows={[
            ["Hesap ve giriş bilgilerin", "Kalıcı olarak silinir"],
            ["Gelir ve gider kayıtların", "Kalıcı olarak silinir"],
            ["Cüzdanlar, sabit giderler, abonelikler, ödemeler", "Kalıcı olarak silinir"],
            ["Profil bilgilerin ve profil fotoğrafın", "Kalıcı olarak silinir"],
            ["Yedeklerdeki kopyalar", "En geç 30 gün içinde döngüden çıkar"],
            [
              "Yasal saklama yükümlülüğü olan kayıtlar",
              "Varsa yalnızca mevzuatın gerektirdiği süre ve kapsamla sınırlı saklanır",
            ],
          ]}
        />
        <P>
          Silmeden önce verilerini{" "}
          <Link href="/reports" className="underline underline-offset-4">
            Raporlar sayfasından
          </Link>{" "}
          CSV veya JSON olarak dışa aktarmanı öneririz.
        </P>
      </LegalSection>

      {user ? (
        <LegalSection title="Hesabını şimdi sil">
          <P>
            <strong>{user.email}</strong> adresiyle giriş yapmış durumdasın. Aşağıdan hesabını
            doğrudan silebilirsin.
          </P>
          <DeleteAccountForm />
        </LegalSection>
      ) : (
        <LegalSection title="Nasıl silersin?">
          <OrderedList
            items={[
              <>
                <strong>Uygulama içinden (en hızlı):</strong> Giriş yap → Profil → &quot;Verilerin
                ve hesabın&quot; → &quot;Hesabımı silmek istiyorum&quot;. Mobil uygulamada: Daha
                fazla → Profil → Hesabı sil.
              </>,
              <>
                <strong>Bu sayfadan:</strong>{" "}
                <Link href="/login?redirect=/hesap-silme" className="underline underline-offset-4">
                  Giriş yap
                </Link>
                , ardından silme kutusu burada görünür.
              </>,
              <>
                <strong>E-posta ile:</strong> Hesabının kayıtlı e-posta adresinden{" "}
                {DATA_CONTROLLER.privacyEmail} adresine &quot;Hesap silme talebi&quot; konusuyla
                yaz. Talebin en geç 30 gün içinde sonuçlandırılır.
              </>,
            ]}
          />
        </LegalSection>
      )}

      <LegalSection title="Hesabını silmeden önce">
        <List
          items={[
            "Silme geri alınamaz; aynı e-posta ile yeniden kayıt olsan bile eski kayıtların geri gelmez.",
            "Mobil uygulamayı sadece telefondan kaldırmak hesabını silmez.",
            "Yalnızca belirli kayıtları silmek istiyorsan hesabını silmene gerek yok; işlemleri tek tek silebilirsin.",
          ]}
        />
      </LegalSection>

      <LegalSection title="Diğer talepler">
        <P>
          Verilerine erişme, düzeltme veya işlemeye itiraz gibi diğer haklarını{" "}
          <Link href="/kvkk-basvuru" className="underline underline-offset-4">
            KVKK başvuru sayfasından
          </Link>{" "}
          kullanabilirsin.
        </P>
      </LegalSection>
    </LegalPage>
  );
}
