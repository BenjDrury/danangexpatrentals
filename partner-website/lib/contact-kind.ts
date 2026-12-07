import type { MessageKey } from "@/lib/i18n/messages";

export const CONTACT_KINDS = ["renter", "owner"] as const;
export type ContactKind = (typeof CONTACT_KINDS)[number];

export const CONTACT_KIND_LABEL: Record<ContactKind, MessageKey> = {
  renter: "contacts.kind.renter",
  owner: "contacts.kind.owner",
};

export function parseContactKind(value: unknown): ContactKind | null {
  return CONTACT_KINDS.find((k) => k === value) ?? null;
}
