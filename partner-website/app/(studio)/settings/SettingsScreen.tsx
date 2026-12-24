import { requireStudioCompany } from "@/lib/auth";
import { getCompanyVisibility, getEstateCompany } from "@/lib/data/company";
import { getCompanyTeam } from "@/lib/data/team";
import { SettingsView, type SettingsSection } from "./SettingsView";

export async function SettingsScreen({ section }: { section: SettingsSection }) {
  const session = await requireStudioCompany();
  const [company, team, visibility] = await Promise.all([
    getEstateCompany(session.estateCompanyId),
    getCompanyTeam(session.estateCompanyId),
    getCompanyVisibility(session.estateCompanyId),
  ]);

  return (
    <SettingsView
      section={section}
      visibility={session.isAdmin ? visibility : null}
      company={{
        id: session.estateCompanyId,
        name: company?.name?.trim() || "",
        logoUrl: company?.logoUrl?.trim() || "",
        logoFromFacebook: company?.logoFromFacebook ?? false,
        contactPhone: company?.contactPhone?.trim() || "",
        contactWhatsapp: company?.contactWhatsapp?.trim() || "",
        contactEmail: company?.contactEmail?.trim() || "",
      }}
      members={team.members}
      invites={team.invites}
      missingServiceRole={team.missingServiceRole}
    />
  );
}
