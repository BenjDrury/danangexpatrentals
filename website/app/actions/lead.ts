"use server";

import { cameFromTag } from "@/lib/came-from";
import { UUID_RE, createLead } from "@/lib/lead-service";
import { checkRequestContact } from "@/lib/request-contact";
import { TOO_MANY, tooManyFromHere } from "@/lib/form-limits";
import { requestLoginLink } from "@/lib/renter/login-link";

/** `account` is set when the renter ticked the account box: did we manage to ask for the sign-in email? */
export type LeadState = { ok: true; account?: "sent" | "failed"; replyBy?: "email" | "whatsapp" } | { ok: false; error: string; tooMany?: true };

function optionalUuid(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return UUID_RE.test(trimmed) ? trimmed : null;
}

function optionalAreaId(value: FormDataEntryValue | null): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= 64 ? trimmed : null;
}

function parseContact(value: FormDataEntryValue | null): "email" | "whatsapp" | "zalo" | null {
  return value === "email" || value === "whatsapp" || value === "zalo" ? value : null;
}

export async function submitLead(formData: FormData): Promise<LeadState> {
  const contact = checkRequestContact(formData);
  if (!contact.ok) return { ok: false, error: contact.error.en };
  const { email, whatsapp } = contact;
  if (await tooManyFromHere("request", 20)) return { ok: false, error: TOO_MANY.en, tooMany: true };
  const result = await createLead({
    email,
    budget_range: formData.get("budget_range") as string,
    move_date: formData.get("move_date") as string,
    length_of_stay: formData.get("length_of_stay") as string,
    preferred_area: (formData.get("preferred_area") as string) || null,
    whatsapp,
    zalo: (formData.get("zalo") as string)?.trim() || null,
    preferred_contact: parseContact(formData.get("preferred_contact")),
    apartment_id: optionalUuid(formData.get("apartment_id")),
    area_id: optionalAreaId(formData.get("area_id")),
    channel: "website",
    came_from: cameFromTag(formData.get("came_from")),
  });
  // The request is saved by now; a problem with the account never undoes it.
  if (!result.ok) return result;
  const replyBy = email ? "email" : "whatsapp";
  if (!email || formData.get("create_account") !== "on") return { ok: true, replyBy };
  return { ok: true, replyBy, account: (await requestLoginLink(email)) ? "sent" : "failed" };
}
