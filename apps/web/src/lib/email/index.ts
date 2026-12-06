import "server-only";

import { logger } from "@/lib/logger";

/**
 * Transactional email.
 *
 * Sending is optional: without `RESEND_API_KEY` every call is a logged no-op,
 * so local development and CI never send anything and the reminder cron can be
 * deployed before the email provider is set up.
 */

const API_URL = "https://api.resend.com/emails";

export type EmailMessage = {
  to: string;
  subject: string;
  /** Plain text body; the HTML version is generated from it. */
  text: string;
  /** Optional call-to-action rendered as a button in the HTML version. */
  action?: { label: string; url: string };
};

export function isEmailEnabled(): boolean {
  return Boolean(process.env.RESEND_API_KEY);
}

function renderHtml(message: EmailMessage): string {
  const paragraphs = message.text
    .trim()
    .split("\n\n")
    .map(
      (block) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#414B60">${block
          .split("\n")
          .join("<br />")}</p>`,
    )
    .join("");

  const button = message.action
    ? `<a href="${message.action.url}" style="display:inline-block;background:#0057E8;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:12px;font-weight:600;font-size:15px">${message.action.label}</a>`
    : "";

  return `<!doctype html>
<html lang="tr"><body style="margin:0;background:#F6F7FB;padding:32px 16px;font-family:-apple-system,Segoe UI,system-ui,sans-serif">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:18px;padding:32px">
    <div style="font-size:18px;font-weight:800;color:#0D1320;margin-bottom:24px">UniCebim</div>
    ${paragraphs}
    ${button}
    <div style="margin-top:32px;padding-top:16px;border-top:1px solid #E7EAF2;font-size:12px;color:#8A93A6">
      Bu e-postayı UniCebim hesabın olduğu için aldın. Ayarlardan hatırlatmaları kapatabilirsin.
    </div>
  </div>
</body></html>`;
}

/**
 * Send one email. Never throws: a failed reminder must not break the job that
 * triggered it.
 */
export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "UniCebim <bildirim@unicebim.com>";

  if (!apiKey) {
    logger.info("email.skipped (no provider configured)", { to: message.to, subject: message.subject });
    return false;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        html: renderHtml(message),
      }),
    });

    if (!response.ok) {
      logger.error("email.send failed", { status: response.status, subject: message.subject });
      return false;
    }

    return true;
  } catch (error) {
    logger.error("email.send threw", { message: error instanceof Error ? error.message : "unknown" });
    return false;
  }
}
