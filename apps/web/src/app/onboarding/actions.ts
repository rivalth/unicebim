"use server";

import { cookies } from "next/headers";

import { ONBOARDING_SKIP_COOKIE, ONBOARDING_SKIP_MAX_AGE } from "@/lib/onboarding";

/**
 * Remember that the user has been through (or dismissed) the setup flow, so the
 * dashboard stops redirecting them back into it.
 */
export async function skipOnboardingAction(): Promise<void> {
  const cookieStore = await cookies();

  cookieStore.set(ONBOARDING_SKIP_COOKIE, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ONBOARDING_SKIP_MAX_AGE,
  });
}
