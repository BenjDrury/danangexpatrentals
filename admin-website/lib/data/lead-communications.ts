import { createClient } from "@/lib/supabase/server";
import type { Lead } from "./leads";

export type CommChannel = "email" | "whatsapp" | "zalo" | "phone" | "note";
export type CommDirection = "outbound" | "inbound" | "internal";
export type CommCounterparty = "lead" | "realtor";

export type LeadCommunication = {
  id: string;
  created_at: string;
  channel: CommChannel;
  direction: CommDirection;
  counterparty: CommCounterparty;
  realtor_name: string | null;
  apartment_id: string | null;
  subject: string | null;
  body: string;
};

export async function getLeadById(id: string): Promise<Lead | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("leads").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const r = data as Record<string, unknown>;
  const s = (k: string) => (r[k] as string | null) ?? null;
  return {
    id: String(r.id),
    created_at: String(r.created_at),
    budget_range: s("budget_range"),
    move_date: s("move_date"),
    length_of_stay: s("length_of_stay"),
    preferred_area: s("preferred_area"),
    whatsapp: s("whatsapp"),
    zalo: s("zalo"),
    preferred_contact: s("preferred_contact"),
    email: s("email"),
    apartment_id: s("apartment_id"),
    area_id: s("area_id"),
    source: String(r.source ?? "website"),
    notes: s("notes"),
  };
}

/** Returns `missingTable: true` until supabase/43-lead-communications.sql has been run. */
export async function getLeadCommunications(
  leadIds: string | string[]
): Promise<{ items: LeadCommunication[]; missingTable: boolean }> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lead_communications")
    .select("id, created_at, channel, direction, counterparty, realtor_name, apartment_id, subject, body")
    .in("lead_id", Array.isArray(leadIds) ? leadIds : [leadIds])
    .order("created_at", { ascending: false });
  if (error) return { items: [], missingTable: true };
  return { items: (data ?? []) as LeadCommunication[], missingTable: false };
}

/** Realtor / company behind a listing, for "who do we talk to about this request". */
export async function getListingRealtor(
  apartmentId: string
): Promise<{ title: string; company: string | null } | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("apartments")
    .select("title, estate_companies(name)")
    .eq("id", apartmentId)
    .maybeSingle();
  if (!data) return null;
  const ec = (data as { estate_companies?: { name?: string } | { name?: string }[] | null })
    .estate_companies;
  const company = Array.isArray(ec) ? ec[0]?.name : ec?.name;
  return { title: String((data as { title?: string }).title ?? ""), company: company ?? null };
}
