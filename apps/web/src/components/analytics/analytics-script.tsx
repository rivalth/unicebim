import Script from "next/script";

/**
 * Loads the analytics script only when a domain is configured.
 *
 * Plausible is cookieless, so this needs no consent banner under KVKK/GDPR.
 * Pageviews are automatic; custom funnel events go through `track()` in
 * `@/lib/analytics`.
 */
export function AnalyticsScript() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!domain) return null;

  const host = process.env.NEXT_PUBLIC_PLAUSIBLE_HOST || "https://plausible.io";

  return (
    <Script
      defer
      data-domain={domain}
      src={`${host}/js/script.outbound-links.js`}
      strategy="afterInteractive"
    />
  );
}
