/**
 * Name of the cookie that remembers "I'll set this up later".
 *
 * Onboarding completion itself is derived from the data (a budget goal or a
 * wallet exists), so no schema change is needed; this cookie only stops the
 * redirect from fighting a user who deliberately skipped it.
 */
export const ONBOARDING_SKIP_COOKIE = "unicebim_onboarding_skipped";

/** One year: skipping is a preference, not a session detail. */
export const ONBOARDING_SKIP_MAX_AGE = 60 * 60 * 24 * 365;
