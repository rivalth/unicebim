import type { NextRequest } from "next/server";

import { corsPreflight, guardApiRequest } from "@/lib/http/api-guards";
import { readJsonBody } from "@/lib/http/request";
import { internalError, invalidPayload, jsonOk } from "@/lib/http/response";
import {
  buildRateLimitKey,
  enforceRateLimit,
  getClientIp,
  rateLimitPolicies,
} from "@/lib/security/rate-limit";
import { updateProfileSchema } from "@unicebim/shared/schemas/profile";
import { updateProfile } from "@/services/profile.service";

/**
 * PATCH /api/profile/details
 *
 * Identity fields of the profile (name, avatar). Budget settings live in
 * `PATCH /api/profile`.
 */
export async function PATCH(request: NextRequest) {
  const guard = await guardApiRequest(request, {
    route: "/api/profile/details",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const body = await readJsonBody(request, { requestId });
  if (!body.ok) return body.response;

  const parsed = updateProfileSchema.safeParse(body.data);
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "profile.write", ip, userId: user.id }),
    policy: rateLimitPolicies["profile.write"],
    requestId,
    context: { route: "/api/profile/details", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  const profile = await updateProfile(parsed.data, requestId);
  if (!profile) {
    return internalError(requestId, "Profil güncellenemedi.");
  }

  const res = jsonOk({ profile }, requestId);
  res.headers.set("cache-control", "no-store");
  return res;
}

export const OPTIONS = corsPreflight;
