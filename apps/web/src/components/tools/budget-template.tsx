"use client";

import * as React from "react";
import { ArrowRight, Download, RotateCcw } from "lucide-react";
import { formatTRY } from "@unicebim/shared";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";

type Category = {
  key: string;
  label: string;
  /** Suggested share of income, in percent. */
  suggested: number;
  note: string;
  color: string;
};

const CATEGORIES: Category[] = [
  { key: "housing", label: "Barınma (kira/yurt + fatura)", suggested: 40, note: "Şehre göre en çok değişen kalem", color: "#A78BFA" },
  { key: "food", label: "Beslenme", suggested: 22, note: "Yemekhane kullanımı bu oranı düşürür", color: "#FBBF24" },
  { key: "transport", label: "Ulaşım", suggested: 8, note: "Öğrenci abonmanı neredeyse her zaman ucuz", color: "#38BDF8" },
  { key: "social", label: "Sosyal ve keyfi", suggested: 12, note: "Sıfırlamak yerine sınır koy", color: "#E879F9" },
  { key: "school", label: "Okul (kitap, kırtasiye)", suggested: 8, note: "Dönem başında yığılır", color: "#34D399" },
  { key: "buffer", label: "Kenara ayrılan", suggested: 10, note: "Beklenmedik gider ve acil durum", color: "#0057E8" },
];

/**
 * Turns a monthly income into an editable budget table.
 *
 * The suggested split is a starting point, not a rule — every row is editable,
 * and the total shows immediately when the plan no longer adds up to 100%.
 */
export function BudgetTemplate() {
  const [income, setIncome] = React.useState("");
  const [shares, setShares] = React.useState<Record<string, number>>(
    Object.fromEntries(CATEGORIES.map((category) => [category.key, category.suggested])),
  );

  const parsedIncome = Number(income.replace(",", ".")) || 0;
  const totalShare = Object.values(shares).reduce((sum, value) => sum + value, 0);
  const remaining = 100 - totalShare;
  const hasIncome = parsedIncome > 0;

  React.useEffect(() => {
    // Counts a tool as "used" once real input arrives, not on every keystroke.
    if (hasIncome) track(ANALYTICS_EVENTS.toolUsed, { tool: "butce-sablonu" });
  }, [hasIncome]);

  function downloadCsv() {
    const rows = [
      ["Kalem", "Oran (%)", "Aylık tutar (TL)"],
      ...CATEGORIES.map((category) => [
        category.label,
        String(shares[category.key] ?? 0),
        ((parsedIncome * (shares[category.key] ?? 0)) / 100).toFixed(2),
      ]),
      ["TOPLAM", String(totalShare), ((parsedIncome * totalShare) / 100).toFixed(2)],
    ];

    // Excel opens UTF-8 CSV correctly only with a BOM.
    const csv = "﻿" + rows.map((row) => row.join(";")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "unicebim-butce-sablonu.csv";
    link.click();
    URL.revokeObjectURL(url);

    track(ANALYTICS_EVENTS.toolUsed, { tool: "butce-sablonu", action: "download" });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-wrap items-end gap-4 pt-6">
          <div className="min-w-[220px] flex-1 space-y-2">
            <Label htmlFor="income">Aylık gelirin</Label>
            <Input
              id="income"
              inputMode="decimal"
              placeholder="8000"
              value={income}
              onChange={(event) => setIncome(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Burs, harçlık, part-time iş — hepsinin toplamı.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() =>
              setShares(
                Object.fromEntries(CATEGORIES.map((category) => [category.key, category.suggested])),
              )
            }
          >
            <RotateCcw className="size-4" /> Önerilen dağılıma dön
          </Button>

          <Button type="button" onClick={downloadCsv} disabled={parsedIncome <= 0}>
            <Download className="size-4" /> CSV indir
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-5 pt-6">
          {CATEGORIES.map((category) => {
            const share = shares[category.key] ?? 0;
            const amount = (parsedIncome * share) / 100;

            return (
              <div key={category.key} className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2.5 rounded-full"
                      style={{ backgroundColor: category.color }}
                      aria-hidden="true"
                    />
                    <Label htmlFor={`share-${category.key}`} className="font-medium">
                      {category.label}
                    </Label>
                  </div>
                  <span className="text-lg font-bold tabular-nums">{formatTRY(amount)}</span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    id={`share-${category.key}`}
                    type="range"
                    min={0}
                    max={60}
                    step={1}
                    value={share}
                    onChange={(event) =>
                      setShares((prev) => ({ ...prev, [category.key]: Number(event.target.value) }))
                    }
                    className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-muted accent-primary"
                    aria-label={`${category.label} oranı`}
                  />
                  <span className="w-12 text-right text-sm font-semibold tabular-nums">
                    %{share}
                  </span>
                </div>

                <p className="text-xs text-muted-foreground">{category.note}</p>
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
            <span className="text-sm text-muted-foreground">Toplam</span>
            <span
              className={
                remaining === 0
                  ? "font-semibold tabular-nums"
                  : "font-semibold tabular-nums text-destructive"
              }
            >
              %{totalShare}
              {remaining !== 0 ? (
                <span className="ml-2 text-sm font-normal">
                  ({remaining > 0 ? `%${remaining} dağıtılmadı` : `%${-remaining} fazla`})
                </span>
              ) : null}
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardContent className="space-y-3 pt-6 text-sm text-muted-foreground">
          <p>
            Şablon planı verir, takip etmez. Gerçek harcamanın plana uyup uymadığını görmek için
            kalemleri uygulamaya taşı: aylık hedefini gir, harcadıkça kalan bütçen otomatik güncellensin.
          </p>
          <Button asChild size="sm">
            <a href="/register">
              Bu bütçeyi uygulamada kur <ArrowRight className="ml-2 size-4" />
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
