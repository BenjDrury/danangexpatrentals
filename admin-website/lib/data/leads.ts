import { createClient } from "@/lib/supabase/server";

export type Lead = {
  id: string;
  created_at: string;
  budget_range: string | null;
  move_date: string | null;
  length_of_stay: string | null;
  preferred_area: string | null;
  whatsapp: string | null;
  zalo: string | null;
  preferred_contact: string | null;
  email: string | null;
  apartment_id: string | null;
  area_id: string | null;
  source: string;
  /** The renter's own words, when the request included them. */
  notes?: string | null;
};

function mapLead(row: Record<string, unknown>): Lead {
  return {
    id: String(row.id),
    created_at: String(row.created_at),
    budget_range: (row.budget_range as string | null) ?? null,
    move_date: (row.move_date as string | null) ?? null,
    length_of_stay: (row.length_of_stay as string | null) ?? null,
    preferred_area: (row.preferred_area as string | null) ?? null,
    whatsapp: (row.whatsapp as string | null) ?? null,
    zalo: (row.zalo as string | null) ?? null,
    preferred_contact: (row.preferred_contact as string | null) ?? null,
    email: (row.email as string | null) ?? null,
    apartment_id: (row.apartment_id as string | null) ?? null,
    area_id: (row.area_id as string | null) ?? null,
    source: String(row.source ?? "website"),
    notes: (row.notes as string | null) ?? null,
  };
}

/** Number of potential customers (requests from the same email / phone count once). */
export async function getLeadsCount(): Promise<number> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("leads").select("id, created_at, email, whatsapp, zalo");
  if (error || !data) return 0;
  const { groupLeads } = await import("./customers");
  return groupLeads(data.map((r) => mapLead(r as Record<string, unknown>))).length;
}

export async function getLeads(): Promise<Lead[]> {
  const supabase = await createClient();
  const fullSelect =
    "id, created_at, budget_range, move_date, length_of_stay, preferred_area, whatsapp, zalo, preferred_contact, email, apartment_id, area_id, source, notes";
  const midSelect =
    "id, created_at, budget_range, move_date, length_of_stay, preferred_area, whatsapp, email, apartment_id, area_id, source";
  const baseSelect =
    "id, created_at, budget_range, move_date, length_of_stay, preferred_area, whatsapp, email, source";

  const primary = await supabase
    .from("leads")
    .select(fullSelect)
    .order("created_at", { ascending: false });

  const { data, error } =
    primary.error
      ? await supabase
          .from("leads")
          .select(midSelect)
          .order("created_at", { ascending: false })
      : primary;

  if (error || !data) return [];
  return data.map((row) => mapLead(row as Record<string, unknown>));
}
