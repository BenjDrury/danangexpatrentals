import { requireStudioCompany } from "@/lib/auth";
import { getCompanyVisibility, getEstateCompany } from "@/lib/data/company";
import { listCompanyFacebookGroups } from "@/lib/data/facebook-groups";
import { getCompanyTeam } from "@/lib/data/team";
import { SettingsView, type SettingsSection } from "./SettingsView";

export async function SettingsScreen({ section }: { section: SettingsSection }) {
  const session = await requireStudioCompany();
  const [company, team, facebookGroups, visibility] = await Promise.all([
    getEstateCompany(session.estateCompanyId),
    getCompanyTeam(session.estateCompanyId),
    listCompanyFacebookGroups(session.estateCompanyId),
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
        contactPhone: company?.contactPhone?.trim() || "",
        contactWhatsapp: company?.contactWhatsapp?.trim() || "",
        contactEmail: company?.contactEmail?.trim() || "",
      }}
      members={team.members}
      invites={team.invites}
      missingServiceRole={team.missingServiceRole}
      facebookGroups={facebookGroups}
    />
  );
}
