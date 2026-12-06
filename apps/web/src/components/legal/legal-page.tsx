import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { Footer } from "@/components/layout/footer";
import { PublicHeader } from "@/components/layout/public-header";
import { Breadcrumbs } from "@/components/marketing/sections";
import { LEGAL_PAGES, LEGAL_VERSION, hasIncompleteControllerInfo } from "@/content/legal";

/**
 * Shared frame for legal documents: one typographic treatment, a visible
 * version/date line (the reader has to be able to tell which version they
 * agreed to) and cross-links to the other documents.
 */
export function LegalPage({
  title,
  description,
  children,
  updated = LEGAL_VERSION.effectiveDate,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  updated?: string;
}) {
  const formattedDate = new Date(updated).toLocaleDateString("tr-TR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />

      <main id="main-content" className="flex-1" role="main">
        <article className="mx-auto w-full max-w-3xl px-6 py-10 sm:py-14">
          <Breadcrumbs items={[{ label: "Ana sayfa", href: "/" }, { label: title }]} />

          <header className="space-y-3 border-b pb-8">
            <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
              {title}
            </h1>
            {description ? (
              <p className="text-pretty text-muted-foreground">{description}</p>
            ) : null}
            <p className="text-sm text-muted-foreground">
              Sürüm {LEGAL_VERSION.version} · Yürürlük tarihi: {formattedDate}
            </p>
          </header>

          {hasIncompleteControllerInfo() ? (
            <div className="mt-6 flex gap-3 rounded-[var(--radius)] border border-destructive/40 bg-destructive/5 p-4 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
              <p className="text-destructive">
                <strong>Yayına hazır değil:</strong> veri sorumlusu kimlik ve iletişim bilgileri
                henüz doldurulmadı (<code>src/content/legal.ts</code>). Bu bilgiler olmadan KVKK
                m.10, 6563 m.3 ve 5651 m.3 yükümlülükleri karşılanmaz.
              </p>
            </div>
          ) : null}

          <div className="legal-body mt-8 space-y-6">{children}</div>

          <nav aria-label="Diğer yasal belgeler" className="mt-12 border-t pt-8">
            <h2 className="mb-3 text-sm font-semibold">Diğer belgeler</h2>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {LEGAL_PAGES.map((page) => (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                  >
                    {page.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </main>

      <Footer />
    </div>
  );
}

/* --------------------------- content primitives --------------------------- */

export function LegalSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 space-y-3">
      <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
      {children}
    </section>
  );
}

export function LegalSubsection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2 pt-2">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </div>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="text-pretty leading-relaxed text-muted-foreground">{children}</p>;
}

export function List({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3 text-muted-foreground">
          <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function OrderedList({ items }: { items: ReactNode[] }) {
  return (
    <ol className="space-y-2.5">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3 text-muted-foreground">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary tabular-nums">
            {index + 1}
          </span>
          <span className="min-w-0">{item}</span>
        </li>
      ))}
    </ol>
  );
}

export function Callout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[var(--radius)] border-l-4 border-primary bg-accent/50 p-5">
      <p className="mb-1 font-semibold">{title}</p>
      <div className="text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

export function LegalTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius)] border">
      <table className="w-full min-w-[560px] text-sm">
        <thead>
          <tr className="bg-muted/60">
            {head.map((cell) => (
              <th key={cell} className="px-4 py-3 text-left font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t align-top">
              {row.map((cell, cellIndex) => (
                <td
                  key={cellIndex}
                  className={cellIndex === 0 ? "px-4 py-3 font-medium" : "px-4 py-3 text-muted-foreground"}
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
