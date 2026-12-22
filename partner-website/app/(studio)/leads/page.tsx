import { requireStudioCompany } from "@/lib/auth";
import { getEmailSettings } from "@/lib/data/email-settings";
import { getLeadsForCompany } from "@/lib/data/leads";
import { LeadsView } from "./LeadsView";

export default async function LeadsPage() {
  const session = await requireStudioCompany();
  const [leads, emails] = await Promise.all([
    getLeadsForCompany(session.estateCompanyId),
    getEmailSettings(session),
  ]);
  return <LeadsView leads={leads} emails={emails} senderName={session.profile.display_name ?? null} readOnly={session.isAdmin} />;
}
