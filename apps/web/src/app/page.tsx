import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  FileSpreadsheet,
  Github,
  Repeat,
  ShieldCheck,
  Smartphone,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { FAQAccordion } from "@/components/features/faq-accordion";
import {
  CtaSection,
  FeatureRow,
  Section,
  SectionIntro,
  Step,
} from "@/components/marketing/sections";
import { ScrollReveal } from "@/components/animations";
import {
  StructuredData,
  generateOrganizationSchema,
  generateWebApplicationSchema,
  generateFAQPageSchema,
} from "@/components/seo/structured-data";
import { GUIDES } from "@/content/guides";
import { TOOLS } from "@/content/tools";
import { getCachedUser } from "@/lib/supabase/server";
import { HERO_URL } from "@/components/brand/logo";

const faqItems = [
  {
    question: "UniCebim ücretsiz mi?",
    answer:
      "Evet, tamamen ücretsiz. Kart bilgisi istemiyoruz, reklam göstermiyoruz ve ücretli bir plana yönlendirmiyoruz.",
  },
  {
    question: "Banka hesabıma bağlanıyor mu?",
    answer:
      "Hayır. UniCebim bankana hiçbir şekilde bağlanmaz, hesap bilgisi istemez. Harcamaları sen kaydedersin; istersen bankandan indirdiğin ekstre dosyasını içe aktarabilirsin. Dosya işlendikten sonra saklanmaz.",
  },
  {
    question: "Verilerim güvende mi?",
    answer:
      "Verilerin Supabase üzerinde Row Level Security ile korunur: her kayıt yalnızca onu oluşturan hesaba açıktır. Verilerin üçüncü taraflarla paylaşılmaz, satılmaz.",
  },
  {
    question: "KYK bursumu nasıl takip ederim?",
    answer:
      "Profil ayarlarına bir sonraki gelir tarihini girersin. Pano, o güne kaç gün kaldığını ve mevcut bakiyenle günde ne kadar harcayabileceğini gösterir.",
  },
  {
    question: "Telefonumda kullanabilir miyim?",
    answer:
      "Evet. Web uygulaması telefonda da çalışır ve tarayıcıdan 'ana ekrana ekle' diyebilirsin. Ayrıca iOS ve Android için ayrı bir mobil uygulama geliştiriliyor.",
  },
  {
    question: "Verilerimi dışa aktarabilir miyim?",
    answer:
      "Raporlar sayfasından CSV veya JSON olarak indirebilirsin. Verilerin sende kalır, taşımak istediğinde engel yok.",
  },
  {
    question: "Kayıt olmadan deneyebilir miyim?",
    answer:
      "Evet. Demo sayfasında örnek verilerle dolu bir pano var; hesap açmadan tüm ekranları gezebilirsin. Ayrıca hesap bölüştürücü gibi araçlar kayıt istemez.",
  },
];

/**
 * Live star count as social proof. Cached for an hour and failure-tolerant:
 * if GitHub is unreachable the section simply drops the number rather than
 * breaking the page.
 */
