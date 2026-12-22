import type { ReminderView } from "@/app/(studio)/ReminderForm";
import { getServiceRoleClient } from "@/lib/supabase/server";
import { isWhatsAppLoginEmail } from "@/lib/whatsapp-account";

/** Reminders are only offered when an email can actually be sent. */
function reminderClient() {
  if (!process.env.CRON_SECRET || !process.env.RESEND_API_KEY) return null;
  return getServiceRoleClient();
}

/** Undefined when reminders are unavailable. On unless this person turned them off. */
export async function getReminderState(
  userId: string,
): Promise<{ on: boolean; email: string | null } | undefined> {
  const service = reminderClient();
  if (!service) return undefined;
  const { data, error } = await service
    .from("task_reminders")
    .select("email, enabled")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) return undefined;
  return { on: data?.enabled ?? true, email: (data?.email as string | undefined) || null };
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
  by: { userId: string; email: string; locale: string } | { token: string },
): Promise<{ error?: string }> {
  const service = getServiceRoleClient();
  if (!service) return { error: "Reminders are not available." };
  const off = { enabled: false, updated_at: new Date().toISOString() };
  const table = service.from("task_reminders");
  const { error } =
    "userId" in by
      ? // Stored even if there was no row yet: no row means on.
        await table.upsert({ user_id: by.userId, email: by.email, locale: by.locale, ...off })
      : await table.update(off).eq("unsubscribe_token", by.token);
  return error ? { error: "Could not turn reminders off. Try again." } : {};
}

/** Null while reminders are unavailable. */
export async function getReminderView(session: {
  isAdmin: boolean;
  user: { id: string; email?: string };
  profile: { contact_email?: string | null };
}): Promise<ReminderView | null> {
  const state = await getReminderState(session.user.id);
  if (!state) return null;
  const loginEmail = session.user.email ?? "";
  const suggestedEmail =
    session.profile.contact_email || (isWhatsAppLoginEmail(loginEmail) ? "" : loginEmail);
  return {
    email: state.on ? state.email || suggestedEmail || null : null,
    suggestedEmail,
    disabled: session.isAdmin,
  };
}
