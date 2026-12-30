"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requirePartner } from "@/lib/auth";
import { hasAnyCommission, parseCommissionFormData } from "@/lib/deal-commission";
import { createClient } from "@/lib/supabase/server";
import { parseContactKind } from "@/lib/contact-kind";
import {
  defaultDealRole,
  parseDealRole,
  parseDealStage,
  type DealRole,
  type DealStage,
} from "@/lib/deal-role";
import { parseLeadStatus, type LeadStatus } from "@/lib/lead-status";
import { captureServer } from "@/lib/analytics-server";

export type ContactFormState = {
  error?: string;
  ok?: boolean;
  contactId?: string;
};

async function assertContactOwned(
  supabase: Awaited<ReturnType<typeof createClient>>,
  estateCompanyId: string,
  contactId: string
): Promise<boolean> {
  const { data } = await supabase
    .from("partner_contacts")
    .select("id")
    .eq("id", contactId)
    .eq("estate_company_id", estateCompanyId)
    .maybeSingle();
  return Boolean(data);
}

function revalidateDealPaths(opts: {
  contactId?: string | null;
  apartmentId?: string | null;
}) {
  revalidatePath("/contacts");
  revalidatePath("/listings");
  if (opts.contactId) revalidatePath(`/contacts/${opts.contactId}`);
  if (opts.apartmentId) revalidatePath(`/listings/${opts.apartmentId}`);
}

