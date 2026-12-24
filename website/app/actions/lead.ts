"use server";

import { UUID_RE, createLead } from "@/lib/lead-service";
import { requestLoginLink } from "@/lib/renter/login-link";

/** `account` is set when the renter ticked the account box: did we manage to ask for the sign-in email? */
export type LeadState = { ok: true; account?: "sent" | "failed" } | { ok: false; error: string };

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
  const email = (formData.get("email") as string)?.trim() || null;
  if (!email || !email.includes("@")) {
    return { ok: false, error: "Email is required." };
  }
  const result = await createLead({
    email,
    budget_range: formData.get("budget_range") as string,
    move_date: formData.get("move_date") as string,
    length_of_stay: formData.get("length_of_stay") as string,
    preferred_area: (formData.get("preferred_area") as string) || null,
    whatsapp: (formData.get("whatsapp") as string)?.trim() || null,
    zalo: (formData.get("zalo") as string)?.trim() || null,
    preferred_contact: parseContact(formData.get("preferred_contact")),
    apartment_id: optionalUuid(formData.get("apartment_id")),
    area_id: optionalAreaId(formData.get("area_id")),
    channel: "website",
  });
  // The request is saved by now; a problem with the account never undoes it.
  if (!result.ok || formData.get("create_account") !== "on") return result;
  return { ok: true, account: (await requestLoginLink(email)) ? "sent" : "failed" };
}
