import "server-only";

import { formatTRY } from "@unicebim/shared";

import type { EmailMessage } from "@/lib/email";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://unicebim.com";

/**
 * The three emails that make up the lifecycle sequence. Copy lives here so the
 * cron job only decides *who* gets what, never *what it says*.
 */

/** Sent right after the account is created. */
export function welcomeEmail(to: string, name: string | null): EmailMessage {
  const greeting = name ? `Merhaba ${name},` : "Merhaba,";

  return {
    to,
    subject: "UniCebim'e hoş geldin — kurulum 1 dakika",
    text: `${greeting}

Hesabın hazır. Kurulumu tamamlarsan pano bugün ne kadar harcayabileceğini göstermeye başlar:

1. Aylık bütçeni gir
2. İlk cüzdanını ekle
3. İlk harcamanı kaydet

Takıldığın yerde bu e-postayı yanıtlaman yeterli.`,
    action: { label: "Kurulumu tamamla", url: `${siteUrl}/onboarding` },
  };
}

/** Sent on day three when the account still has no transactions. */
export function firstTransactionNudgeEmail(to: string, name: string | null): EmailMessage {
  const greeting = name ? `Merhaba ${name},` : "Merhaba,";

  return {
    to,
    subject: "İlk harcamanı kaydetmeye ne dersin?",
    text: `${greeting}

Hesabını açtın ama henüz hiç işlem eklemedin. Tek bir harcama bile girsen pano çalışmaya başlıyor: kalan bütçeni ve günlük harcama limitini hesaplıyor.

En kolayı bugün yaptığın son harcamayla başlamak — tutar, kategori, kaydet. 30 saniye sürer.`,
    action: { label: "İlk işlemi ekle", url: `${siteUrl}/dashboard` },
  };
}

/** Sent the day before the income date recorded in the profile. */
export function incomeDayEmail(
  to: string,
  name: string | null,
  options: { fixedExpenses: number | null },
): EmailMessage {
  const greeting = name ? `Merhaba ${name},` : "Merhaba,";
  const fixedLine =
    options.fixedExpenses && options.fixedExpenses > 0
      ? `\n\nBu ayki sabit giderlerin ${formatTRY(options.fixedExpenses)}. Para yattığı gün önce bunları ayırırsan kalan tutar gerçekten harcanabilir bakiyen olur.`
      : "";

  return {
    to,
    subject: "Yarın gelir günün",
    text: `${greeting}

Profiline göre bir sonraki gelirin yarın hesabına geçiyor.${fixedLine}

Para yattığında ilk işin onu uygulamaya gelir olarak kaydetmek olsun; pano kalan günlere göre günlük limitini yeniden hesaplasın.`,
    action: { label: "Panoyu aç", url: `${siteUrl}/dashboard` },
  };
}
