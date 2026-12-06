/**
 * Product analytics: a thin, provider-agnostic wrapper.
 *
 * The whole funnel is described by the handful of events below, so the same
 * names can be pointed at Plausible today and something else tomorrow without
 * touching call sites. Nothing is sent unless a domain is configured, which
 * keeps local development and CI silent.
 */

export const ANALYTICS_EVENTS = {
  signupStarted: "signup_started",
  signupCompleted: "signup_completed",
  loginCompleted: "login_completed",
  onboardingStep: "onboarding_step",
  onboardingSkipped: "onboarding_skipped",
  onboardingCompleted: "onboarding_completed",
  transactionCreated: "transaction_created",
  toolUsed: "tool_used",
  demoViewed: "demo_viewed",
  ctaClicked: "cta_clicked",
} as const;

export type AnalyticsEvent = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

/** Only primitives — analytics providers reject nested objects. */
export type AnalyticsProps = Record<string, string | number | boolean | undefined>;

type PlausibleFn = (event: string, options?: { props?: AnalyticsProps }) => void;

declare global {
  interface Window {
    plausible?: PlausibleFn & { q?: unknown[] };
  }
}

export function isAnalyticsEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN);
}

/**
 * Record a funnel event. Safe to call anywhere: server-side renders, disabled
 * analytics and blocked scripts all turn into no-ops rather than errors.
 */
export function track(event: AnalyticsEvent, props?: AnalyticsProps): void {
  if (typeof window === "undefined") return;

  const send = window.plausible;
  if (typeof send !== "function") return;

  try {
    send(event, props ? { props } : undefined);
  } catch {
    // Analytics must never break a user flow.
  }
}
