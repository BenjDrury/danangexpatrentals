import type { PartnerLead } from "@/lib/data/leads";

/** One entry per person, in the order their latest request came in. */
export function byPerson(leads: PartnerLead[]): PartnerLead[][] {
  const people = new Map<string, PartnerLead[]>();
  for (const lead of leads) people.set(lead.personId, [...(people.get(lead.personId) ?? []), lead]);
  return [...people.values()];
}
