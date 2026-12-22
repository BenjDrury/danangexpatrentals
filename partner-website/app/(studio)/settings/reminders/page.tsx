import { EmailSettingsCard } from "@/components/EmailSettingsCard";
import { requireStudioCompany } from "@/lib/auth";
import { getEmailSettings } from "@/lib/data/email-settings";

export default async function EmailSettingsPage() {
  const session = await requireStudioCompany();
  return (
    <div className="max-w-2xl animate-fade-up">
      <EmailSettingsCard settings={await getEmailSettings(session)} readOnly={session.isAdmin} source="settings" />
    </div>
  );
}
