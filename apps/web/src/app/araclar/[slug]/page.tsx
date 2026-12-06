import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";

import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Breadcrumbs, CtaSection, Section } from "@/components/marketing/sections";
import { StructuredData } from "@/components/seo/structured-data";
import { BillSplitter } from "@/components/tools/bill-splitter";
import { BudgetTemplate } from "@/components/tools/budget-template";
import { DormVsRentCalculator } from "@/components/tools/dorm-vs-rent";
import { KykRepaymentCalculator } from "@/components/tools/kyk-repayment";
import { RoommateExpenseSplitter } from "@/components/tools/roommate-expenses";
import { TOOLS, getTool } from "@/content/tools";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://unicebim.com";

/** Each tool page renders its own calculator; the shell around them is shared. */
const CALCULATORS: Record<string, () => React.ReactElement> = {
  "hesap-bolustur": BillSplitter,
  "kyk-geri-odeme": KykRepaymentCalculator,
  "yurt-mu-ev-mi": DormVsRentCalculator,
  "ev-arkadasi-gider": RoommateExpenseSplitter,
  "butce-sablonu": BudgetTemplate,
};

export function generateStaticParams() {
  return TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);

  if (!tool) return generateSeoMetadata({ title: "Araç bulunamadı", noIndex: true });

  return generateSeoMetadata({
    title: tool.title,
    description: tool.summary,
    path: `/araclar/${tool.slug}`,
  });
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getTool(slug);
  const Calculator = CALCULATORS[slug];

  if (!tool || !Calculator) notFound();

  const otherTools = TOOLS.filter((item) => item.slug !== tool.slug).slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: tool.title,
          description: tool.summary,
          url: `${siteUrl}/araclar/${tool.slug}`,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web",
          inLanguage: "tr-TR",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" },
        }}
      />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana sayfa", item: siteUrl },
            { "@type": "ListItem", position: 2, name: "Araçlar", item: `${siteUrl}/araclar` },
            {
              "@type": "ListItem",
              position: 3,
              name: tool.title,
              item: `${siteUrl}/araclar/${tool.slug}`,
            },
          ],
        }}
      />

      <PublicHeader />

      <main id="main-content" className="flex-1" role="main">
        <Section className="pb-8 pt-10 sm:pt-12">
          <Breadcrumbs
            items={[
              { label: "Ana sayfa", href: "/" },
              { label: "Araçlar", href: "/araclar" },
              { label: tool.title },
            ]}
          />

          <div className="mb-8 max-w-2xl space-y-3">
            <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
              {tool.title}
            </h1>
            <p className="text-pretty text-muted-foreground">{tool.summary}</p>
            <p className="text-sm text-muted-foreground">
              Ücretsiz, kayıt gerekmez. Girdiğin veriler tarayıcından çıkmaz.
            </p>
          </div>

          <Calculator />
        </Section>

        {otherTools.length > 0 ? (
          <Section className="pt-0">
            <h2 className="mb-4 text-lg font-semibold">Diğer araçlar</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {otherTools.map((item) => (
                <Link
                  key={item.slug}
                  href={`/araclar/${item.slug}`}
                  className="group rounded-[var(--radius)] border bg-card p-4 transition-colors hover:border-primary/40"
                >
                  <p className="font-medium group-hover:text-primary">{item.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.intent}</p>
                  <span className="mt-2 inline-block text-sm text-primary">
                    Aç <ArrowRight className="inline size-3.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </Section>
        ) : null}

        <CtaSection />
      </main>

      <Footer />
    </div>
  );
}
