import type { ComponentType, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Building blocks shared by every marketing page (landing, tools, guides), so
 * the public site keeps one rhythm instead of each page inventing its own.
 */

export function Section({
  children,
  className,
  id,
  bleed = false,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  /** Full-width tinted band instead of the default page background. */
  bleed?: boolean;
}) {
  return (
    <section id={id} className={cn(bleed && "bg-accent/40", "scroll-mt-20")}>
      <div className={cn("mx-auto w-full max-w-5xl px-6 py-16 sm:py-24", className)}>
        {children}
      </div>
    </section>
  );
}

export function SectionIntro({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
}) {
  return (
    <div
      className={cn(
        "mb-12 space-y-3",
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl",
      )}
    >
      {eyebrow ? (
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
      ) : null}
      <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
      {description ? <p className="text-pretty text-muted-foreground">{description}</p> : null}
    </div>
  );
}

/**
 * Closing call to action. Every marketing page ends with the same one so the
 * next step is never a dead end.
 */
export function CtaSection({
  title = "Bugün başla, ilk işlemini 30 saniyede kaydet",
  description = "Ücretsiz. Kart istemiyoruz, reklam göstermiyoruz.",
  primaryHref = "/register",
  primaryLabel = "Ücretsiz hesap oluştur",
}: {
  title?: string;
  description?: string;
  primaryHref?: string;
  primaryLabel?: string;
}) {
  return (
    <Section>
      <div className="rounded-[calc(var(--radius)+0.4rem)] bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
        <h2 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
        <p className="mx-auto mt-3 max-w-xl text-pretty opacity-90">{description}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" variant="secondary">
            <Link href={primaryHref}>
              {primaryLabel} <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
          >
            <Link href="/demo">Önce demoyu gör</Link>
          </Button>
        </div>
      </div>
    </Section>
  );
}

/** Numbered step, used where the order genuinely matters. */
export function Step({
  index,
  title,
  children,
}: {
  index: number;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="relative flex gap-4">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground tabular-nums">
        {index}
      </span>
      <div className="space-y-1 pt-1">
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

export function FeatureRow({
  icon: Icon,
  title,
  description,
  bullets,
}: {
  icon: ComponentType<{ className?: string }>;
  title: string;
  description: string;
  bullets?: string[];
}) {
  return (
    <div className="space-y-3 rounded-[var(--radius)] border bg-card p-6">
      <span className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Icon className="size-5" />
      </span>
      <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
      {bullets ? (
        <ul className="space-y-1.5 pt-1 text-sm text-muted-foreground">
          {bullets.map((bullet) => (
            <li key={bullet} className="flex gap-2">
              <span className="mt-2 size-1 shrink-0 rounded-full bg-primary" aria-hidden="true" />
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/** Breadcrumb strip for sub-pages; also feeds the BreadcrumbList schema. */
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Sayfa yolu" className="mb-6 text-sm text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {item.href ? (
              <Link href={item.href} className="hover:text-foreground">
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground">{item.label}</span>
            )}
            {index < items.length - 1 ? <span aria-hidden="true">/</span> : null}
          </li>
        ))}
      </ol>
    </nav>
  );
}
