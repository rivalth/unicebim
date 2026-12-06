"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { formatTRY } from "@unicebim/shared";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Field = { key: string; label: string; hint?: string; initial: string };

const DORM_FIELDS: Field[] = [
  { key: "fee", label: "Aylık yurt ücreti", initial: "" },
  { key: "food", label: "Yemek (yurt dışı harcamalar dahil)", initial: "" },
  { key: "transport", label: "Ulaşım", hint: "Kampüse yakınsa düşük olur", initial: "" },
  { key: "other", label: "Diğer (çamaşır, ortak alan vb.)", initial: "" },
];

const RENT_FIELDS: Field[] = [
  { key: "rent", label: "Kira (senin payın)", hint: "Ev arkadaşıyla bölüyorsan kendi payını yaz", initial: "" },
  { key: "bills", label: "Faturalar + aidat (payın)", initial: "" },
  { key: "groceries", label: "Market ve yemek", initial: "" },
  { key: "transport", label: "Ulaşım", initial: "" },
  { key: "setup", label: "Kurulum masrafı (aylığa bölünmüş)", hint: "Depozito ve eşyayı 12'ye bölerek yaz", initial: "" },
];

function sum(values: Record<string, string>): number {
  return Object.values(values).reduce((total, value) => {
    const parsed = Number(String(value).replace(",", "."));
    return total + (Number.isFinite(parsed) ? parsed : 0);
  }, 0);
}

/**
 * Side-by-side monthly cost of a dorm versus renting.
 *
 * The comparison people get wrong is not rent itself — it is everything around
 * it, so the form forces both columns to account for food, transport and setup
 * costs rather than comparing a dorm fee against a rent figure alone.
 */
export function DormVsRentCalculator() {
  const [dorm, setDorm] = React.useState<Record<string, string>>(
    Object.fromEntries(DORM_FIELDS.map((field) => [field.key, field.initial])),
  );
  const [rent, setRent] = React.useState<Record<string, string>>(
    Object.fromEntries(RENT_FIELDS.map((field) => [field.key, field.initial])),
  );

  const dormTotal = sum(dorm);
  const rentTotal = sum(rent);
  const hasResult = dormTotal > 0 && rentTotal > 0;
  const difference = rentTotal - dormTotal;
  const cheaper = difference === 0 ? null : difference > 0 ? "dorm" : "rent";

  React.useEffect(() => {
    if (hasResult) track(ANALYTICS_EVENTS.toolUsed, { tool: "yurt-mu-ev-mi" });
  }, [hasResult]);

  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <Column
          title="Yurt"
          total={dormTotal}
          highlighted={cheaper === "dorm"}
          fields={DORM_FIELDS}
          values={dorm}
          onChange={(key, value) => setDorm((prev) => ({ ...prev, [key]: value }))}
        />
        <Column
          title="Ev"
          total={rentTotal}
          highlighted={cheaper === "rent"}
          fields={RENT_FIELDS}
          values={rent}
          onChange={(key, value) => setRent((prev) => ({ ...prev, [key]: value }))}
        />
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          {hasResult ? (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <p className="text-lg font-semibold">
                  {cheaper === "dorm" ? "Yurt daha ucuz" : "Ev daha ucuz"}
                </p>
                <p className="text-3xl font-extrabold tracking-tight tabular-nums">
                  {formatTRY(Math.abs(difference))}
                  <span className="ml-2 text-sm font-medium text-muted-foreground">/ ay</span>
                </p>
              </div>

              <p className="text-sm text-muted-foreground">
                Bir öğretim yılı (9 ay) boyunca fark{" "}
                <strong className="text-foreground tabular-nums">
                  {formatTRY(Math.abs(difference) * 9)}
                </strong>
                , 12 ay boyunca{" "}
                <strong className="text-foreground tabular-nums">
                  {formatTRY(Math.abs(difference) * 12)}
                </strong>
                .
              </p>

              <div className="rounded-[var(--radius)] bg-accent/50 p-4 text-sm text-muted-foreground">
                Para tek kriter değil: yurtta yemek ve fatura sabit, evde ise mutfak ve zaman
                yönetimi sana kalıyor. Fark küçükse (aylık gelirinin %5&apos;inden azsa) kararı
                konfor ve ulaşım süresine göre vermek daha mantıklı.
              </div>

              <Button asChild size="sm">
                <a href="/register">
                  Seçtiğin senaryoyu takip et <ArrowRight className="ml-2 size-4" />
                </a>
              </Button>
            </>
          ) : (
            <p className="py-4 text-center text-sm text-muted-foreground">
              İki tarafı da doldur; karşılaştırma anında çıkar.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Column({
  title,
  total,
  fields,
  values,
  onChange,
  highlighted,
}: {
  title: string;
  total: number;
  fields: Field[];
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
  highlighted: boolean;
}) {
  return (
    <Card className={cn(highlighted && "border-primary ring-1 ring-primary/30")}>
      <CardContent className="space-y-4 pt-6">
        <div className="flex items-baseline justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <span className="text-lg font-bold tabular-nums">{formatTRY(total)}</span>
        </div>

        {fields.map((field) => (
          <div key={field.key} className="space-y-1.5">
            <Label htmlFor={`${title}-${field.key}`}>{field.label}</Label>
            <Input
              id={`${title}-${field.key}`}
              inputMode="decimal"
              placeholder="0"
              value={values[field.key] ?? ""}
              onChange={(event) => onChange(field.key, event.target.value)}
            />
            {field.hint ? <p className="text-xs text-muted-foreground">{field.hint}</p> : null}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
