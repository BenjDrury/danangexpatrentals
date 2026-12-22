"use server";

import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth";
import { captureServer } from "@/lib/analytics-server";
import { groupAreaRequests } from "@/lib/area-requests";
import { getLeadsForCompany } from "@/lib/data/leads";
import { sendIntroRequestEmail } from "@/lib/intro-request-email";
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

/** The realtor wants to meet a renter who is looking in one of their areas. We decide and introduce them. */
export async function requestIntro(personId: string): Promise<{ requestedAt?: string; error?: string }> {
  const session = await requirePartner();
  if (!session || session.isAdmin) return { error: "Unauthorized." };
  const request = groupAreaRequests(await getLeadsForCompany(session.estateCompanyId)).find((r) => r.personId === personId);
  if (!request) return { error: "This request is no longer open." };
  if (request.requestedAt) return { requestedAt: request.requestedAt };

  const service = getServiceRoleClient();
  if (!service) return { error: "Not available right now." };
  const { data: saved, error } = await service
    .from("renter_intro_requests")
    .upsert(
      {
        estate_company_id: session.estateCompanyId,
        person_id: personId,
        lead_id: request.leadIds[0],
        apartment_id: request.listings[0]?.id ?? null,
        user_id: session.user.id,
      },
      { onConflict: "estate_company_id,person_id", ignoreDuplicates: true },
    )
    .select("created_at")
    .maybeSingle();
  if (error) return { error: "Could not send. Try again." };
  // No row back: a second click or a colleague was first, and that one already sent the email.
  if (!saved) return { requestedAt: new Date().toISOString() };

  const [{ data: company }, { data: renter }] = await Promise.all([
    service.from("estate_companies").select("name").eq("id", session.estateCompanyId).maybeSingle(),
    service.from("leads").select("email, whatsapp, zalo").eq("id", request.leadIds[0]).maybeSingle(),
  ]);
  // The request is saved and shows in the admin inbox, so a failed email is logged, not shown to the realtor.
  const mail = await sendIntroRequestEmail({
    companyId: session.estateCompanyId,
    companyName: (company?.name as string | undefined) ?? "A realtor",
    renter: { email: renter?.email ?? null, whatsapp: renter?.whatsapp ?? null, zalo: renter?.zalo ?? null },
    request,
  }).catch((e: unknown) => ({ error: String(e) }));
  if (mail.error) console.error("intro request email failed", mail.error);

  await captureServer(
    "renter_intro_requested",
    {
      lead_id: request.leadIds[0],
      listing_id: request.listings[0]?.id ?? null,
      request_count: request.leadIds.length,
      fit: request.fit.level,
      emailed: !mail.error,
    },
    session,
  );
  revalidatePath("/leads");
  return { requestedAt: saved.created_at as string };
}
