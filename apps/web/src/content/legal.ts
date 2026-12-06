/**
 * Single source of truth for every legal page.
 *
 * The identity block below is published because three separate rules require
 * it: KVKK m.10 (data controller identity), 6563 m.3 (service provider
 * information) and 5651 m.3 (content provider contact details, reachable from
 * the home page). Keep it accurate — 5651 m.3 carries an administrative fine.
 *
 * ⚠️ TODO before going live: fill in the fields marked FILL_IN.
 */

export type DataController = {
  /** Full legal name of the natural person acting as data controller. */
  name: string;
  /** Optional: only if the project is later moved to a company. */
  legalForm: string;
  /** Contact address for legal notices. A district/city is the minimum. */
  address: string;
  /** General contact address, published under a visible "İletişim" heading. */
  email: string;
  /** Dedicated inbox for KVKK requests. May be the same as `email`. */
  privacyEmail: string;
  website: string;
};

export const DATA_CONTROLLER: DataController = {
  name: "Emir KAYNAR",
  legalForm: "Gerçek kişi",
  address: "Buca / İzmir, Türkiye",
  email: "iletisim@unicebim.com",
  privacyEmail: "kvkk@unicebim.com",
  website: "https://unicebim.com",
};

/** True while any identity field is still a placeholder. */
export function hasIncompleteControllerInfo(): boolean {
  return Object.values(DATA_CONTROLLER).some((value) => value.startsWith("FILL_IN"));
}

/** Shown on every legal page so the reader knows which version they are reading. */
export const LEGAL_VERSION = {
  version: "1.0",
  effectiveDate: "2026-08-16",
};

/**
 * Where personal data physically lives.
 *
 * The Supabase project runs in eu-west-2 (London). The United Kingdom is
 * outside Türkiye, so every one of these counts as a transfer abroad under
 * KVKK m.9 — see `docs/legal-compliance.md` for the standard-contract duty.
 */
export type Processor = {
  name: string;
  purpose: string;
  /** Where the data is processed. */
  location: string;
  /** Present only while the integration is actually enabled. */
  optional?: boolean;
  privacyUrl: string;
};

export const PROCESSORS: Processor[] = [
  {
    name: "Supabase Inc.",
    purpose: "Veritabanı, kimlik doğrulama ve dosya depolama",
    location: "Birleşik Krallık (Londra, eu-west-2). Sağlayıcı ABD merkezlidir.",
    privacyUrl: "https://supabase.com/privacy",
  },
  {
    name: "Vercel Inc.",
    purpose: "Web uygulamasının barındırılması ve sunulması",
    location: "ABD ve küresel kenar sunucuları",
    privacyUrl: "https://vercel.com/legal/privacy-policy",
  },
  {
    name: "Functional Software, Inc. (Sentry)",
    purpose: "Hata ve çökme kayıtları",
    location: "ABD",
    optional: true,
    privacyUrl: "https://sentry.io/privacy/",
  },
  {
    name: "Plausible Insights OÜ",
    purpose: "Çerezsiz, kişi bazlı olmayan kullanım istatistikleri",
    location: "Avrupa Birliği (Estonya/Almanya)",
    optional: true,
    privacyUrl: "https://plausible.io/privacy",
  },
  {
    name: "Resend, Inc.",
    purpose: "İşlem ve hatırlatma e-postalarının gönderimi",
    location: "ABD",
    optional: true,
    privacyUrl: "https://resend.com/legal/privacy-policy",
  },
  {
    name: "Expo (650 Industries, Inc.)",
    purpose: "Mobil uygulamanın derlenmesi ve dağıtımı",
    location: "ABD",
    optional: true,
    privacyUrl: "https://expo.dev/privacy",
  },
  {
    name: "Apple Inc. / Google LLC",
    purpose: "Mobil uygulama mağaza dağıtımı ve çökme raporları",
    location: "ABD",
    optional: true,
    privacyUrl: "https://www.apple.com/legal/privacy/",
  },
];

/** Cookies actually set by the product. Used by the cookie policy table. */
export type CookieEntry = {
  name: string;
  provider: string;
  purpose: string;
  duration: string;
  /** Strictly necessary cookies do not require consent under the KVKK guide. */
  category: "zorunlu" | "tercih" | "analitik";
};

export const COOKIES: CookieEntry[] = [
  {
    name: "sb-<proje>-auth-token",
    provider: "UniCebim (Supabase Auth)",
    purpose:
      "Oturumun açık kalmasını sağlar. Bu çerez olmadan giriş yapılamaz, hesap sayfaları görüntülenemez.",
    duration: "Oturum + yenileme süresi (varsayılan 1 hafta)",
    category: "zorunlu",
  },
  {
    name: "unicebim_onboarding_skipped",
    provider: "UniCebim",
    purpose:
      "Kurulum sihirbazını atladığını hatırlar; her girişte tekrar gösterilmesini engeller.",
    duration: "1 yıl",
    category: "tercih",
  },
  {
    name: "theme",
    provider: "UniCebim (next-themes)",
    purpose: "Açık/koyu tema tercihini saklar. Tarayıcının yerel deposunda tutulur.",
    duration: "Silinene kadar",
    category: "tercih",
  },
];

/** Legal pages, linked from the footer and from each other. */
export const LEGAL_PAGES = [
  { href: "/kvkk-aydinlatma", label: "KVKK Aydınlatma Metni" },
  { href: "/privacy", label: "Gizlilik Politikası" },
  { href: "/terms", label: "Kullanım Şartları" },
  { href: "/cerez-politikasi", label: "Çerez Politikası" },
  { href: "/kvkk-basvuru", label: "KVKK Başvuru" },
  { href: "/hesap-silme", label: "Hesap Silme" },
  { href: "/iletisim", label: "İletişim" },
] as const;
