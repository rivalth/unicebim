"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Loader2,
  PiggyBank,
  Sparkles,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { BUDGET_PRESETS, ONBOARDING_STEPS, WALLET_PRESETS, formatTRY } from "@unicebim/shared";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/brand/logo";
import { createWalletAction } from "@/app/actions/wallets";
import { updateMonthlyBudgetGoalAction } from "@/app/actions/transactions";
import { skipOnboardingAction } from "@/app/onboarding/actions";
import { ANALYTICS_EVENTS, track } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type StepId = (typeof ONBOARDING_STEPS)[number]["id"];

/**
 * Guided first run: welcome → monthly budget → first wallet → done.
 *
 * Each step writes through the same server actions the rest of the app uses, so
 * finishing the flow leaves a normally-configured account behind.
 */
export function OnboardingFlow({
  displayName,
  initialBudgetGoal,
  initialMealPrice,
  hasWallet,
}: {
  displayName: string | null;
  initialBudgetGoal: number | null;
  initialMealPrice: number | null;
  hasWallet: boolean;
}) {
  const router = useRouter();

  const [stepIndex, setStepIndex] = React.useState(0);
  const [budget, setBudget] = React.useState(
    initialBudgetGoal ? String(initialBudgetGoal) : "",
  );
  const [mealPrice, setMealPrice] = React.useState(
    initialMealPrice ? String(initialMealPrice) : "",
  );
  const [walletName, setWalletName] = React.useState<string>(WALLET_PRESETS[0]);
  const [walletBalance, setWalletBalance] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [pending, startTransition] = React.useTransition();

  const step = ONBOARDING_STEPS[stepIndex];
  const isLast = stepIndex === ONBOARDING_STEPS.length - 1;

  function next() {
    setError(null);
    setStepIndex((index) => {
      const nextIndex = Math.min(index + 1, ONBOARDING_STEPS.length - 1);
      track(ANALYTICS_EVENTS.onboardingStep, { step: ONBOARDING_STEPS[nextIndex].id });
      return nextIndex;
    });
  }

  function saveBudget() {
    setError(null);

    startTransition(async () => {
      const result = await updateMonthlyBudgetGoalAction({
        monthlyBudgetGoal: budget,
        mealPrice: mealPrice || null,
        nextIncomeDate: null,
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }
      next();
    });
  }

  function saveWallet() {
    setError(null);

    startTransition(async () => {
      const result = await createWalletAction({
        name: walletName,
        balance: walletBalance || 0,
        isDefault: true,
      });

      if (!result.ok) {
        setError(result.message);
        return;
      }
      next();
    });
  }

  function finish() {
    track(
      isLast ? ANALYTICS_EVENTS.onboardingCompleted : ANALYTICS_EVENTS.onboardingSkipped,
      { step: step.id },
    );

    startTransition(async () => {
      await skipOnboardingAction();
      router.replace("/dashboard");
    });
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-lg flex-col gap-8 px-5 py-10 sm:py-16">
      <header className="flex items-center justify-between">
        <Logo width={22} height={22} showText textClassName="text-sm" />
        {!isLast ? (
          <button
            type="button"
            onClick={finish}
            className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Şimdilik atla
          </button>
        ) : null}
      </header>

      <Stepper current={stepIndex} total={ONBOARDING_STEPS.length} />

      <section className="flex-1 space-y-6">
        <div className="space-y-2">
          <StepIcon id={step.id} />
          <h1 className="text-3xl font-bold tracking-tight">
            {step.id === "welcome" && displayName ? `Hoş geldin, ${displayName}!` : step.title}
          </h1>
          <p className="text-muted-foreground">{step.description}</p>
        </div>

        {step.id === "welcome" ? (
          <ul className="space-y-3">
            {[
              "Gelir ve giderlerini saniyeler içinde kaydet",
              "Bugün ne kadar harcayabileceğini gör",
              "Kira, abonelik ve sabit giderleri tek yerden takip et",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="size-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        ) : null}

        {step.id === "budget" ? (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="budget">Aylık bütçe hedefin</Label>
              <Input
                id="budget"
                inputMode="decimal"
                placeholder="8000"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {BUDGET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBudget(String(preset))}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition-colors",
                      budget === String(preset)
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-accent",
                    )}
                  >
                    {formatTRY(preset)}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mealPrice">Okul yemeği fiyatı (opsiyonel)</Label>
              <Input
                id="mealPrice"
                inputMode="decimal"
                placeholder="60"
                value={mealPrice}
                onChange={(event) => setMealPrice(event.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Bunu girersen bakiyeni &quot;kaç öğün&quot; olarak da gösteririz.
              </p>
            </div>
          </div>
        ) : null}

        {step.id === "wallet" ? (
          <div className="space-y-5">
            {hasWallet ? (
              <p className="rounded-[var(--radius)] border bg-accent/40 p-4 text-sm">
                Zaten bir cüzdanın var. İstersen bu adımı geçebilirsin.
              </p>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="walletName">Cüzdan adı</Label>
              <Input
                id="walletName"
                value={walletName}
                onChange={(event) => setWalletName(event.target.value)}
              />
              <div className="flex flex-wrap gap-2 pt-1">
                {WALLET_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setWalletName(preset)}
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-sm transition-colors",
                      walletName === preset
                        ? "border-primary bg-primary text-primary-foreground"
                        : "hover:bg-accent",
                    )}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="walletBalance">Şu anki bakiye</Label>
              <Input
                id="walletBalance"
                inputMode="decimal"
                placeholder="0"
                value={walletBalance}
                onChange={(event) => setWalletBalance(event.target.value)}
              />
            </div>
          </div>
        ) : null}

        {step.id === "done" ? (
          <div className="space-y-3 rounded-[var(--radius)] border bg-card p-5">
            <p className="text-sm text-muted-foreground">Kurulum özetin</p>
            <SummaryRow label="Aylık bütçe" value={budget ? formatTRY(Number(budget)) : "—"} />
            <SummaryRow
              label="Yemek fiyatı"
              value={mealPrice ? formatTRY(Number(mealPrice)) : "—"}
            />
            <SummaryRow label="Cüzdan" value={walletName || "—"} />
          </div>
        ) : null}

        {error ? <p className="text-sm text-destructive">{error}</p> : null}
      </section>

      <footer className="space-y-3">
        {step.id === "welcome" ? (
          <Button className="w-full" size="lg" onClick={next}>
            Başlayalım <ArrowRight className="size-4" />
          </Button>
        ) : null}

        {step.id === "budget" ? (
          <Button className="w-full" size="lg" onClick={saveBudget} disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Kaydet ve devam et
          </Button>
        ) : null}

        {step.id === "wallet" ? (
          <>
            <Button className="w-full" size="lg" onClick={saveWallet} disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              Cüzdanı oluştur
            </Button>
            <Button variant="ghost" className="w-full" onClick={next} disabled={pending}>
              Bu adımı geç
            </Button>
          </>
        ) : null}

        {step.id === "done" ? (
          <Button className="w-full" size="lg" onClick={finish} disabled={pending}>
            {pending ? <Loader2 className="size-4 animate-spin" /> : null}
            Panoya git
          </Button>
        ) : null}
      </footer>
    </main>
  );
}

function Stepper({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-2" aria-hidden="true">
      {Array.from({ length: total }).map((_, index) => (
        <span
          key={index}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors",
            index <= current ? "bg-primary" : "bg-muted",
          )}
        />
      ))}
    </div>
  );
}

function StepIcon({ id }: { id: StepId }) {
  const Icon = {
    welcome: Sparkles,
    budget: PiggyBank,
    wallet: Wallet,
    done: UtensilsCrossed,
  }[id];

  return (
    <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
      <Icon className="size-6" />
    </span>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold tabular-nums">{value}</span>
    </div>
  );
}
