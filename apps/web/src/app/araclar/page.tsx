import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Breadcrumbs, CtaSection, Section, SectionIntro } from "@/components/marketing/sections";
import { TOOLS } from "@/content/tools";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "Ücretsiz Öğrenci Hesaplayıcıları",
  description:
    "Hesap bölüştürme, KYK kredi geri ödeme, yurt-ev karşılaştırma, ev arkadaşı gider bölüşme ve aylık bütçe şablonu. Hepsi ücretsiz, kayıt gerektirmez.",
  path: "/araclar",
});

export default function ToolsIndexPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main id="main-content" className="flex-1" role="main">
        <Section className="pb-8">
          <Breadcrumbs items={[{ label: "Ana sayfa", href: "/" }, { label: "Araçlar" }]} />
          <SectionIntro
            align="left"
            eyebrow="Ücretsiz araçlar"
            title="Tek soruyu cevaplayan hesaplayıcılar"
            description="Hesap açmadan kullan. Sonucu beğenirsen aynı rakamları uygulamada takip etmeye devam edebilirsin."
          />

          <div className="grid gap-4 sm:grid-cols-2">
            {TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={`/araclar/${tool.slug}`}
                className="group flex flex-col gap-3 rounded-[var(--radius)] border bg-card p-6 transition-colors hover:border-primary/40 hover:bg-accent/40"
              >
                <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <tool.icon className="size-5" />
                </span>
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold group-hover:text-primary">{tool.title}</h2>
                  <p className="text-sm italic text-muted-foreground">&ldquo;{tool.intent}&rdquo;</p>
                </div>
                <p className="text-sm text-muted-foreground">{tool.summary}</p>
                <span className="mt-auto pt-1 text-sm font-medium text-primary">
                  Aracı aç <ArrowRight className="inline size-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Section>

        <CtaSection
          title="Hesaplamayı bir kere değil, her ay yap"
          description="Araçlar anlık cevap verir; uygulama aynı rakamları ay boyunca takip eder."
        />
      </main>

      <Footer />
    </div>
  );
}
