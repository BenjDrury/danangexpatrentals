"use server";

import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { saveAlertPrefs } from "@/lib/data/leads";
import { disableReminder, saveReminder } from "@/lib/data/reminders";
import type { EmailSettings } from "@/lib/email-settings";
import { isWhatsAppLoginEmail } from "@/lib/whatsapp-account";

export async function saveEmailSettings(
  input: EmailSettings,
  locale: string,
  source: "inbox" | "settings" | "tour",
): Promise<{ error?: string }> {
  const session = await requirePartner();
  // An admin viewing a company must not change what a partner is emailed.
  if (!session || session.isAdmin) return { error: "Unauthorized." };

  const vi = locale === "vi";
  const email = String(input.email ?? "").trim().toLowerCase();
  const anyOn = !!(input.own || input.similar || input.tasks);
  const valid = email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !isWhatsAppLoginEmail(email);
  if (email ? !valid : anyOn) {
    return { error: vi ? "Nhập email hợp lệ để nhận thông báo." : "Enter a valid email address to get these." };
  }

  const alerts = await saveAlertPrefs(session.user.id, {
    email: email || null,
    notifyOwn: !!input.own,
    notifySimilar: !!input.similar,
    onlyFitting: !!input.onlyFitting,
    locale,
  });
  if (alerts.error) return alerts;
  if (input.tasks !== null) {
    const reminders = input.tasks
      ? await saveReminder(session.user.id, email, vi ? "vi" : "en")
      : await disableReminder({ userId: session.user.id, email, locale: vi ? "vi" : "en" });
    if (reminders.error) return reminders;
  }

  await captureServer(
    "email_settings_saved",
    { source, own: !!input.own, similar: !!input.similar, tasks: !!input.tasks, only_fitting: !!input.onlyFitting },
    session,
  );
  revalidatePath("/");
  revalidatePath("/leads");
  revalidatePath("/settings/reminders");
  return {};
}
