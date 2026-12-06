import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock, Info } from "lucide-react";

import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Breadcrumbs, CtaSection, Section } from "@/components/marketing/sections";
import { StructuredData } from "@/components/seo/structured-data";
import { GUIDES, getGuide, type GuideBlock } from "@/content/guides";
import { TOOLS } from "@/content/tools";
import { generateMetadata as generateSeoMetadata } from "@/lib/seo/metadata";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://unicebim.com";

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);

  if (!guide) return generateSeoMetadata({ title: "Rehber bulunamadı", noIndex: true });

  return generateSeoMetadata({
    title: guide.title,
    description: guide.summary,
    path: `/rehber/${guide.slug}`,
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Section headings become the table of contents, so they need stable ids. */
function headingId(text: string): string {
  return text
    .toLocaleLowerCase("tr")
    .replace(/[^a-z0-9çğıöşü\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);

  if (!guide) notFound();

  const headings = guide.blocks.filter((block) => block.type === "heading");
  const relatedTools = TOOLS.filter((tool) => guide.relatedTools?.includes(tool.slug));
  const otherGuides = GUIDES.filter((item) => item.slug !== guide.slug).slice(0, 2);

  return (
    <div className="flex min-h-screen flex-col">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.summary,
          inLanguage: "tr-TR",
          dateModified: guide.updated,
          datePublished: guide.updated,
          author: { "@type": "Organization", name: "UniCebim" },
          publisher: { "@type": "Organization", name: "UniCebim" },
          mainEntityOfPage: `${siteUrl}/rehber/${guide.slug}`,
        }}
      />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Ana sayfa", item: siteUrl },
            { "@type": "ListItem", position: 2, name: "Rehber", item: `${siteUrl}/rehber` },
            {
              "@type": "ListItem",
              position: 3,
              name: guide.title,
              item: `${siteUrl}/rehber/${guide.slug}`,
            },
          ],
        }}
      />

      <PublicHeader />

      <main id="main-content" className="flex-1" role="main">
        <Section className="max-w-3xl pb-8 pt-10 sm:pt-12">
          <Breadcrumbs
            items={[
              { label: "Ana sayfa", href: "/" },
              { label: "Rehber", href: "/rehber" },
              { label: guide.title },
            ]}
          />

          <article>
            <header className="space-y-4 border-b pb-8">
              <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
                {guide.title}
              </h1>
              <p className="text-pretty text-lg text-muted-foreground">{guide.lede}</p>
              <p className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3.5" aria-hidden="true" /> {guide.readingMinutes} dk okuma
                </span>
                <span>Güncelleme: {formatDate(guide.updated)}</span>
              </p>
            </header>

            {headings.length > 2 ? (
              <nav aria-label="İçindekiler" className="my-8 rounded-[var(--radius)] border bg-card p-5">
                <p className="mb-3 text-sm font-semibold">İçindekiler</p>
                <ol className="space-y-2 text-sm">
                  {headings.map((heading, index) => (
                    <li key={index}>
                      <a
                        href={`#${headingId(heading.text)}`}
                        className="text-muted-foreground hover:text-primary"
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}

            <div className="space-y-5 py-4">
              {guide.blocks.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </div>
          </article>

          {relatedTools.length > 0 ? (
            <aside className="mt-10 space-y-3 rounded-[var(--radius)] border bg-card p-6">
              <h2 className="font-semibold">İşine yarayacak araçlar</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {relatedTools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={`/araclar/${tool.slug}`}
                    className="group flex items-start gap-3 rounded-md border p-3 transition-colors hover:border-primary/40"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <tool.icon className="size-4" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium group-hover:text-primary">
                        {tool.title}
                      </span>
                      <span className="block text-xs text-muted-foreground">{tool.intent}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </aside>
          ) : null}

          {otherGuides.length > 0 ? (
            <aside className="mt-8">
              <h2 className="mb-3 font-semibold">Devamında oku</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {otherGuides.map((item) => (
                  <Link
                    key={item.slug}
                    href={`/rehber/${item.slug}`}
                    className="group rounded-[var(--radius)] border bg-card p-4 transition-colors hover:border-primary/40"
                  >
                    <p className="text-balance font-medium group-hover:text-primary">{item.title}</p>
                    <span className="mt-2 inline-block text-sm text-primary">
                      Oku <ArrowRight className="inline size-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </aside>
          ) : null}
        </Section>

        <CtaSection />
      </main>

      <Footer />
    </div>
  );
}

function Block({ block }: { block: GuideBlock }) {
  switch (block.type) {
    case "heading":
      return (
        <h2
          id={headingId(block.text)}
          className="scroll-mt-24 pt-6 text-xl font-bold tracking-tight sm:text-2xl"
        >
          {block.text}
        </h2>
      );

    case "paragraph":
      return <p className="text-pretty leading-relaxed text-muted-foreground">{block.text}</p>;

    case "list":
      return (
        <ul className="space-y-2">
          {block.items.map((item) => (
            <li key={item} className="flex gap-3 text-muted-foreground">
              <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );

    case "ordered":
      return (
        <ol className="space-y-3">
          {block.items.map((item, index) => (
            <li key={item} className="flex gap-3 text-muted-foreground">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary tabular-nums">
                {index + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      );

    case "callout":
      return (
        <div className="flex gap-3 rounded-[var(--radius)] border-l-4 border-primary bg-accent/50 p-5">
          <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-semibold">{block.title}</p>
            <p className="text-sm text-muted-foreground">{block.text}</p>
          </div>
        </div>
      );

    case "table":
      return (
        <div className="overflow-x-auto rounded-[var(--radius)] border">
          <table className="w-full min-w-[520px] text-sm">
            <thead>
              <tr className="bg-muted/60">
                {block.head.map((cell) => (
                  <th key={cell} className="px-4 py-3 text-left font-semibold">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={
                        cellIndex === 0
                          ? "px-4 py-3 font-medium"
                          : "px-4 py-3 text-muted-foreground"
                      }
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
