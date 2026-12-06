import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Breadcrumbs, Section } from "@/components/marketing/sections";
import { DemoDashboard } from "@/app/demo/demo-dashboard";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

export const metadata = generateSeoMetadata({
  title: "Demo — Kayıt olmadan gez",
  description:
    "UniCebim panosunu örnek verilerle incele: harcanabilir bakiye, günlük limit, yemekhane endeksi ve kategori dağılımı. Hesap açmana gerek yok.",
  path: "/demo",
});

export default function DemoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main id="main-content" className="flex-1" role="main">
        <Section className="pt-10 sm:pt-12">
          <Breadcrumbs items={[{ label: "Ana sayfa", href: "/" }, { label: "Demo" }]} />

          <div className="mb-8 max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              Örnek veriler
            </span>
            <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
              Panoyu kayıt olmadan gez
            </h1>
            <p className="text-pretty text-muted-foreground">
              Aşağıdaki ekran, bursla geçinen bir öğrencinin ayını temsil ediyor. Rakamlar örnek;
              hesaplama mantığı gerçek uygulamayla birebir aynı.
            </p>
          </div>

          <DemoDashboard />
        </Section>
      </main>

      <Footer />
    </div>
  );
}
