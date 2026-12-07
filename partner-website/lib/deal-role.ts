import type { ContactKind } from "@/lib/contact-kind";
import type { MessageKey } from "@/lib/i18n/messages";

export const DEAL_ROLES = ["prospect", "owner"] as const;
export type DealRole = (typeof DEAL_ROLES)[number];

export const DEAL_STAGES = ["inquiry", "viewing", "negotiation", "won", "lost"] as const;
export type DealStage = (typeof DEAL_STAGES)[number];

export const DEAL_ROLE_LABEL: Record<DealRole, MessageKey> = {
  owner: "deal.role.owner",
  prospect: "deal.role.prospect",
};

export const DEAL_STAGE_LABEL: Record<DealStage, MessageKey> = {
  inquiry: "contacts.stage.inquiry",
  viewing: "contacts.stage.viewing",
  negotiation: "contacts.stage.negotiation",
  won: "contacts.stage.won",
  lost: "contacts.stage.lost",
};

export function parseDealRole(value: unknown): DealRole | null {
  return DEAL_ROLES.find((r) => r === value) ?? null;
}

export function parseDealStage(value: unknown): DealStage | null {
  return DEAL_STAGES.find((s) => s === value) ?? null;
}

/** The role a new link starts with, from how the contact is tagged. */
export function defaultDealRole(kind: ContactKind | null | undefined): DealRole {
  return kind === "owner" ? "owner" : "prospect";
}
