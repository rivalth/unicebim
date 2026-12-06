import type { LucideIcon } from "lucide-react";
import { Calculator, Home, PiggyBank, Receipt, Users } from "lucide-react";

/**
 * Registry of the free calculators.
 *
 * Each tool is a standalone page that works without an account — they are the
 * cheapest way for someone to meet the product, and each one ends with an
 * invitation to keep tracking the same numbers in the app.
 */
export type Tool = {
  slug: string;
  title: string;
  /** Shown on the index card and used as the meta description. */
  summary: string;
  /** The search intent this page answers, in the visitor's own words. */
  intent: string;
  icon: LucideIcon;
};

export const TOOLS: Tool[] = [
  {
    slug: "hesap-bolustur",
    title: "Hesap Bölüştürücü",
    summary:
      "Kalabalık bir hesabı kim ne yediyse ona göre böl, bahşişi ekle, kimin kime ne kadar borcu olduğunu gör.",
    intent: "Hesabı arkadaşlarla nasıl adil bölerim?",
    icon: Receipt,
  },
  {
    slug: "kyk-geri-odeme",
    title: "KYK Kredi Geri Ödeme Hesaplayıcı",
    summary:
      "Mezuniyet sonrası KYK öğrenim kredisi borcunun kaç taksitte, aylık ne kadar ödeneceğini hesapla.",
    intent: "KYK kredimi ne zaman, ne kadar ödeyeceğim?",
    icon: Calculator,
  },
  {
    slug: "yurt-mu-ev-mi",
    title: "Yurt mu, Ev mi?",
    summary:
      "Yurt ücreti ile kira, fatura, ulaşım ve market kalemlerini yan yana koy; aylık gerçek farkı gör.",
    intent: "Yurtta kalmak mı ev tutmak mı daha ucuz?",
    icon: Home,
  },
  {
    slug: "ev-arkadasi-gider",
    title: "Ev Arkadaşı Gider Bölüştürücü",
    summary:
      "Kira, faturalar ve market gibi tekrar eden giderleri ev arkadaşlarınla eşit ya da paya göre böl.",
    intent: "Ev arkadaşımla faturaları nasıl bölüşürüz?",
    icon: Users,
  },
  {
    slug: "butce-sablonu",
    title: "Aylık Öğrenci Bütçe Şablonu",
    summary:
      "Gelirini gir, önerilen dağılımı gör, kendi kalemlerini ayarla ve tabloyu CSV olarak indir.",
    intent: "Aylık bütçemi nasıl planlarım?",
    icon: PiggyBank,
  },
];

export function getTool(slug: string): Tool | undefined {
  return TOOLS.find((tool) => tool.slug === slug);
}
