import type { ReminderView } from "@/app/(studio)/ReminderForm";
import { getServiceRoleClient } from "@/lib/supabase/server";
import { isWhatsAppLoginEmail } from "@/lib/whatsapp-account";

/** Reminders are only offered when an email can actually be sent. */
function reminderClient() {
  if (!process.env.CRON_SECRET || !process.env.RESEND_API_KEY) return null;
  return getServiceRoleClient();
}

/** Undefined when reminders are unavailable; null when this person has not turned them on. */
export async function getReminderEmail(userId: string): Promise<string | null | undefined> {
  const service = reminderClient();
  if (!service) return undefined;
  const { data, error } = await service
    .from("task_reminders")
    .select("email, enabled")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return undefined;
  return data?.enabled ? (data.email as string) : null;
}

export async function saveReminder(
  userId: string,
  email: string,
  locale: string,
): Promise<{ error?: string }> {
  const service = reminderClient();
  if (!service) return { error: "Reminders are not available yet." };
  const { error } = await service.from("task_reminders").upsert({
    user_id: userId,
    email,
    locale,
    enabled: true,
    updated_at: new Date().toISOString(),
  });
  return error ? { error: "Could not save. Try again." } : {};
}

export async function disableReminder(
  by: { userId: string } | { token: string },
): Promise<{ error?: string }> {
  const service = getServiceRoleClient();
  if (!service) return { error: "Reminders are not available." };
  const update = service
    .from("task_reminders")
    .update({ enabled: false, updated_at: new Date().toISOString() });
  const { error } =
    "userId" in by
      ? await update.eq("user_id", by.userId)
      : await update.eq("unsubscribe_token", by.token);
  return error ? { error: "Could not turn reminders off. Try again." } : {};
}

/** Null while reminders are unavailable. */
export async function getReminderView(session: {
  isAdmin: boolean;
  user: { id: string; email?: string };
  profile: { contact_email?: string | null };
}): Promise<ReminderView | null> {
  const email = await getReminderEmail(session.user.id);
  if (email === undefined) return null;
  const loginEmail = session.user.email ?? "";
  return {
    email,
    suggestedEmail:
      session.profile.contact_email || (isWhatsAppLoginEmail(loginEmail) ? "" : loginEmail),
    disabled: session.isAdmin,
  };
}
