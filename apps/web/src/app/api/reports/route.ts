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
import { generateReportSchema } from "@unicebim/shared/schemas/reports";
import { generateReportData } from "@/services/report.service";

/**
 * POST /api/reports
 *
 * Build a report payload (JSON) for the requested period/sections. Rendering
 * (PDF, image, CSV) stays on the client.
 */
export async function POST(request: NextRequest) {
  const guard = await guardApiRequest(request, {
    route: "/api/reports",
    requireCsrfCheck: true,
  });
  if (!guard.ok) return guard.response;

  const { requestId, user } = guard.context;

  const body = await readJsonBody(request, { requestId, maxBytes: 8 * 1024 });
  if (!body.ok) return body.response;

  const parsed = generateReportSchema.safeParse(body.data ?? {});
  if (!parsed.success) {
    return invalidPayload(requestId, parsed.error.flatten().fieldErrors);
  }

  const ip = getClientIp(request.headers);
  const rl = await enforceRateLimit({
    key: buildRateLimitKey({ scope: "report.generate", ip, userId: user.id }),
    policy: rateLimitPolicies["report.generate"],
    requestId,
    context: { route: "/api/reports", userId: user.id },
  });
  if (!rl.ok) return rl.response;

  try {
    const report = await generateReportData(user.id, parsed.data.filters, parsed.data.sections);

    const res = jsonOk({ report }, requestId);
    res.headers.set("cache-control", "no-store");
    return res;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Rapor oluşturulamadı.";
    return internalError(requestId, message);
  }
}

export const OPTIONS = corsPreflight;
