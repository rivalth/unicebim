import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Breadcrumbs, CtaSection, Section, SectionIntro } from "@/components/marketing/sections";
import { GUIDES } from "@/content/guides";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "Öğrenci Bütçe Rehberleri",
  description:
    "KYK burs takvimi, aylık gider listesi, öğrenci indirimleri, ilk kez evden ayrılanlar için bütçe kurulumu ve burs parasını ay sonuna yetiştirme rehberleri.",
  path: "/rehber",
});

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function GuidesIndexPage() {
  const [featured, ...rest] = GUIDES;

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main id="main-content" className="flex-1" role="main">
        <Section className="pb-8">
          <Breadcrumbs items={[{ label: "Ana sayfa", href: "/" }, { label: "Rehber" }]} />
          <SectionIntro
            align="left"
            eyebrow="Rehber"
            title="Öğrenci bütçesi hakkında bilmen gerekenler"
            description="Her yazı tek bir soruyu baştan sona cevaplar. Değişen rakamlar için resmî kaynağa yönlendiririz; yöntem burada kalır."
          />

          {featured ? (
            <Link
              href={`/rehber/${featured.slug}`}
              className="group mb-6 block rounded-[calc(var(--radius)+0.2rem)] border bg-card p-7 transition-colors hover:border-primary/40"
            >
              <p className="mb-3 flex items-center gap-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-primary">Öne çıkan</span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3" aria-hidden="true" /> {featured.readingMinutes} dk
                </span>
              </p>
              <h2 className="text-balance text-2xl font-bold tracking-tight group-hover:text-primary sm:text-3xl">
                {featured.title}
              </h2>
              <p className="mt-3 max-w-2xl text-muted-foreground">{featured.summary}</p>
              <span className="mt-4 inline-block text-sm font-medium text-primary">
                Rehberi oku <ArrowRight className="inline size-3.5" aria-hidden="true" />
              </span>
            </Link>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            {rest.map((guide) => (
              <Link
                key={guide.slug}
                href={`/rehber/${guide.slug}`}
                className="group flex flex-col gap-2 rounded-[var(--radius)] border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <p className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" aria-hidden="true" /> {guide.readingMinutes} dk
                  </span>
                  <span>{formatDate(guide.updated)}</span>
                </p>
                <h2 className="text-balance text-lg font-semibold group-hover:text-primary">
                  {guide.title}
                </h2>
                <p className="text-sm text-muted-foreground">{guide.summary}</p>
              </Link>
            ))}
          </div>
        </Section>

        <CtaSection
          title="Okumak bir adım, takip etmek asıl olan"
          description="Rehberdeki yöntemi uygulamada kur: bütçeni gir, harcamanı kaydet, günlük limitini gör."
        />
      </main>

      <Footer />
    </div>
  );
}
