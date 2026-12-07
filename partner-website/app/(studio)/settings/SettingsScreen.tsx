import { requireStudioCompany } from "@/lib/auth";
import { getCompanyVisibility, getEstateCompany } from "@/lib/data/company";
import { listCompanyFacebookGroups } from "@/lib/data/facebook-groups";
import { getCompanyIntegration } from "@/lib/data/integrations";
import { getCompanyTeam } from "@/lib/data/team";
import { isFacebookOAuthConfigured } from "@/lib/facebook-oauth";
import { SettingsView, type SettingsSection } from "./SettingsView";

export async function SettingsScreen({
  section,
  flash = null,
}: {
  section: SettingsSection;
  flash?: string | null;
}) {
  const session = await requireStudioCompany();
  const [company, integration, team, facebookGroups, visibility] = await Promise.all([
    getEstateCompany(session.estateCompanyId),
    getCompanyIntegration(session.estateCompanyId, "facebook"),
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
      facebook={
        integration
          ? {
              status: integration.status,
              pageName: integration.external_account_name,
              connectedAt: integration.connected_at,
            }
          : { status: "disconnected", pageName: null, connectedAt: null }
      }
      oauthConfigured={isFacebookOAuthConfigured()}
      flash={flash}
      members={team.members}
      invites={team.invites}
      missingServiceRole={team.missingServiceRole}
      facebookGroups={facebookGroups}
    />
  );
}
