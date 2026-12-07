import { getPartnerApplications } from "@/lib/data/partner-applications";
import { createClient } from "@/lib/supabase/server";
import { PartnerApplicationsList } from "./PartnerApplicationsList";
import { WhatsAppInviteForm } from "./WhatsAppInviteForm";

export default async function AdminPartnerApplicationsPage() {
  const supabase = await createClient();
  const [applications, { data: companyRows }] = await Promise.all([
    getPartnerApplications(),
    supabase.from("estate_companies").select("id, name").order("name"),
  ]);
  const companies = (companyRows ?? []).map((c) => ({ id: String(c.id), name: String(c.name) }));

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Partner applications</h1>
      <p className="page-lead">
        Applications from agents and owners via the public partner apply form.
        Use WhatsApp or email to reply with a prefilled message.
      </p>

      <WhatsAppInviteForm companies={companies} />

      <PartnerApplicationsList applications={applications} />
    </div>
  );
}
