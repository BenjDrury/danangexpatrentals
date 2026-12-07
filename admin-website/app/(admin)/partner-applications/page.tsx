import { getPartnerApplications } from "@/lib/data/partner-applications";
import { getPartnerCommunications } from "@/lib/data/partner-communications";
import { getPartnerDirectory } from "@/lib/data/partner-directory";
import { PartnersSearch } from "./PartnersSearch";
import { WhatsAppInviteForm } from "./WhatsAppInviteForm";

export default async function AdminPartnerApplicationsPage() {
  const [applications, directory, comms] = await Promise.all([
    getPartnerApplications(),
    getPartnerDirectory(),
    getPartnerCommunications(),
  ]);
  const companies = directory.map((c) => ({ id: c.id, name: c.name }));

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Partners</h1>
      <p className="page-lead">
        Search every partner, realtor and application by any contact detail, or invite someone.
      </p>

      <WhatsAppInviteForm companies={companies} />

      <PartnersSearch companies={directory} applications={applications} comms={comms} />
    </div>
  );
}