export async function createContact(
  _prev: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name is required." };

  const phone = String(formData.get("phone") ?? "").trim() || null;
  const whatsapp = String(formData.get("whatsapp") ?? "").trim() || null;
  const email = String(formData.get("email") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const kind = parseContactKind(formData.get("kind"));
  const apartmentId = String(formData.get("apartment_id") ?? "").trim() || null;
  const commission = parseCommissionFormData(formData);
  if ("error" in commission) return { error: commission.error };

  const supabase = await createClient();
  const { data: contact, error } = await supabase
    .from("partner_contacts")
    .insert({
      estate_company_id: session.estateCompanyId,
      name,
      phone,
      whatsapp,
      email,
      notes,
      kind,
    })
    .select("id")
    .single();

  if (error || !contact) {
    if (error?.message?.toLowerCase().includes("partner_contacts")) {
      return { error: "Contacts table missing — run supabase/12-partner-portal.sql." };
    }
    return { error: error?.message ?? "Could not save contact." };
  }

  if (apartmentId || hasAnyCommission(commission)) {
    const { error: dealError } = await supabase.from("partner_deals").insert({
      estate_company_id: session.estateCompanyId,
      contact_id: contact.id,
      apartment_id: apartmentId,
      role: defaultDealRole(kind),
      notes: commission.notes,
      expected_commission_usd: commission.expected_commission_usd,
      expected_commission_pct: commission.expected_commission_pct,
      stage: "inquiry",
    });
    if (dealError && !dealError.message.toLowerCase().includes("partner_deals")) {
      return { error: `Contact saved, but deal note failed: ${dealError.message}` };
    }
  }

  await captureServer(
    "contact_created",
    {
      contact_id: contact.id,
      kind,
      has_listing: Boolean(apartmentId),
      has_commission: hasAnyCommission(commission),
    },
    session,
  );

  revalidateDealPaths({ contactId: contact.id, apartmentId });
  return { ok: true, contactId: contact.id };
}

export async function updateContact(
  contactId: string,
  _prev: ContactFormState,
  formData: FormData
): Promise<ContactFormState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  if (!contactId?.trim()) return { error: "Missing contact." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Name is required." };

  const phone = String(formData.get("phone") ?? "").trim() || null;
  const whatsapp = String(formData.get("whatsapp") ?? "").trim() || null;
  const email = String(formData.get("email") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;
  const kind = parseContactKind(formData.get("kind"));

  const supabase = await createClient();
  const owned = await assertContactOwned(supabase, session.estateCompanyId, contactId);
  if (!owned) return { error: "Contact not found." };

  const { error } = await supabase
    .from("partner_contacts")
    .update({
      name,
      phone,
      whatsapp,
      email,
      notes,
      kind,
      updated_at: new Date().toISOString(),
    })
    .eq("id", contactId)
    .eq("estate_company_id", session.estateCompanyId);

  if (error) return { error: error.message };

  await captureServer("contact_updated", { contact_id: contactId }, session);

  revalidatePath("/contacts");
  revalidatePath(`/contacts/${contactId}`);
  return { ok: true, contactId };
}

export async function setLeadStatus(contactId: string, status: LeadStatus): Promise<{ error?: string }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  const next = parseLeadStatus(status);
  if (!contactId?.trim() || !next) return { error: "Nothing to save." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("partner_contacts")
    .update({ lead_status: next, updated_at: new Date().toISOString() })
    .eq("id", contactId)
    .eq("estate_company_id", session.estateCompanyId)
    .select("id")
    .maybeSingle();
  if (error) return { error: error.message };
  if (!data) return { error: "Contact not found." };

  await captureServer("lead_status_set", { contact_id: contactId, status: next }, session);
  revalidatePath("/contacts");
  revalidatePath(`/contacts/${contactId}`);
  revalidatePath("/chats");
  return {};
}

export async function deleteContact(contactId: string): Promise<{ error?: string }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  if (!contactId?.trim()) return { error: "Missing contact." };

  const supabase = await createClient();
  const owned = await assertContactOwned(supabase, session.estateCompanyId, contactId);
  if (!owned) return { error: "Contact not found." };

  // Clear deal links first so FK set-null leaves no orphaned contact refs in UI.
  await supabase
    .from("partner_deals")
    .update({ contact_id: null, updated_at: new Date().toISOString() })
    .eq("contact_id", contactId)
    .eq("estate_company_id", session.estateCompanyId);

  const { error } = await supabase
    .from("partner_contacts")
    .delete()
    .eq("id", contactId)
    .eq("estate_company_id", session.estateCompanyId);

  if (error) return { error: error.message };

  await captureServer("contact_deleted", { contact_id: contactId }, session);

  revalidatePath("/contacts");
  redirect("/contacts");
}

export type DealActionState = { error?: string; ok?: boolean };

export async function connectListing(
  contactId: string,
  _prev: DealActionState,
  formData: FormData
): Promise<DealActionState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  if (!contactId?.trim()) return { error: "Missing contact." };

  const apartmentId = String(formData.get("apartment_id") ?? "").trim();
  if (!apartmentId) return { error: "Pick a listing to connect." };
  const commission = parseCommissionFormData(formData);
  if ("error" in commission) return { error: commission.error };

  const supabase = await createClient();
  const owned = await assertContactOwned(supabase, session.estateCompanyId, contactId);
  if (!owned) return { error: "Contact not found." };

  const { data: listing } = await supabase
    .from("apartments")
    .select("id")
    .eq("id", apartmentId)
    .eq("estate_company_id", session.estateCompanyId)
    .maybeSingle();
  if (!listing) return { error: "Listing not found." };

  const { data: existing } = await supabase
    .from("partner_deals")
    .select("id")
    .eq("estate_company_id", session.estateCompanyId)
    .eq("contact_id", contactId)
    .eq("apartment_id", apartmentId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("partner_deals")
      .update({
        notes: commission.notes,
        expected_commission_usd: commission.expected_commission_usd,
        expected_commission_pct: commission.expected_commission_pct,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existing.id);
    if (error) return { error: error.message };

    await captureServer(
      "deal_contact_connected",
      {
        listing_id: apartmentId,
        contact_id: contactId,
        source: "contact_page",
      },
      session,
    );

    revalidateDealPaths({ contactId, apartmentId });
    return { ok: true };
  }

  const { error } = await supabase.from("partner_deals").insert({
    estate_company_id: session.estateCompanyId,
    contact_id: contactId,
    apartment_id: apartmentId,
    role: parseDealRole(formData.get("role")) ?? "prospect",
    notes: commission.notes,
    expected_commission_usd: commission.expected_commission_usd,
    expected_commission_pct: commission.expected_commission_pct,
    stage: "inquiry",
  });

  if (error) {
    if (error.message.toLowerCase().includes("partner_deals")) {
      return { error: "Deals table missing — run supabase/12-partner-portal.sql." };
    }
    return { error: error.message };
  }

  await captureServer(
    "deal_contact_connected",
    {
      listing_id: apartmentId,
      contact_id: contactId,
      source: "contact_page",
    },
    session,
  );

  revalidateDealPaths({ contactId, apartmentId });
  return { ok: true };
}

export async function updateDealCommission(
  dealId: string,
  _prev: DealActionState,
  formData: FormData
): Promise<DealActionState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  if (!dealId?.trim()) return { error: "Missing deal." };

  const commission = parseCommissionFormData(formData);
  if ("error" in commission) return { error: commission.error };

  const supabase = await createClient();
  const { data: deal, error: fetchError } = await supabase
    .from("partner_deals")
    .select("id, contact_id, apartment_id")
    .eq("id", dealId)
    .eq("estate_company_id", session.estateCompanyId)
    .maybeSingle();

  if (fetchError) return { error: fetchError.message };
  if (!deal) return { error: "Deal not found." };

  const { error } = await supabase
    .from("partner_deals")
    .update({
      notes: commission.notes,
      expected_commission_usd: commission.expected_commission_usd,
      expected_commission_pct: commission.expected_commission_pct,
      updated_at: new Date().toISOString(),
    })
    .eq("id", dealId)
    .eq("estate_company_id", session.estateCompanyId);

  if (error) return { error: error.message };

  await captureServer(
    "deal_commission_updated",
    {
      deal_id: dealId,
      contact_id: deal.contact_id,
      listing_id: deal.apartment_id,
    },
    session,
  );

  revalidateDealPaths({
    contactId: deal.contact_id,
    apartmentId: deal.apartment_id,
  });
  return { ok: true };
}

