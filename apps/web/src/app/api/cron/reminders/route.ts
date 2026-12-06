import type { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

import { envPublic } from "@/lib/env/public";
import { getRequestId } from "@/lib/http/request-id";
import { jsonOk, jsonError } from "@/lib/http/response";
import { logger } from "@/lib/logger";
import { isEmailEnabled, sendEmail } from "@/lib/email";
import { firstTransactionNudgeEmail, incomeDayEmail } from "@/lib/email/templates";
import type { Database } from "@/lib/supabase/types";

/**
 * POST /api/cron/reminders
 *
 * Daily job behind the lifecycle emails:
 *  - accounts that are three days old and still have no transactions
 *  - accounts whose recorded income date is tomorrow
 *
 * Protected by a shared secret rather than a session, because it is called by a
 * scheduler. Requires the service role key: it deliberately reads across users,
 * which RLS would otherwise (correctly) prevent.
 */
export async function POST(request: NextRequest) {
  const requestId = getRequestId(request.headers);

  const secret = process.env.CRON_SECRET;
  const provided = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");

  if (!secret || provided !== secret) {
    return jsonError(401, { message: "Unauthorized", code: "UNAUTHORIZED", requestId });
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) {
    return jsonError(503, {
      message: "SUPABASE_SERVICE_ROLE_KEY tanımlı değil; hatırlatmalar gönderilemez.",
      code: "INTERNAL_ERROR",
      requestId,
    });
  }

  const admin = createClient<Database>(envPublic.NEXT_PUBLIC_SUPABASE_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  const tomorrowYmd = tomorrow.toISOString().slice(0, 10);

  let nudged = 0;
  let incomeReminders = 0;

  try {
    // --- income day is tomorrow ------------------------------------------
    const { data: incomeProfiles, error: incomeError } = await admin
      .from("profiles")
      .select("id, full_name, next_income_date, monthly_fixed_expenses")
      .eq("next_income_date", tomorrowYmd);

    if (incomeError) {
      logger.error("cron.reminders income query failed", {
        requestId,
        code: incomeError.code,
        message: incomeError.message,
      });
    }

    for (const profile of incomeProfiles ?? []) {
      const email = await resolveEmail(admin, profile.id);
      if (!email) continue;

      const sent = await sendEmail(
        incomeDayEmail(email, profile.full_name, {
          fixedExpenses:
            typeof profile.monthly_fixed_expenses === "number"
              ? profile.monthly_fixed_expenses
              : Number(profile.monthly_fixed_expenses) || null,
        }),
      );
      if (sent) incomeReminders += 1;
    }

    // --- signed up three days ago, still no transactions -----------------
    // Signup time lives in `auth.users`, not in `profiles`, so the cohort is
    // read from the admin API. One page is plenty at current volumes; if that
    // changes this should move to a SQL function.
    const windowStart = new Date(today);
    windowStart.setUTCDate(windowStart.getUTCDate() - 3);
    windowStart.setUTCHours(0, 0, 0, 0);

    const windowEnd = new Date(windowStart);
    windowEnd.setUTCDate(windowEnd.getUTCDate() + 1);

    const { data: userPage, error: usersError } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });

    if (usersError) {
      logger.error("cron.reminders listUsers failed", { requestId, message: usersError.message });
    }

    const cohort = (userPage?.users ?? []).filter((user) => {
      if (!user.email || !user.created_at) return false;
      const createdAt = new Date(user.created_at).getTime();
      return createdAt >= windowStart.getTime() && createdAt < windowEnd.getTime();
    });

    for (const user of cohort) {
      const { count } = await admin
        .from("transactions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id);

      if ((count ?? 0) > 0) continue;

      const { data: profile } = await admin
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();

      const sent = await sendEmail(
        firstTransactionNudgeEmail(user.email as string, profile?.full_name ?? null),
      );
      if (sent) nudged += 1;
    }
  } catch (error) {
    logger.error("cron.reminders unexpected error", {
      requestId,
      message: error instanceof Error ? error.message : "unknown",
    });
    return jsonError(500, { message: "Hatırlatmalar işlenemedi.", code: "INTERNAL_ERROR", requestId });
  }

  return jsonOk(
    {
      emailProvider: isEmailEnabled() ? "configured" : "disabled",
      incomeReminders,
      firstTransactionNudges: nudged,
    },
    requestId,
  );
}

/** Emails live in `auth.users`, which is only reachable with the service role. */
async function resolveEmail(
  admin: ReturnType<typeof createClient<Database>>,
  userId: string,
): Promise<string | null> {
  const { data, error } = await admin.auth.admin.getUserById(userId);
  if (error || !data.user?.email) return null;
  return data.user.email;
}
