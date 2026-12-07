import { requireStudioCompany } from "@/lib/auth";
import {
  getCompanyProfileSource,
  getCompanyVisibility,
  getEstateCompany,
} from "@/lib/data/company";
import { getPartnerProfile } from "@/lib/data/profile";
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
  const [company, integration, team, facebookGroups, profile, visibility, profileSource] = await Promise.all([
    getEstateCompany(session.estateCompanyId),
    getCompanyIntegration(session.estateCompanyId, "facebook"),
    getCompanyTeam(session.estateCompanyId),
    listCompanyFacebookGroups(session.estateCompanyId),
    getPartnerProfile(session.user.id),
    getCompanyVisibility(session.estateCompanyId),
    getCompanyProfileSource(session.estateCompanyId),
  ]);

  return (
    <SettingsView
      section={section}
      profile={{
        userId: session.user.id,
        displayName: profile?.display_name ?? "",
        avatarUrl: profile?.avatar_url ?? "",
        phone: profile?.phone ?? "",
        whatsapp: profile?.whatsapp ?? "",
        contactEmail: profile?.contact_email ?? "",
        bio: profile?.bio ?? "",
      }}
      visibility={session.isAdmin ? visibility : null}
      companyFromProfile={
        session.isAdmin || profileSource === undefined
          ? null
          : profileSource === session.user.id
      }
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
