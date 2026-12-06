"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlarmClock,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { categoryColor, formatTRY } from "@unicebim/shared";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CategoryBadge } from "@/components/ui/category-badge";
import { HeroCard, HeroLabel, HeroValue } from "@/components/ui/hero-card";
import { StatCard } from "@/components/ui/stat-card";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";

/**
 * A realistic month for a student on a scholarship, used to let visitors see
 * the product before creating an account. The numbers are fictional but
 * internally consistent: totals, the daily limit and the breakdown all derive
 * from the same transaction list.
 */
const TRANSACTIONS = [
  { id: "1", description: "Yemekhane", category: "Beslenme", amount: 60, type: "expense", date: "28.08" },
  { id: "2", description: "Otobüs kartı yükleme", category: "Ulaşım", amount: 250, type: "expense", date: "27.08" },
  { id: "3", description: "Kahve", category: "Sosyal/Keyif", amount: 95, type: "expense", date: "27.08" },
  { id: "4", description: "Market", category: "Beslenme", amount: 640, type: "expense", date: "25.08" },
  { id: "5", description: "Fotokopi", category: "Okul", amount: 120, type: "expense", date: "24.08" },
  { id: "6", description: "KYK bursu", category: "KYK/Burs", amount: 3500, type: "income", date: "10.08" },
  { id: "7", description: "Aile harçlığı", category: "Aile Harçlığı", amount: 4000, type: "income", date: "05.08" },
  { id: "8", description: "Kira (payım)", category: "Sabitler", amount: 4200, type: "expense", date: "03.08" },
] as const;

const WALLETS = [
  { name: "Banka", balance: 1840 },
  { name: "Nakit", balance: 260 },
];

const UPCOMING = [
  { name: "Elektrik faturası", amount: 420, days: 3 },
  { name: "İnternet", amount: 320, days: 9 },
];

const MEAL_PRICE = 60;
const REMAINING_DAYS = 4;

export function DemoDashboard() {
  React.useEffect(() => {
    track(ANALYTICS_EVENTS.demoViewed);
  }, []);

  const income = TRANSACTIONS.filter((item) => item.type === "income").reduce(
    (sum, item) => sum + item.amount,
    0,
  );
  const expense = TRANSACTIONS.filter((item) => item.type === "expense").reduce(
    (sum, item) => sum + item.amount,
    0,
  );

  const walletTotal = WALLETS.reduce((sum, wallet) => sum + wallet.balance, 0);
  const reserved = UPCOMING.reduce((sum, payment) => sum + payment.amount, 0);
  const safeToSpend = walletTotal - reserved;
  const dailyLimit = Math.max(0, Math.round(safeToSpend / REMAINING_DAYS));
  const meals = Math.floor(safeToSpend / MEAL_PRICE);

  const byCategory = new Map<string, number>();
  for (const item of TRANSACTIONS) {
    if (item.type !== "expense") continue;
    byCategory.set(item.category, (byCategory.get(item.category) ?? 0) + item.amount);
  }
  const breakdown = [...byCategory.entries()]
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      <HeroCard>
        <HeroLabel>Harcanabilir bakiye</HeroLabel>
        <HeroValue className="mt-1">{formatTRY(safeToSpend)}</HeroValue>

        <dl className="mt-5 grid gap-x-8 gap-y-3 border-t border-white/25 pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="opacity-80">Bugünlük limit</dt>
            <dd className="font-semibold tabular-nums">{formatTRY(dailyLimit)}</dd>
          </div>
          <div>
            <dt className="opacity-80">Kalan gün</dt>
            <dd className="font-semibold tabular-nums">{REMAINING_DAYS}</dd>
          </div>
          <div>
            <dt className="opacity-80">Rezerve edilen</dt>
            <dd className="font-semibold tabular-nums">{formatTRY(reserved)}</dd>
          </div>
        </dl>
      </HeroCard>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={ArrowDownLeft}
          label="Bu ay gelir"
          value={formatTRY(income)}
          tone="income"
        />
        <StatCard
          icon={ArrowUpRight}
          label="Bu ay gider"
          value={formatTRY(expense)}
          tone="expense"
        />
        <StatCard
          icon={Wallet}
          label="Cüzdan toplamı"
          value={formatTRY(walletTotal)}
          hint={WALLETS.map((wallet) => `${wallet.name}: ${formatTRY(wallet.balance)}`).join(" · ")}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="flex items-center gap-2">
              <UtensilsCrossed className="size-4 text-primary" aria-hidden="true" />
              <h2 className="font-semibold">Yemekhane endeksi</h2>
            </div>
            <p className="text-3xl font-extrabold tracking-tight tabular-nums">{meals} öğün</p>
            <p className="text-sm text-muted-foreground">
              Kalan paran, {formatTRY(MEAL_PRICE)} olan okul yemeğinden {meals} tane eder. Lira
              yerine öğün olarak düşünmek harcama kararını değiştirir.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="flex items-center gap-2">
              <CalendarClock className="size-4 text-primary" aria-hidden="true" />
              <h2 className="font-semibold">Yaklaşan ödemeler</h2>
            </div>
            <ul className="space-y-3">
              {UPCOMING.map((payment) => (
                <li key={payment.name} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-sm">
                    <AlarmClock
                      className={
                        payment.days <= 3
                          ? "size-3.5 text-[hsl(var(--warning))]"
                          : "size-3.5 text-muted-foreground"
                      }
                      aria-hidden="true"
                    />
                    {payment.name}
                  </span>
                  <span className="text-right">
                    <span className="block font-semibold tabular-nums">
                      {formatTRY(payment.amount)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {payment.days} gün kaldı
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">
              Bu tutarlar bakiyeden düşülür; harcanabilir bakiye onlarsız hesaplanır.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-4 pt-6">
          <h2 className="font-semibold">Nereye gitti?</h2>
          <div className="space-y-3">
            {breakdown.map((item) => {
              const share = expense > 0 ? item.total / expense : 0;
              return (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: categoryColor(item.category) }}
                        aria-hidden="true"
                      />
                      {item.category}
                    </span>
                    <span className="font-semibold tabular-nums">{formatTRY(item.total)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.round(share * 100)}%`,
                        backgroundColor: categoryColor(item.category),
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <h2 className="mb-4 font-semibold">Son işlemler</h2>
          <ul className="divide-y">
            {TRANSACTIONS.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3">
                <CategoryBadge category={item.category} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.category} · {item.date}
                  </p>
                </div>
                <span
                  className={
                    item.type === "income"
                      ? "font-semibold tabular-nums text-[hsl(var(--success))]"
                      : "font-semibold tabular-nums"
                  }
                >
                  {item.type === "income" ? "+" : "−"}
                  {formatTRY(item.amount)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-lg font-semibold">Bu pano senin verilerinle dolsun</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Kurulum bir dakika sürüyor: bütçeni gir, ilk cüzdanını ekle, harcamaları kaydetmeye
            başla.
          </p>
          <Button asChild size="lg">
            <Link href="/register">
              Ücretsiz hesap oluştur <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
