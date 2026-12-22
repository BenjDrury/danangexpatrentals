import { NextResponse, type NextRequest } from "next/server";
import type { Apartment } from "types";
import { getCompanyEmail, pickAlertEmail } from "@/lib/data/leads";
import { buildHomeFeed } from "@/lib/listing-validity";
import { renderReminder, taskKey } from "@/lib/reminders/digest";
import { sendTransactionalEmail } from "@/lib/email/resend";
import { captureForUser } from "@/lib/analytics-server";
import { getServiceRoleClient } from "@/lib/supabase/server";
import { createQuickLinkToken, quickLinkUrl } from "@/lib/quick-links";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Reminders are on by default: gives every partner with a real address and no choice yet a row. */
async function addDefaultReminders(service: NonNullable<ReturnType<typeof getServiceRoleClient>>) {
  const [{ data: profiles }, { data: existing }, { data: prefs }] = await Promise.all([
    service.from("profiles").select("id, contact_email, estate_company_id").eq("role", "partner").not("estate_company_id", "is", null),
    service.from("task_reminders").select("user_id"),
    service.from("partner_lead_alerts").select("user_id, email, locale"),
  ]);
  // Without the full list, someone who turned reminders off could look like they never chose.
  if (!existing) return;
  const chosen = new Set(existing.map((r) => r.user_id as string));
  for (const person of profiles ?? []) {
    if (chosen.has(person.id)) continue;
    const pref = prefs?.find((p) => p.user_id === person.id);
    const { data } = await service.auth.admin.getUserById(person.id);
    const email = pickAlertEmail({
      chosen: (pref?.email as string | null) ?? null,
      contactEmail: person.contact_email,
      loginEmail: data?.user?.email,
      companyEmail: data?.user?.last_sign_in_at ? await getCompanyEmail(person.estate_company_id) : null,
    });
    if (!email) continue;
    await service
      .from("task_reminders")
      .upsert({ user_id: person.id, email, locale: pref?.locale ?? "en" }, { onConflict: "user_id", ignoreDuplicates: true });
  }
}

/** Daily (see vercel.json): emails each subscriber once when new tasks have come due. */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const service = getServiceRoleClient();
  if (!service) return NextResponse.json({ error: "Missing service role" }, { status: 500 });

  const appUrl = (
    process.env.NEXT_PUBLIC_PARTNER_URL || "https://partner.danangexpatrentals.com"
  ).replace(/\/$/, "");

  await addDefaultReminders(service);

  const { data: reminders, error } = await service
    .from("task_reminders")
    .select("user_id, email, locale, unsubscribe_token, sent_keys, last_sent_at, profiles ( role, estate_company_id )")
    .eq("enabled", true);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let sent = 0;
  let failed = 0;
  for (const reminder of reminders ?? []) {
    const raw = reminder.profiles as unknown;
    const profile = (Array.isArray(raw) ? raw[0] : raw) as
      | { role: string; estate_company_id: string | null }
      | null;
    // Someone who left their company stops getting its tasks.
    if (profile?.role !== "partner" || !profile.estate_company_id) continue;

    // A repeated cron run must not send a second email the same day.
    if (reminder.last_sent_at && Date.now() - Date.parse(reminder.last_sent_at) < 20 * 60 * 60 * 1000) {
      continue;
    }

    const { data: listings, error: listingsError } = await service
      .from("apartments")
      .select("*")
      .eq("estate_company_id", profile.estate_company_id);
    if (listingsError) {
      failed++;
      continue;
    }

    const items = buildHomeFeed((listings ?? []) as Apartment[]);
    const keys = items.map(taskKey);
    const known = new Set(reminder.sent_keys as string[]);
    if (!keys.some((key) => !known.has(key))) continue;

    const result = await sendTransactionalEmail({
      to: reminder.email,
      ...renderReminder({
        items,
        locale: reminder.locale,
        appUrl,
        unsubscribeUrl: `${appUrl}/reminders/unsubscribe?token=${reminder.unsubscribe_token}`,
        quickUrl: (listingId) => {
          const token = createQuickLinkToken({
            listingId,
            companyId: profile.estate_company_id as string,
            userId: reminder.user_id as string,
          });
          return token ? quickLinkUrl(appUrl, token) : null;
        },
      }),
    });
    if (result.error) {
      failed++;
      continue;
    }
    sent++;
    await captureForUser(
      reminder.user_id as string,
      "task_reminder_email_sent",
      { tasks: items.length, new_tasks: keys.filter((key) => !known.has(key)).length },
      profile.estate_company_id,
    );
    await service
      .from("task_reminders")
      .update({
        // Kept even when a task drops out for a while, so it is not announced again.
        sent_keys: [...new Set([...known, ...keys])].slice(-1000),
        last_sent_at: new Date().toISOString(),
      })
      .eq("user_id", reminder.user_id);
  }

  return NextResponse.json({ sent, failed });
}
