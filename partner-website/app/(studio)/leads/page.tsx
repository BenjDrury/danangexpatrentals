import { requireStudioCompany } from "@/lib/auth";
import { getEmailSettings } from "@/lib/data/email-settings";
import { getLeadsForCompany } from "@/lib/data/leads";
import { teamWhatsAppLink } from "@/lib/team-whatsapp";
import { LeadsView, type LeadCardData } from "./LeadsView";

export default async function LeadsPage() {
  const session = await requireStudioCompany();
  const [leads, emails] = await Promise.all([
    getLeadsForCompany(session.estateCompanyId),
    getEmailSettings(session),
  ]);
  const who = session.profile.display_name || "a realtor";
  const cards: LeadCardData[] = leads.map((lead) => {
    if (lead.kind === "own") return { ...lead, teamHref: null };
    const bits = [lead.areaName, lead.budget, lead.moveDate && `from ${lead.moveDate}`].filter(Boolean).join(", ");
    const text = lead.matchingListing
      ? `Hi, this is ${who}. About the request ${lead.id.slice(0, 8)} (${bits}): I have "${lead.matchingListing.title}" that could fit. Can we talk?`
      : `Hi, this is ${who}. About the request ${lead.id.slice(0, 8)}.`;
    return { ...lead, teamHref: teamWhatsAppLink(text) };
  });
  return <LeadsView leads={cards} emails={emails} senderName={session.profile.display_name ?? null} readOnly={session.isAdmin} />;
}
