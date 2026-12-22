"use server";

import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { getLeadsForCompany } from "@/lib/data/leads";
import { getServiceRoleClient } from "@/lib/supabase/server";

/** The realtor's answer about viewings. It lands in the admin inbox, on the renter's thread. */
export async function sendViewingInfo(leadId: string, messageRaw: string): Promise<{ error?: string }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: "Unauthorized." };
  const message = messageRaw.trim();
  if (message.length < 2 || message.length > 2000) return { error: "Write 2 to 2000 characters." };

  const leads = await getLeadsForCompany(session.estateCompanyId);
  const lead = leads.find((l) => l.id === leadId && l.kind === "own" && !l.closed);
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