export async function updateDealLink(
  dealId: string,
  change: { role?: DealRole; stage?: DealStage }
): Promise<DealActionState> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };

  const role = parseDealRole(change.role);
  const stage = parseDealStage(change.stage);
  if (!dealId?.trim() || (!role && !stage)) return { error: "Nothing to save." };

  const supabase = await createClient();
  const { data: deal, error } = await supabase
    .from("partner_deals")
    .update({
      ...(role ? { role } : {}),
      ...(stage ? { stage } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", dealId)
    .eq("estate_company_id", session.estateCompanyId)
    .select("contact_id, apartment_id")
    .maybeSingle();

  if (error) return { error: error.message };
  if (!deal) return { error: "Deal not found." };

  await captureServer(
    "deal_link_updated",
    { deal_id: dealId, role, stage, contact_id: deal.contact_id, listing_id: deal.apartment_id },
    session,
  );

  revalidateDealPaths({ contactId: deal.contact_id, apartmentId: deal.apartment_id });
  return { ok: true };
}

export async function disconnectDeal(
  contactId: string,
  dealId: string
): Promise<{ error?: string }> {
  const session = await requirePartner();
  if (!session) return { error: "Unauthorized." };
  if (!contactId?.trim() || !dealId?.trim()) return { error: "Missing deal." };

  const supabase = await createClient();
  const owned = await assertContactOwned(supabase, session.estateCompanyId, contactId);
  if (!owned) return { error: "Contact not found." };

  const { data: deal } = await supabase
    .from("partner_deals")
    .select("apartment_id")
    .eq("id", dealId)
    .eq("contact_id", contactId)
    .eq("estate_company_id", session.estateCompanyId)
    .maybeSingle();

  const { error } = await supabase
    .from("partner_deals")
    .delete()
    .eq("id", dealId)
    .eq("contact_id", contactId)
    .eq("estate_company_id", session.estateCompanyId);

  if (error) return { error: error.message };

  await captureServer(
    "deal_disconnected",
    {
      deal_id: dealId,
      contact_id: contactId,
      listing_id: deal?.apartment_id ?? null,
    },
    session,
  );

  revalidateDealPaths({
    contactId,
    apartmentId: deal?.apartment_id ?? null,
  });
  return {};
}
