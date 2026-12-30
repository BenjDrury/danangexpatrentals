import type { MessageKey } from "@/lib/i18n/messages";

/** Where a lead stands (supabase/89-leads-in-contacts.sql). The database moves it along up to "viewing". */
export const LEAD_STATUSES = ["new", "contacted", "viewing", "negotiating", "done", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const LEAD_STATUS_LABEL: Record<LeadStatus, MessageKey> = {
  new: "leadStatus.new",
  contacted: "leadStatus.contacted",
  viewing: "leadStatus.viewing",
  negotiating: "leadStatus.negotiating",
  done: "leadStatus.done",
  lost: "leadStatus.lost",
};

export const LEAD_STATUS_TONE: Record<LeadStatus, string> = {
  new: "bg-coral-soft text-coral-deep",
  contacted: "bg-ocean/10 text-ocean-deep",
  viewing: "bg-ocean/10 text-ocean-deep",
  negotiating: "bg-ocean/10 text-ocean-deep",
  done: "bg-palm-soft text-palm",
  lost: "bg-sand text-muted",
};

export function parseLeadStatus(value: unknown): LeadStatus | null {
  return LEAD_STATUSES.find((s) => s === value) ?? null;
}
