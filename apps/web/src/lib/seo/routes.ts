/**
 * Single registry of publicly indexable routes.
 *
 * `sitemap.ts` and the navigation both read from here, so a new guide or tool
 * shows up in search without anyone remembering to edit the sitemap.
 */

export type PublicRoute = {
  path: string;
  /** Relative weight for search engines (0–1). */
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
};

export const MARKETING_ROUTES: PublicRoute[] = [
  { path: "/", priority: 1, changeFrequency: "weekly" },
  { path: "/araclar", priority: 0.9, changeFrequency: "weekly" },
  { path: "/rehber", priority: 0.9, changeFrequency: "weekly" },
  { path: "/demo", priority: 0.7, changeFrequency: "monthly" },
  { path: "/about", priority: 0.6, changeFrequency: "monthly" },
  { path: "/register", priority: 0.8, changeFrequency: "monthly" },
  { path: "/login", priority: 0.5, changeFrequency: "monthly" },
  { path: "/iletisim", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/kvkk-aydinlatma", priority: 0.3, changeFrequency: "yearly" },
  { path: "/cerez-politikasi", priority: 0.2, changeFrequency: "yearly" },
  { path: "/kvkk-basvuru", priority: 0.2, changeFrequency: "yearly" },
  { path: "/hesap-silme", priority: 0.2, changeFrequency: "yearly" },
];

/** Routes that must never be indexed (they need a session to mean anything). */
export const PRIVATE_ROUTE_PREFIXES = [
  "/dashboard",
  "/transactions",
  "/reports",
  "/profile",
  "/wallets",
  "/onboarding",
  "/auth",
  "/api",
];
