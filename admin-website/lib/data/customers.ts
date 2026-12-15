import { emailId, groupByIdentity, phoneId } from "@/lib/contact-identity";
import type { Lead } from "./leads";

/** One potential customer: every request that shares an email address or phone number. */
export type Customer = {
  /** The newest request's id; the customer page lives at /leads/<id>. */
  id: string;
  /** Newest first. */
  requests: Lead[];
  email: string | null;
  whatsapp: string | null;
  zalo: string | null;
  firstAt: string;
  lastAt: string;
};

const newest = (leads: Lead[], pick: (l: Lead) => string | null | undefined) =>
  leads.map((l) => pick(l)?.trim()).find((v): v is string => !!v) ?? null;

export function groupLeads(leads: Lead[]): Customer[] {
  const sorted = [...leads].sort((a, b) => b.created_at.localeCompare(a.created_at));
  const idents = sorted.map(
    (l) => new Set([emailId(l.email), phoneId(l.whatsapp), phoneId(l.zalo)].filter((v): v is string => !!v))
  );
  return groupByIdentity(idents)
    .map((idx) => {
      const requests = idx.map((i) => sorted[i]); // already newest first
      return {
        id: requests[0].id,
        requests,
        email: newest(requests, (l) => l.email),
        whatsapp: newest(requests, (l) => l.whatsapp),
        zalo: newest(requests, (l) => l.zalo),
        firstAt: requests[requests.length - 1].created_at,
        lastAt: requests[0].created_at,
      };
    })
    .sort((a, b) => b.lastAt.localeCompare(a.lastAt));
}

/** The customer a given request belongs to. */
export function customerOf(leads: Lead[], leadId: string): Customer | null {
  return groupLeads(leads).find((c) => c.requests.some((r) => r.id === leadId)) ?? null;
}
