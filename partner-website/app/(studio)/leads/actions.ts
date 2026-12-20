"use server";

import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { getLeadsForCompany, saveAlertPrefs } from "@/lib/data/leads";
import { getServiceRoleClient } from "@/lib/supabase/server";
import { isWhatsAppLoginEmail } from "@/lib/whatsapp-account";

export async function saveLeadAlerts(input: {
  email: string;
  notifyOwn: boolean;
  notifySimilar: boolean;
  onlyFitting: boolean;
  locale: string;
}): Promise<{ error?: string }> {
  const session = await requirePartner();
  // An admin viewing a company must not change what a partner is emailed.
  if (!session || session.isAdmin) return { error: "Unauthorized." };
  const email = input.email.trim().toLowerCase();
  if (email && (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || isWhatsAppLoginEmail(email))) {
    return { error: input.locale === "vi" ? "Nhập email hợp lệ." : "Enter a valid email address." };
  }
  const result = await saveAlertPrefs(session.user.id, {
    email: email || null,
    notifyOwn: !!input.notifyOwn,
    notifySimilar: !!input.notifySimilar,
    onlyFitting: !!input.onlyFitting,
    locale: input.locale,
  });
  if (!result.error) {
    await captureServer(
      "lead_alerts_saved",
      {
        has_custom_email: !!email,
        notify_own: !!input.notifyOwn,
        notify_similar: !!input.notifySimilar,
        only_fitting: !!input.onlyFitting,
      },
      session,
    );
    revalidatePath("/leads");
    revalidatePath("/settings/lead-alerts");
  }
  return result;
}

/** The realtor's answer about viewings. It lands in the admin inbox, on the renter's thread. */
export async function sendViewingInfo(leadId: string, messageRaw: string): Promise<{ error?: string }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: "Unauthorized." };
  const message = messageRaw.trim();
  if (message.length < 2 || message.length > 2000) return { error: "Write 2 to 2000 characters." };

  const leads = await getLeadsForCompany(session.estateCompanyId);
  const lead = leads.find((l) => l.id === leadId && l.kind === "own");
  if (!lead) return { error: "This request is no longer open." };

  const service = getServiceRoleClient();
  if (!service) return { error: "Not available right now." };
  const { error } = await service.from("lead_viewing_replies").insert({
    lead_id: leadId,
    apartment_id: lead.apartment?.id ?? null,
    estate_company_id: session.estateCompanyId,
    user_id: session.user.id,
    message,
  });
  if (error) return { error: "Could not send. Try again." };

  const { data: company } = await service
    .from("estate_companies")
    .select("name")
    .eq("id", session.estateCompanyId)
    .maybeSingle();
  await service.from("lead_communications").insert({
    lead_id: leadId,
    channel: "note",
    direction: "internal",
    counterparty: "realtor",
    realtor_name: (company?.name as string | undefined) ?? null,
    apartment_id: lead.apartment?.id ?? null,
    body: `Viewing info from ${company?.name ?? "the realtor"}: ${message}`,
  });
  await captureServer(
    "lead_viewing_info_sent",
    {
      lead_id: leadId,
      listing_id: lead.apartment?.id ?? null,
      is_edit: !!lead.reply,
      lead_age_hours: Math.round((Date.now() - new Date(lead.createdAt).getTime()) / 3_600_000),
      message_length: message.length,
    },
    session,
  );
  revalidatePath("/leads");
  return {};
}
