import type { EmailSettings } from "@/lib/email-settings";
import { getAlertPrefs, getCompanyEmail, pickAlertEmail } from "@/lib/data/leads";
import { getReminderState } from "@/lib/data/reminders";

export async function getEmailSettings(session: {
  user: { id: string; email?: string };
  profile: { contact_email?: string | null };
  estateCompanyId: string;
}): Promise<EmailSettings> {
  const [prefs, reminders, companyEmail] = await Promise.all([
    getAlertPrefs(session.user.id),
    getReminderState(session.user.id),
    getCompanyEmail(session.estateCompanyId),
  ]);
  return {
    email:
      pickAlertEmail({
        chosen: prefs.email ?? reminders?.email ?? null,
        contactEmail: session.profile.contact_email,
        loginEmail: session.user.email,
        companyEmail,
      }) ?? "",
    own: prefs.notifyOwn,
    similar: prefs.notifySimilar,
    tasks: reminders ? reminders.on : null,
    onlyFitting: prefs.onlyFitting,
  };
}
