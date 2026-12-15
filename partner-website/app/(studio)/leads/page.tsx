import { requireStudioCompany } from "@/lib/auth";
import { getAlertPrefs, getLeadsForCompany, pickAlertEmail } from "@/lib/data/leads";
import { teamWhatsAppLink } from "@/lib/team-whatsapp";
import { LeadsView, type LeadCardData } from "./LeadsView";

export default async function LeadsPage() {
  const session = await requireStudioCompany();
  const [leads, prefs] = await Promise.all([
    getLeadsForCompany(session.estateCompanyId),
    getAlertPrefs(session.user.id),
  ]);
  const who = session.profile.display_name || "a realtor";
  const cards: LeadCardData[] = leads.map((lead) => {
    const bits = [lead.areaName, lead.budget, lead.moveDate && `from ${lead.moveDate}`].filter(Boolean).join(", ");
    const text = lead.matchingListing
      ? `Hi, this is ${who}. About the request ${lead.id.slice(0, 8)} (${bits}): I have "${lead.matchingListing.title}" that could fit. Can we talk?`
      : `Hi, this is ${who}. About the request ${lead.id.slice(0, 8)}.`;
    return { ...lead, whatsappHref: teamWhatsAppLink(text) };
  });
  return (
    <LeadsView
      leads={cards}
      prefs={prefs}
      suggestedEmail={pickAlertEmail({ chosen: prefs.email, contactEmail: session.profile.contact_email, loginEmail: session.user.email }) ?? ""}
      readOnly={session.isAdmin}
    />
  );
}
