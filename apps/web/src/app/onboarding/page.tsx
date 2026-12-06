import { redirect } from "next/navigation";
import { cookies } from "next/headers";

import { OnboardingFlow } from "@/app/onboarding/onboarding-flow";
import { ONBOARDING_SKIP_COOKIE } from "@/lib/onboarding";
import { createSupabaseServerClient, getCachedUser } from "@/lib/supabase/server";
import { mapProfileRow } from "@/lib/supabase/mappers";

export const metadata = {
  title: "Kuruluma başla",
  description: "unicebim hesabını birkaç adımda kullanıma hazır hale getir.",
};

export default async function OnboardingPage() {
  const user = await getCachedUser();
  if (!user) redirect("/login");

  const supabase = await createSupabaseServerClient();

  const [{ data: profileRow }, { count: walletCount }] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, full_name, monthly_budget_goal, monthly_fixed_expenses, meal_price, next_income_date, avatar_url",
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("wallets").select("id", { count: "exact", head: true }).eq("user_id", user.id),
  ]);

  const profile = mapProfileRow(profileRow);

  // Nothing left to set up — don't make an existing user repeat the tour.
  const alreadySetUp =
    (profile?.monthly_budget_goal != null && profile.monthly_budget_goal > 0) ||
    (walletCount ?? 0) > 0;

  const skipped = (await cookies()).get(ONBOARDING_SKIP_COOKIE)?.value === "1";

  if (alreadySetUp && skipped) redirect("/dashboard");

  const displayName =
    profile?.full_name ??
    (typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : null);

  return (
    <OnboardingFlow
      displayName={displayName}
      initialBudgetGoal={profile?.monthly_budget_goal ?? null}
      initialMealPrice={profile?.meal_price ?? null}
      hasWallet={(walletCount ?? 0) > 0}
    />
  );
}
