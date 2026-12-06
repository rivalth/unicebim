import "server-only";

import type { NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";

import { logger } from "@/lib/logger";
import { getRequestId } from "@/lib/http/request-id";
import { forbidden, unauthorized } from "@/lib/http/response";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { getCachedUser, getRequestBearerToken } from "@/lib/supabase/server";

/**
 * CORS headers for the JSON API.
 *
 * Safe to allow any origin because the API never accepts credentials
 * cross-origin: browsers only send cookies when `Access-Control-Allow-Credentials`
 * is set, and it never is. Mobile clients authenticate with a bearer token.
 */
export const corsHeaders: Record<string, string> = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, PATCH, PUT, DELETE, OPTIONS",
  "access-control-allow-headers": "Authorization, Content-Type, X-Request-Id",
  "access-control-max-age": "86400",
};

/** Shared `OPTIONS` handler for API routes (browser preflight). */
export function corsPreflight(): Response {
  return new Response(null, { status: 204, headers: corsHeaders });
}

/**
 * Reject cross-site mutations coming from a browser session.
 *
 * Bearer-authenticated requests are exempt: the token is never attached
 * automatically by a browser, so there is nothing for a third-party site to
 * ride on. Cookie-authenticated requests keep the strict same-origin check.
 *
 * @returns a `403` response when the request must be rejected, otherwise `null`
 */
export async function guardCsrf(
  request: NextRequest,
  route: string,
  requestId: string,
): Promise<Response | null> {
  const bearerToken = await getRequestBearerToken();
  if (bearerToken) return null;

  const expectedOrigin = new URL(request.url).origin;
  if (isSameOriginRequest({ headers: request.headers, expectedOrigin })) return null;

  logger.warn("csrf.blocked", {
    requestId,
    route,
    origin: request.headers.get("origin"),
    referer: request.headers.get("referer"),
  });

  return forbidden(requestId);
}

export type ApiContext = {
  requestId: string;
  user: User;
};

export type ApiGuardResult = { ok: true; context: ApiContext } | { ok: false; response: Response };

/**
 * Standard entry point for authenticated API routes.
 *
 * Resolves the request id, authenticates the caller (cookie **or** bearer token)
 * and — for mutations — enforces the CSRF rule above.
 */
export async function guardApiRequest(
  request: NextRequest,
  {
    route,
    requireCsrfCheck = false,
  }: { route: string; requireCsrfCheck?: boolean },
): Promise<ApiGuardResult> {
  const requestId = getRequestId(request.headers);

  if (requireCsrfCheck) {
    const csrfResponse = await guardCsrf(request, route, requestId);
    if (csrfResponse) return { ok: false, response: csrfResponse };
  }

  const user = await getCachedUser();
  if (!user) {
    return { ok: false, response: unauthorized(requestId) };
  }

  return { ok: true, context: { requestId, user } };
}
