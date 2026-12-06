import type { Apartment } from "types";
import { getAnonClient } from "./client";
import { createClient } from "@/lib/supabase/server";

export async function getApartmentsCount() {
  // Signed-in admin client: the public (anon) client only sees published listings now.
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("apartments")
    .select("id", { count: "exact", head: true });
  if (error) return 0;
  return count ?? 0;
}

export async function getApartments(opts?: { area_id?: string }): Promise<Apartment[]> {
  const supabase = getAnonClient();
  if (!supabase) return [];

  // List views only need filter/table columns — skip heavy description/images.
  let query = supabase
    .from("apartments")
    .select(
      "id, area_id, title, price, bedrooms, size_sqm, features, sort_order, created_at"
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (opts?.area_id) query = query.eq("area_id", opts.area_id);
  const { data, error } = await query;

  if (error || !data) return [];
  return data.map((row) => ({
    id: String(row.id),
    area_id: row.area_id,
    title: row.title,
    description: null,
    price: row.price,
    price_display: "",
    main_image: "",
    images: [],
    bedrooms: row.bedrooms,
    bathrooms: null,
    size_sqm: row.size_sqm ?? null,
    features: Array.isArray(row.features) ? row.features : [],
    available_from: null,
    min_lease_months: null,
    property_type: null,
    deposit_months: null,
    agency_fee_months: null,
    utilities_included: null,
    sort_order: row.sort_order ?? 0,
    created_at: row.created_at,
    updated_at: row.created_at,
  })) as Apartment[];
}

export type AdminApartmentRow = {
  id: string;
  area_id: string;
  title: string;
  price: number;
  bedrooms: number;
  size_sqm: number | null;
  property_type: string | null;
  min_lease_months: number | null;
  status: string | null;
  scraped: boolean;
  review: string[];
};

/** Admin list: includes drafts (signed-in admin client), with type, lease, status and review flags. */
export async function getAdminApartments(): Promise<AdminApartmentRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("apartments")
    .select("id, area_id, title, price, bedrooms, size_sqm, property_type, min_lease_months, status, source_post_id, attributes")
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error || !data) return [];
  return data.map((r) => ({
    id: String(r.id),
    area_id: r.area_id,
    title: r.title,
    price: r.price,
    bedrooms: r.bedrooms,
    size_sqm: r.size_sqm ?? null,
    property_type: r.property_type ?? null,
    min_lease_months: r.min_lease_months ?? null,
    status: r.status ?? null,
    scraped: !!r.source_post_id,
    review: Array.isArray(r.attributes?.review) ? r.attributes.review : [],
  }));
}
