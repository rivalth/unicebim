import { env } from "@/lib/env";

/**
 * Legal documents live on the web app; the mobile app links to them so there is
 * a single version of each text. Both app stores require the privacy policy to
 * be reachable from inside the app.
 */
export const LEGAL_LINKS = [
  { label: "KVKK Aydınlatma Metni", path: "/kvkk-aydinlatma", icon: "document-text-outline" },
  { label: "Gizlilik Politikası", path: "/privacy", icon: "lock-closed-outline" },
  { label: "Kullanım Şartları", path: "/terms", icon: "reader-outline" },
  { label: "Çerez Politikası", path: "/cerez-politikasi", icon: "server-outline" },
  { label: "KVKK Başvurusu", path: "/kvkk-basvuru", icon: "mail-open-outline" },
  { label: "İletişim", path: "/iletisim", icon: "call-outline" },
] as const;

export function legalUrl(path: string): string {
  return `${env.API_URL.replace(/\/+$/, "")}${path}`;
}
