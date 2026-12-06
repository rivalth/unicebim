import { createApiClient, isApiError, isNetworkError } from "@unicebim/api-client";

import { env } from "@/lib/env";
import { getAccessToken, supabase } from "@/lib/supabase";

/**
 * Single API client instance for the app.
 *
 * `getAccessToken` runs before every request, so a token refreshed by
 * supabase-js is picked up automatically. A 401 means the token is no longer
 * valid — sign out so the router sends the user back to the login screen.
 */
export const api = createApiClient({
  baseUrl: env.API_URL,
  getAccessToken,
  onUnauthorized: async () => {
    await supabase.auth.signOut();
  },
});

/** Turn any thrown value into a message that can be shown to the user. */
export function toUserMessage(error: unknown): string {
  if (isApiError(error) || isNetworkError(error)) return error.message;
  if (error instanceof Error) return error.message;
  return "Beklenmeyen bir hata oluştu.";
}

export { isApiError, isNetworkError };
