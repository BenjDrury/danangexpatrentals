import type { LeadContact, PartnerLead } from "@/lib/data/leads";
import type { LeadFit } from "@/lib/lead-fit";

/** One renter looking in the company's areas, with everything they asked for in one place. */
export type AreaRequest = {
  personId: string;
  /** Newest request first. */
  leadIds: string[];
  createdAt: string;
  areas: string[];
  wanted: string | null;
  budget: string | null;
  moveDate: string | null;
  stay: string | null;
  listings: { id: string; title: string }[];
  fit: LeadFit;
  /** When this company asked to be introduced. */
  requestedAt: string | null;
  /** When we approved it. Only then is there a contact. */
  approvedAt: string | null;
  contact: LeadContact | null;
  closed: boolean;
  /** They left an email address, so the company can write to them in the chat. */
  canChat: boolean;
  /** They already have a chat with messages. */
  inChat: boolean;
  asked: PartnerLead["asked"];
  closeHomes: PartnerLead["closeHomes"];
};

/** The latest value the person gave for each way to reach them. Newest request first. */
export function latestContact(requests: Pick<PartnerLead, "contact">[]): LeadContact {
  const pick = (key: keyof LeadContact) => requests.map((r) => r.contact?.[key]).find(Boolean) ?? null;
  return { email: pick("email"), whatsapp: pick("whatsapp"), zalo: pick("zalo") };
}

const RANK: Record<LeadFit["level"], number> = { fits: 0, unclear: 1, poor: 2 };

function unique(values: (string | null)[]): string[] {
  const seen = new Map<string, string>();
  for (const v of values) if (v?.trim()) seen.set(v.trim().toLowerCase(), seen.get(v.trim().toLowerCase()) ?? v.trim());
  return [...seen.values()];
}
const joined = (values: (string | null)[]) => unique(values).join(" / ") || null;

/** Renters often ask about many homes at once. That is one person, so it becomes one entry. */
export function groupAreaRequests(leads: PartnerLead[]): AreaRequest[] {
  const people = new Map<string, PartnerLead[]>();
  for (const lead of leads) {
    if (lead.kind === "similar") people.set(lead.personId, [...(people.get(lead.personId) ?? []), lead]);
  }
  return [...people.entries()].map(([personId, all]) => {
    const requests = [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const best = [...requests].sort((a, b) => RANK[a.fit.level] - RANK[b.fit.level]);
    const listings = new Map(best.flatMap((r) => (r.matchingListing ? [[r.matchingListing.id, r.matchingListing] as const] : [])));
    return {
      personId,
      leadIds: requests.map((r) => r.id),
      createdAt: requests[0].createdAt,
      areas: unique(requests.map((r) => r.areaName)),
      wanted: joined(requests.map((r) => r.wanted)),
      budget: joined(requests.map((r) => r.budget)),
      moveDate: joined(requests.map((r) => r.moveDate)),
      stay: joined(requests.map((r) => r.stay)),
      listings: [...listings.values()],
      fit: best[0].fit,
      requestedAt: requests.find((r) => r.introRequestedAt)?.introRequestedAt ?? null,
      approvedAt: requests.find((r) => r.introApprovedAt)?.introApprovedAt ?? null,
      contact: requests.some((r) => r.contact) ? latestContact(requests) : null,
      closed: requests.every((r) => r.closed),
      canChat: requests.some((r) => r.canChat),
      inChat: requests.some((r) => r.inChat),
      asked: requests[0].asked,
      closeHomes: requests[0].closeHomes,
    };
  });
}
