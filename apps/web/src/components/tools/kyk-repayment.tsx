"use client";

import * as React from "react";
import { formatTRY } from "@unicebim/shared";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";

const MONTH_NAMES = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

function addMonths(date: Date, months: number): Date {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

function formatMonth(date: Date): string {
  return `${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Estimates the repayment of a KYK student loan.
 *
 * The official rules are: repayment starts two years after graduation, runs for
 * as many months as the loan was received, and the principal is revalued with
 * inflation. The inflation figure is an input rather than a constant because
 * it is the one number nobody can know in advance — and hardcoding it would
 * quietly go stale.
 */
export function KykRepaymentCalculator() {
  const [monthly, setMonthly] = React.useState("");
  const [months, setMonths] = React.useState("48");
  const [graduationYear, setGraduationYear] = React.useState(String(new Date().getFullYear()));
  const [inflation, setInflation] = React.useState("35");

  const parsed = {
    monthly: Number(monthly.replace(",", ".")) || 0,
    months: Number(months) || 0,
    graduationYear: Number(graduationYear) || new Date().getFullYear(),
    inflation: Number(inflation.replace(",", ".")) || 0,
  };

  const principal = parsed.monthly * parsed.months;

  // Revaluation runs from graduation through the two grace years and the
  // repayment period itself; the midpoint of the repayment window is a fair
  // approximation for an instalment plan.
  const graceYears = 2;
  const repaymentYears = parsed.months / 12;
  const revaluationYears = graceYears + repaymentYears / 2;
  const growth = Math.pow(1 + parsed.inflation / 100, revaluationYears);

  const totalDebt = principal * growth;
  const instalment = parsed.months > 0 ? totalDebt / parsed.months : 0;

  const graduation = new Date(parsed.graduationYear, 5, 30);
  const firstPayment = addMonths(graduation, graceYears * 12);
  const lastPayment = addMonths(firstPayment, Math.max(0, parsed.months - 1));

  const hasResult = principal > 0;

  React.useEffect(() => {
    if (hasResult) track(ANALYTICS_EVENTS.toolUsed, { tool: "kyk-geri-odeme" });
    // Fire once per meaningful input set, not on every keystroke.
  }, [hasResult]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <Card>
        <CardContent className="space-y-5 pt-6">
          <div className="space-y-2">
            <Label htmlFor="monthly">Aylık aldığın kredi tutarı</Label>
            <Input
              id="monthly"
              inputMode="decimal"
              placeholder="2000"
              value={monthly}
              onChange={(event) => setMonthly(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Her ay hesabına yatan öğrenim kredisi. Burs geri ödenmez, onu buraya yazma.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="months">Kaç ay kredi aldın?</Label>
            <Input
              id="months"
              inputMode="numeric"
              placeholder="48"
              value={months}
              onChange={(event) => setMonths(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              4 yıllık bölümde genelde 8 dönem × 5 ay ≈ 40–48 ay.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="graduationYear">Mezuniyet yılı</Label>
            <Input
              id="graduationYear"
              inputMode="numeric"
              value={graduationYear}
              onChange={(event) => setGraduationYear(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="inflation">Yıllık enflasyon varsayımı (%)</Label>
            <Input
              id="inflation"
              inputMode="decimal"
              value={inflation}
              onChange={(event) => setInflation(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Borç, geri ödeme dönemine kadar güncellenir. Resmî hesap TÜFE&apos;ye göre yapılır;
              burası tahmindir.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card>
          <CardContent className="space-y-4 pt-6">
            {hasResult ? (
              <>
                <div>
                  <p className="text-sm text-muted-foreground">Tahmini aylık taksit</p>
                  <p className="text-4xl font-extrabold tracking-tight tabular-nums">
                    {formatTRY(instalment)}
                  </p>
                </div>

                <dl className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Çekilen anapara</dt>
                    <dd className="font-semibold tabular-nums">{formatTRY(principal)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Güncellenmiş toplam borç</dt>
                    <dd className="font-semibold tabular-nums">{formatTRY(totalDebt)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Ödemesiz dönem biter</dt>
                    <dd className="font-semibold">{formatMonth(firstPayment)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Son taksit</dt>
                    <dd className="font-semibold">{formatMonth(lastPayment)}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Taksit sayısı</dt>
                    <dd className="font-semibold tabular-nums">{parsed.months}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Toplam artış</dt>
                    <dd className="font-semibold tabular-nums">
                      {formatTRY(Math.max(0, totalDebt - principal))}
                    </dd>
                  </div>
                </dl>
              </>
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Aylık kredi tutarını gir, hesap anında güncellensin.
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="border-dashed">
          <CardContent className="space-y-3 pt-6 text-sm text-muted-foreground">
            <p>
              <strong className="text-foreground">Bu bir tahmindir.</strong> Kesin borç ve taksit
              bilgisi e-Devlet üzerindeki KYK ekranında görünür. Hesap; iki yıllık ödemesiz dönem,
              kredi alınan ay sayısı kadar taksit ve enflasyona göre güncelleme kuralına dayanır.
            </p>
            <p>
              Mezuniyet sonrası bu taksiti bütçene şimdiden sabit gider olarak eklemek, ilk ödeme
              geldiğinde sürpriz yaşamanı engeller.
            </p>
            <Button asChild size="sm">
              <a href="/register">Taksiti bütçende takip et</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