async function getGithubStars(): Promise<number | null> {
  try {
    const response = await fetch("https://api.github.com/repos/rivalth/unicebim", {
      next: { revalidate: 3600 },
      headers: { accept: "application/vnd.github+json" },
    });

    if (!response.ok) return null;

    const data = (await response.json()) as { stargazers_count?: number };
    return typeof data.stargazers_count === "number" ? data.stargazers_count : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const [user, stars] = await Promise.all([getCachedUser(), getGithubStars()]);
  const isAuthenticated = !!user;

  return (
    <div className="flex min-h-screen flex-col">
      <StructuredData data={generateOrganizationSchema()} />
      <StructuredData data={generateWebApplicationSchema()} />
      <StructuredData data={generateFAQPageSchema(faqItems)} />

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-6 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none focus:ring-2 focus:ring-ring"
      >
        Ana içeriğe geç
      </a>

      <PublicHeader isAuthenticated={isAuthenticated} />

      <main id="main-content" className="flex-1" role="main">
        {/* ------------------------------------------------------------ hero */}
        <Section className="py-14 sm:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
            <div className="space-y-7">
              <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                Üniversite öğrencileri için, ücretsiz
              </span>

              <div className="space-y-4">
                <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                  Ayın 20&apos;sinde paran bitiyor mu?
                </h1>
                <p className="text-pretty text-lg text-muted-foreground sm:text-xl">
                  UniCebim, kira ve faturaları düştükten sonra{" "}
                  <strong className="font-semibold text-foreground">
                    bugün gerçekten ne kadar harcayabileceğini
                  </strong>{" "}
                  söyler. Burs yattığı gün değil, ayın 28&apos;inde de.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg">
                  <Link href="/register">
                    Ücretsiz başla <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link href="/demo">Kayıt olmadan demoyu gez</Link>
                </Button>
              </div>

              <dl className="grid grid-cols-3 gap-4 border-t pt-6 text-sm">
                <div>
                  <dt className="text-muted-foreground">Kurulum</dt>
                  <dd className="font-semibold">1 dakika</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Ücret</dt>
                  <dd className="font-semibold">Yok</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Banka bağlantısı</dt>
                  <dd className="font-semibold">Gerekmiyor</dd>
                </div>
              </dl>
            </div>

            <div className="relative lg:order-last">
              <div className="absolute inset-x-8 top-8 -z-10 h-4/5 rounded-full bg-primary/10 blur-3xl" />
              <Image
                src={HERO_URL}
                alt="UniCebim panosu: harcanabilir bakiye, günlük limit ve kategori dağılımı"
                width={1000}
                height={1000}
                className="mx-auto h-auto w-full max-w-md"
                priority
                unoptimized
              />
            </div>
          </div>
        </Section>

        {/* --------------------------------------------------- how it works */}
        <Section bleed>
          <SectionIntro
            eyebrow="Nasıl çalışır"
            title="Üç adım, sonra günde iki dakika"
            description="Kurulumu bir kez yaparsın; sonrası harcamayı kaydetmekten ibaret."
          />
          <div className="grid gap-8 sm:grid-cols-3">
            <Step index={1} title="Bütçeni gir">
              Aylık ne kadar harcamayı planladığını ve varsa kira, fatura gibi sabit giderlerini
              yaz. Kayıt sonrası kurulum sihirbazı bunu adım adım sorar.
            </Step>
            <Step index={2} title="Harcamayı kaydet">
              Her gider tek ekranda: tutar, kategori, kaydet. Banka ekstresini içe aktararak topluca
              da ekleyebilirsin.
            </Step>
            <Step index={3} title="Günlük limitini takip et">
              Pano, yaklaşan ödemeleri düşer ve kalan parayı kalan güne böler. Bugün ne kadar
              harcayabileceğini tek rakamda görürsün.
            </Step>
          </div>
        </Section>

        {/* ---------------------------------------------------- differentiators */}
        <Section id="features">
          <SectionIntro
            eyebrow="Öğrenciye özel"
            title="Genel bütçe uygulamalarında olmayanlar"
            description="Bu özellikler öğrenci hayatının gerçek sorularından çıktı, finans jargonundan değil."
          />

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <FeatureRow
              icon={Wallet}
              title="Harcanabilir bakiye"
              description="Hesabındaki para değil, gerçekten senin olan para. Yaklaşan kira ve faturalar rezerve edilir, geri kalanı harcayabilirsin."
              bullets={["Ödenmemiş ödemeler otomatik düşülür", "Günlük harcama limiti hesaplanır"]}
            />
            <FeatureRow
              icon={UtensilsCrossed}
              title="Yemekhane endeksi"
              description="Bakiyeni lira olarak değil, alım gücü olarak gösterir: bu para kaç öğün yemek eder?"
              bullets={["Okul yemeği fiyatını bir kez girersin", "Karar anında somut karşılık"]}
            />
            <FeatureRow
              icon={CalendarClock}
              title="Burs günü geri sayımı"
              description="Bir sonraki burs veya harçlık gününe kaç gün kaldığını ve o güne kadar günlük ne kadarla idare edebileceğini gösterir."
              bullets={["Gelir tarihini profilden ayarla", "Kalan güne göre limit"]}
            />
            <FeatureRow
              icon={Repeat}
              title="Sabit gider ve abonelik takibi"
              description="Kira, yurt, ulaşım kartı, dijital abonelikler — her ay tekrar edenleri bir kez tanımla, otomatik hesaba katılsın."
              bullets={["Yaklaşan yenileme uyarısı", "Aylık toplam yük tek bakışta"]}
            />
            <FeatureRow
              icon={FileSpreadsheet}
              title="Banka ekstresi içe aktarma"
              description="Bankandan indirdiğin dosyayı yükle, işlemler kategorilere ayrılmış olarak gelsin. Tek tek girmek zorunda değilsin."
              bullets={["Önizleme ile kontrol edip onayla", "Dosya işlendikten sonra saklanmaz"]}
            />
            <FeatureRow
              icon={ShieldCheck}
              title="Bankana bağlanmaz"
              description="Hesap bilgisi, şifre veya açık bankacılık izni istemiyoruz. Verilerin satır bazında sana kilitli."
              bullets={["Row Level Security", "İstediğin an CSV/JSON olarak dışa aktar"]}
            />
          </div>
        </Section>

        {/* ------------------------------------------------------------ mobile */}
        <Section bleed>
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                <Smartphone className="size-3.5" aria-hidden="true" /> Mobil uygulama
              </span>
              <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">
                Harcamayı yaptığın yerde kaydet
              </h2>
              <p className="text-muted-foreground">
                iOS ve Android uygulaması geliştirme aşamasında: aynı hesap, aynı veriler, tek
                dokunuşla işlem ekleme. Bu arada web uygulamasını telefonunun ana ekranına
                ekleyerek uygulama gibi kullanabilirsin.
              </p>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {[
                  "Ana ekrana ekle, tarayıcı çubuğu olmadan açılsın",
                  "Sola kaydırarak sil, tek ekranda işlem gir",
                  "Çevrimdışı kaydettiklerin bağlanınca eşitlenir",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button asChild>
                  <Link href="/register">Web&apos;de hemen başla</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/rehber">Rehberleri oku</Link>
                </Button>
              </div>
            </div>

            <div className="rounded-[calc(var(--radius)+0.4rem)] border bg-card p-6">
              <p className="text-sm font-semibold">Uygulama çıkınca haber ver</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Kayıt olurken duyuru e-postalarına izin verirsen, mağazalarda yayınlandığı gün
                haber veririz. İzin isteğe bağlıdır ve dilediğin an geri alabilirsin.
              </p>
              <Button asChild className="mt-4 w-full">
                <Link href="/register">
                  Ücretsiz hesap oluştur <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                </Link>
              </Button>
              <p className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <BellRing className="size-3.5" aria-hidden="true" />
                Sadece sürüm duyurusu için kullanılır.
              </p>
            </div>
          </div>
        </Section>

        {/* ------------------------------------------------------------- tools */}
        <Section>
          <SectionIntro
            eyebrow="Ücretsiz araçlar"
            title="Kayıt olmadan da işine yarar"
            description="Tek bir soruyu cevaplayan küçük hesaplayıcılar. Hesap açmana gerek yok."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={`/araclar/${tool.slug}`}
                className="group flex flex-col gap-2 rounded-[var(--radius)] border bg-card p-5 transition-colors hover:border-primary/40 hover:bg-accent/40"
              >
                <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <tool.icon className="size-4" />
                </span>
                <h3 className="font-semibold">{tool.title}</h3>
                <p className="text-sm text-muted-foreground">{tool.summary}</p>
                <span className="mt-auto pt-2 text-sm font-medium text-primary">
                  Aracı aç <ArrowRight className="inline size-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </Section>

        {/* ------------------------------------------------------------ guides */}
        <Section bleed>
          <SectionIntro
            eyebrow="Rehberler"
            title="Öğrenci bütçesi hakkında bilmen gerekenler"
            description="Burs takviminden ilk kez evden ayrılırken kurulacak bütçeye kadar."
            align="left"
          />
          <div className="grid gap-4 md:grid-cols-2">
            {GUIDES.slice(0, 4).map((guide) => (
              <Link
                key={guide.slug}
                href={`/rehber/${guide.slug}`}
                className="group space-y-2 rounded-[var(--radius)] border bg-card p-5 transition-colors hover:border-primary/40"
              >
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {guide.readingMinutes} dk okuma
                </p>
                <h3 className="text-balance font-semibold group-hover:text-primary">
                  {guide.title}
                </h3>
                <p className="text-sm text-muted-foreground">{guide.summary}</p>
              </Link>
            ))}
          </div>
          <div className="mt-8">
            <Button asChild variant="outline">
              <Link href="/rehber">Tüm rehberler</Link>
            </Button>
          </div>
        </Section>

        {/* --------------------------------------------------------- open source */}
        <Section className="py-12 sm:py-16">
          <div className="flex flex-col items-center gap-4 rounded-[var(--radius)] border border-dashed p-8 text-center">
            <Github className="size-6 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-xl font-bold tracking-tight">Kaynak kodu açık</h2>
            <p className="max-w-xl text-sm text-muted-foreground">
              UniCebim MIT lisansıyla geliştiriliyor. Verilerinin nasıl saklandığını merak ediyorsan
              koda bakabilir, hata bildirebilir veya katkıda bulunabilirsin.
            </p>
            <Button asChild variant="outline" size="sm">
              <a href="https://github.com/rivalth/unicebim" target="_blank" rel="noreferrer">
                GitHub&apos;da incele
                {stars !== null ? (
                  <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums">
                    ★ {stars}
                  </span>
                ) : null}
              </a>
            </Button>
          </div>
        </Section>

        {/* --------------------------------------------------------------- faq */}
        <Section id="faq" className="max-w-3xl">
          <SectionIntro
            eyebrow="SSS"
            title="Sık sorulan sorular"
            description="Aklına takılan başka bir şey varsa GitHub üzerinden sorabilirsin."
          />
          <ScrollReveal>
            <FAQAccordion items={faqItems} />
          </ScrollReveal>
        </Section>

        <CtaSection />
      </main>

      <Footer />
    </div>
  );
}
