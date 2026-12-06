"use server";

import { UUID_RE, createLead } from "@/lib/lead-service";

export type LeadState = { ok: true } | { ok: false; error: string };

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

export async function submitLead(formData: FormData): Promise<LeadState> {
  const email = (formData.get("email") as string)?.trim() || null;
  if (!email || !email.includes("@")) {
    return { ok: false, error: "Email is required." };
  }
  return createLead({
    email,
    budget_range: formData.get("budget_range") as string,
    move_date: formData.get("move_date") as string,
    length_of_stay: formData.get("length_of_stay") as string,
    preferred_area: (formData.get("preferred_area") as string) || null,
    whatsapp: (formData.get("whatsapp") as string)?.trim() || null,
    apartment_id: optionalUuid(formData.get("apartment_id")),
    area_id: optionalAreaId(formData.get("area_id")),
    channel: "website",
  });
}
