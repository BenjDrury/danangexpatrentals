"use server";

import { after } from "next/server";
import { captureForUser } from "@/lib/analytics-server";
import { getStudioUser } from "@/lib/auth";
import { MAX_LOG_CHARS, redact } from "@/lib/console-log";
import { getCompanyName } from "@/lib/data/listings";
import { sendFeedbackEmail } from "@/lib/feedback-email";
import { getServiceRoleClient } from "@/lib/supabase/server";

const MAX_PER_HOUR = 10;

export type FeedbackResult = { ok?: true; error?: "empty" | "signed_out" | "too_many" | "failed" };

const cut = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\u0000/g, "").slice(0, max) : "");

export async function sendStudioFeedback(input: {
  message: string;
  pagePath: string;
  locale: string;
  userAgent: string;
  viewport: string;
  consoleLogs: string;
}): Promise<FeedbackResult> {
  const studio = await getStudioUser();
  if (!studio) return { error: "signed_out" };
  const message = cut(input.message, 4000).trim();
  if (!message) return { error: "empty" };
  const service = getServiceRoleClient();
  if (!service) return { error: "failed" };

  const { count } = await service
    .from("studio_feedback")
    .select("id", { count: "exact", head: true })
    .eq("user_id", studio.user.id)
    .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
  if ((count ?? 0) >= MAX_PER_HOUR) return { error: "too_many" };

  const pagePath = redact(cut(input.pagePath, 400)) || "/";
  const consoleLogs = redact(cut(input.consoleLogs, MAX_LOG_CHARS)).slice(-MAX_LOG_CHARS);
  const { error } = await service.from("studio_feedback").insert({
    user_id: studio.user.id,
    estate_company_id: studio.estateCompanyId,
    message,
    page_path: pagePath,
    locale: input.locale === "vi" ? "vi" : "en",
    user_agent: cut(input.userAgent, 400) || null,
    viewport: cut(input.viewport, 20) || null,
    console_logs: consoleLogs || null,
  });
  if (error) {
    console.error("studio feedback failed", error.message);
    return { error: "failed" };
  }

  // The message is saved: a slow or failed email must not make them send it again.
  after(async () => {
    try {
      const company = studio.estateCompanyId ? await getCompanyName(studio.estateCompanyId) : null;
      const from = studio.isAdmin ? "Admin" : company || studio.profile.display_name || "A realtor";
      const mail = await sendFeedbackEmail({ from, message, pagePath });
      if (mail.error) console.error("feedback email failed", mail.error);
      if (!studio.isAdmin) {
        await captureForUser(
          studio.user.id,
          "partner_feedback_sent",
          { page: pagePath.split("?")[0], message_length: message.length, has_console_logs: Boolean(consoleLogs) },
          studio.estateCompanyId,
        );
      }
    } catch (e) {
      console.error("feedback follow-up failed", e);
    }
  });
  return { ok: true };
}
