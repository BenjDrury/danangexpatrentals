"use server";

import { randomBytes, randomUUID } from "crypto";
import { requireAdmin } from "@/lib/auth";
import { getServiceRoleClient } from "@/lib/supabase/server";
import { normalizeWhatsApp, whatsappLoginEmail } from "@/lib/whatsapp-account";

const PARTNER_URL =
  process.env.NEXT_PUBLIC_PARTNER_URL?.replace(/\/$/, "") ||
  "https://partner.danangexpatrentals.com";

/** Creates a Partner Studio invite link for someone we only have a WhatsApp number for. */
export async function createWhatsAppInvite(input: {
  companyId?: string;
  newCompanyName?: string;
  whatsapp: string;
}): Promise<
  { error: string } | { error?: undefined; url: string; digits: string; company: string; companyId: string }
> {
  const admin = await requireAdmin();
  if (!admin) return { error: "Unauthorized." };

  const digits = normalizeWhatsApp(input.whatsapp);
  if (!digits) return { error: "Enter a valid WhatsApp number, with country code." };

  const service = getServiceRoleClient();
  if (!service) return { error: "Server missing SUPABASE_SERVICE_ROLE_KEY." };

  let companyId = input.companyId?.trim() ?? "";
  let company = "";
  if (companyId) {
    const { data } = await service
      .from("estate_companies")
      .select("name")
      .eq("id", companyId)
      .maybeSingle();
    if (!data) return { error: "Company not found." };
    company = String(data.name);
  } else {
    company = input.newCompanyName?.trim() ?? "";
    if (!company) return { error: "Pick a company or enter a new company name." };
    const { data, error } = await service
      .from("estate_companies")
      .insert({ name: company, facebook_id: `manual:${randomUUID()}` })
      .select("id")
      .single();
    if (error || !data) return { error: error?.message ?? "Could not create company." };
    companyId = String(data.id);
  }

  const email = whatsappLoginEmail(digits);
  // Only the newest link for a number stays valid.
  const { error: revokeError } = await service
    .from("partner_invites")
    .update({ status: "revoked" })
    .eq("email", email)
    .eq("status", "pending");
  if (revokeError) return { error: revokeError.message };

  const token = randomBytes(32).toString("hex");
  const { error } = await service.from("partner_invites").insert({
    estate_company_id: companyId,
    email,
    invited_by: admin.user.id,
    token,
  });
  if (error) return { error: error.message };

  return { url: `${PARTNER_URL}/invite/${token}`, digits, company, companyId };
}
