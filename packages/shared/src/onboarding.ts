import type { Profile } from "./types/domain";

/**
 * Onboarding state is derived, not stored: a brand new account has no budget
 * goal and no wallets. That keeps the flow working without a schema migration,
 * and finishing the steps naturally clears the condition.
 */
export function needsOnboarding(input: {
  profile: Pick<Profile, "monthly_budget_goal"> | null;
  walletCount: number;
}): boolean {
  const hasBudget =
    input.profile?.monthly_budget_goal != null && input.profile.monthly_budget_goal > 0;
  return !hasBudget && input.walletCount === 0;
}

export type OnboardingStepId = "welcome" | "budget" | "wallet" | "done";

export type OnboardingStep = {
  id: OnboardingStepId;
  title: string;
  description: string;
};

/** Copy for the setup flow, shared so web and mobile tell the same story. */
export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Hoş geldin!",
    description:
      "unicebim, bursunu ve harçlığını ay sonuna kadar götürmene yardım eder. Kurulum 1 dakika sürer.",
  },
  {
    id: "budget",
    title: "Aylık bütçen",
    description:
      "Bir ayda harcamayı planladığın tutarı yaz. Panoda ne kadarını kullandığını takip edeceğiz.",
  },
  {
    id: "wallet",
    title: "İlk cüzdanın",
    description:
      "Paranın durduğu yeri ekle: nakit, banka hesabı ya da kart. Sonradan istediğin kadar ekleyebilirsin.",
  },
  {
    id: "done",
    title: "Hazırsın",
    description: "İlk işlemini ekleyerek başlayabilirsin. İyi bütçelemeler!",
  },
];

/** Suggested budgets, so the first field is never a blank page. */
export const BUDGET_PRESETS = [3000, 5000, 8000, 12000] as const;

/** Suggested first wallet names. */
export const WALLET_PRESETS = ["Nakit", "Banka", "Kart"] as const;
