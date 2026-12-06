import "server-only";

import { cache } from "react";
import { createServerClient } from "@supabase/ssr";
import { cookies, headers } from "next/headers";
import type { User } from "@supabase/supabase-js";

import { envPublic } from "@/lib/env/public";
import type { Database } from "@/lib/supabase/types";

/**
 * Extract a bearer token from an `Authorization` header value.
 *
 * The mobile app signs in with the Supabase SDK and sends the resulting access
 * token as `Authorization: Bearer <token>`; the web UI keeps using cookies.
 */
export function extractBearerToken(value: string | null | undefined): string | null {
  if (!value) return null;
  const match = /^Bearer\s+(.+)$/i.exec(value.trim());
  const token = match?.[1]?.trim();
  return token ? token : null;
}

/**
 * Bearer token of the current request, if any (mobile / API clients).
 */
export const getRequestBearerToken = cache(async (): Promise<string | null> => {
  const headerStore = await headers();
  return extractBearerToken(headerStore.get("authorization"));
});

/**
 * Create a Supabase client for Server Components & Route Handlers.
 *
 * Two authentication modes:
 * - `Authorization: Bearer <access token>` present → token-based client (mobile).
 *   No cookies are read or written; RLS runs as the token's user.
 * - otherwise → cookie-based client (web UI). Reads auth cookies from Next.js'
 *   `cookies()` and persists refreshed tokens when the runtime allows writes.
 */
export async function createSupabaseServerClient() {
  const bearerToken = await getRequestBearerToken();

  if (bearerToken) {
    return createServerClient<Database>(
      envPublic.NEXT_PUBLIC_SUPABASE_URL,
      envPublic.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      {
        cookies: {
          // Token-based requests must never read or mutate browser cookies.
          getAll() {
            return [];
          },
          setAll() {},
        },
        global: {
          headers: { Authorization: `Bearer ${bearerToken}` },
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      },
    );
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(
    envPublic.NEXT_PUBLIC_SUPABASE_URL,
    envPublic.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Server Components have a read-only cookies store.
            // Token refresh is handled in middleware; ignore here.
          }
        },
      },
    },
  );
}

/**
 * Get the current authenticated user (request-scoped cache).
 *
 * Uses React's `cache()` to deduplicate `getUser()` calls within the same request.
 * This prevents duplicate auth checks in Layout and Page components.
 *
 * Works for both auth modes: with a bearer token the token itself is validated
 * against Supabase, otherwise the session cookie is used.
 *
 * @returns The authenticated user, or null if not authenticated
 */
export const getCachedUser = cache(async (): Promise<User | null> => {
  const bearerToken = await getRequestBearerToken();
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = bearerToken ? await supabase.auth.getUser(bearerToken) : await supabase.auth.getUser();

  return user;
});
