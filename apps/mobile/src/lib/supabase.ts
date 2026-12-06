import { AppState } from "react-native";
import { createClient } from "@supabase/supabase-js";

import { env } from "@/lib/env";
import { secureStorage } from "@/lib/secure-storage";

/**
 * Supabase client for the mobile app.
 *
 * It is used **only for authentication** (sign in/up/out and token refresh).
 * All data access goes through the web API with the resulting access token as
 * a bearer, so business rules stay in one place.
 */
export const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
  auth: {
    storage: secureStorage,
    autoRefreshToken: true,
    persistSession: true,
    // Native apps never carry the session in the URL.
    detectSessionInUrl: false,
  },
});

// Refresh tokens while the app is in the foreground only.
AppState.addEventListener("change", (state) => {
  if (state === "active") {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});

/**
 * Current access token, refreshing it first when it is about to expire.
 * Returns `null` when there is no session.
 */
export async function getAccessToken(): Promise<string | null> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) return null;
  return data.session.access_token;
}
