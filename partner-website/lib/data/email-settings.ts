import type { EmailSettings } from "@/lib/email-settings";
import { getAlertPrefs, pickAlertEmail } from "@/lib/data/leads";
import { getReminderEmail } from "@/lib/data/reminders";

export async function getEmailSettings(session: {
  user: { id: string; email?: string };
  profile: { contact_email?: string | null };
}): Promise<EmailSettings> {
  const [prefs, reminderEmail] = await Promise.all([
    getAlertPrefs(session.user.id),
    getReminderEmail(session.user.id),
  ]);
  return {
    email:
      pickAlertEmail({
        chosen: prefs.email ?? reminderEmail ?? null,
        contactEmail: session.profile.contact_email,
        loginEmail: session.user.email,
      }) ?? "",
    own: prefs.notifyOwn,
    similar: prefs.notifySimilar,
    tasks: reminderEmail === undefined ? null : reminderEmail !== null,
    onlyFitting: prefs.onlyFitting,
  };
}
