import { beachWalkMinutes } from "./beach";
import { cleanKeyword } from "./search-text";
import { AMENITIES, type AmenityKey } from "@/lib/apartment-search-params";
import { cache } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Area, Apartment, ApartmentType, CoworkingSpace, Activity } from "types";
import { DEFAULT_AGENCY_FEE_MONTHS, DEFAULT_DEPOSIT_MONTHS, sanitizeListingDescription } from "types";
import {
  apartmentDerivedSlug,
  apartmentIdPrefixFromParam,
  areaSlugAliases,
} from "./area-utils";
import { validityPublicCutoffIso } from "./listing-validity";
import { sortByRelevance } from "./listing-score";

let anonClient: SupabaseClient | null | undefined;

function getAnonClient(): SupabaseClient | null {
  if (anonClient !== undefined) return anonClient;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    anonClient = null;
    return null;
  }
  anonClient = createClient(url, key);
  return anonClient;
}

const AREAS_SELECT =
  "id, name, images, vibe, price_range, who, created_at, snapshot_date, fx_usd_vnd, area_code, canonical_area_name, admin_districts_pre2025, wards_pre2025, wards_post2025_2025reorg, boundary_notes, centroid_lat, centroid_lon, centroid_note, boundary_geojson, rent_studio_vnd_min, rent_studio_vnd_max, rent_studio_usd_min, rent_studio_usd_max, rent_1br_vnd_min, rent_1br_vnd_max, rent_1br_usd_min, rent_1br_usd_max, rent_2br_vnd_min, rent_2br_vnd_max, rent_2br_usd_min, rent_2br_usd_max, rent_3br_vnd_min, rent_3br_vnd_max, rent_3br_usd_min, rent_3br_usd_max, expat_suitability_score, tenant_profile_tag, avg_lease_term_months, furnished_availability_pct_est, utilities_electricity_note, utilities_internet_note, transport_primary_modes, within5km_beach, within5km_hospital, within5km_international_school, within5km_supermarket, within5km_coworking, nightlife_intensity, safety_notes, noise_air_quality_notes, flood_typhoon_risk, expat_community_presence, sources_urls";

/** Card/list fields only — skip long description and gallery arrays. */
const APARTMENT_LIST_SELECT =
  "id, area_id, review_flagged, lat, lng, location_precision, title, price, price_display, price_amount, price_currency, price_usd, price_vnd, main_image, bedrooms, bathrooms, size_sqm, features, available_from, min_lease_months, property_type, deposit_months, agency_fee_months, utilities_included, sort_order, created_at, updated_at, public_slug, last_validity_check, estate_company_id";

const APARTMENT_DETAIL_SELECT =
  "id, area_id, estate_company_id, lat, lng, location_precision, title, description, price, price_display, price_amount, price_currency, price_usd, price_vnd, main_image, images, bedrooms, bathrooms, size_sqm, features, available_from, min_lease_months, property_type, deposit_months, agency_fee_months, utilities_included, sort_order, created_at, updated_at, status, public_slug, last_validity_check";

function mapApartmentRow(row: Record<string, unknown>): Apartment {
  const propertyType = row.property_type;
  const utilitiesIncluded = row.utilities_included;
  return {
    id: String(row.id),
    area_id: row.area_id as string,
    title: row.title as string,
    description: sanitizeListingDescription(
      (row.description as string | null) ?? null
    ),
    price: Number(row.price),
    price_display: String(row.price_display ?? ""),
    price_amount: row.price_amount != null ? Number(row.price_amount) : null,
    price_currency:
      row.price_currency === "USD" || row.price_currency === "VND"
        ? row.price_currency
        : null,
    price_usd: row.price_usd != null ? Number(row.price_usd) : null,
    price_vnd: row.price_vnd != null ? Number(row.price_vnd) : null,
    main_image: (row.main_image as string) ?? "",
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    bedrooms: Number(row.bedrooms),
    bathrooms: row.bathrooms != null ? Number(row.bathrooms) : null,
    size_sqm: row.size_sqm != null ? Number(row.size_sqm) : null,
    features: Array.isArray(row.features) ? (row.features as Apartment["features"]) : [],
    available_from: (row.available_from as string | null) ?? null,
    min_lease_months: row.min_lease_months != null ? Number(row.min_lease_months) : null,
    property_type:
      propertyType === "apartment" ||
      propertyType === "house" ||
      propertyType === "villa" ||
      propertyType === "serviced"
        ? propertyType
        : null,
    deposit_months: row.deposit_months != null ? Number(row.deposit_months) : null,
    agency_fee_months:
      row.agency_fee_months != null ? Number(row.agency_fee_months) : null,
    utilities_included:
      utilitiesIncluded === "not_included" ||
      utilitiesIncluded === "partial" ||
      utilitiesIncluded === "included"
        ? utilitiesIncluded
        : null,
    sort_order: Number(row.sort_order ?? 0),
    status: (row.status as Apartment["status"]) ?? undefined,
    public_slug: (row.public_slug as string | null) ?? null,
    estate_company_id: (row.estate_company_id as string | null) ?? null,
    review_flagged: row.review_flagged === true,
    lat: row.lat != null ? Number(row.lat) : null,
    lng: row.lng != null ? Number(row.lng) : null,
    location_precision:
      row.location_precision === "building" || row.location_precision === "street" || row.location_precision === "area"
        ? row.location_precision
        : null,
    created_at: row.created_at as string | undefined,
    updated_at: row.updated_at as string | undefined,
    last_validity_check: (row.last_validity_check as string | null) ?? null,
  };
}

/** Companies shown as partners. Empty when it cannot be read: listings then keep their normal order. */
const getVerifiedCompanyIds = cache(async function getVerifiedCompanyIds(): Promise<Set<string>> {
  const supabase = getAnonClient();
  if (!supabase) return new Set();
  const { data } = await supabase.rpc("verified_company_ids");
  return new Set((data as string[] | null) ?? []);
});

/** Pictures partners uploaded themselves, by company. The view leaves out logos copied from Facebook. */
const getPartnerPhotos = cache(async function getPartnerPhotos(): Promise<Map<string, string>> {
  const supabase = getAnonClient();
  if (!supabase) return new Map();
  const { data } = await supabase
    .from("public_realtors")
    .select("id, photo_url")
    .eq("verified", true)
    .not("photo_url", "is", null);
  return new Map((data ?? []).map((r) => [String(r.id), String(r.photo_url)]));
});

/**
 * Imports fill in "no agency fee" and "1 month deposit" when a post says nothing. Outside partner
 * accounts we cannot tell those from real values, so they count as not stated.
 */
function withoutGuessedTerms(apartment: Apartment, fromPartner: boolean): Apartment {
  if (fromPartner) return apartment;
  return {
    ...apartment,
    deposit_months: apartment.deposit_months === DEFAULT_DEPOSIT_MONTHS ? null : apartment.deposit_months,
    agency_fee_months: apartment.agency_fee_months === DEFAULT_AGENCY_FEE_MONTHS ? null : apartment.agency_fee_months,
  };
}

/** One full listing, for its own page and the API. */
async function mapDetailRow(row: Record<string, unknown>): Promise<Apartment> {
  return withoutGuessedTerms(mapApartmentRow(row), (await getVerifiedCompanyIds()).has(String(row.estate_company_id)));
}

/** A listing for a list or card: says whether a partner posted it, without naming the company. */
function mapListRow(row: Record<string, unknown>, verified: Set<string>, photos: Map<string, string>): Apartment {
  const companyId = String(row.estate_company_id);
  const fromPartner = verified.has(companyId);
  const mapped = withoutGuessedTerms(mapApartmentRow(row), fromPartner);
  return {
    ...mapped,
    estate_company_id: null,
    from_partner: fromPartner,
    partner_photo: fromPartner ? photos.get(companyId) ?? null : null,
    beach_walk_min: beachWalkMinutes(mapped),
  };
}

export type OtherOffer = { apartment: Apartment; agent: string | null };

/** Share of three-letter pieces two texts have in common, 0 to 1. */
function textOverlap(a: string | null | undefined, b: string | null | undefined): number {
  const pieces = (s: string) => {
    const t = s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ");
    return new Set(Array.from({ length: Math.max(0, t.length - 2) }, (_, i) => t.slice(i, i + 3)));
  };
  if (!a || !b) return 0;
  const [x, y] = [pieces(a), pieces(b)];
  const shared = [...x].filter((p) => y.has(p)).length;
  return shared / (x.size + y.size - shared || 1);
}

/**
 * The same home offered by other agents: same street or building, same bedrooms, rent within 8%,
 * and the same size or a very similar description. One row per agent, cheapest first.
 */
export async function getOtherOffers(home: Apartment): Promise<OtherOffer[]> {
  const supabase = getAnonClient();
  const placed = home.location_precision === "street" || home.location_precision === "building";
  if (!supabase || !placed || home.lat == null || home.lng == null || !home.price_usd || !home.estate_company_id) return [];
  const near = 0.0005; // about 50 m
  const { data, error } = await supabase
    .from("public_listings")
    .select(APARTMENT_DETAIL_SELECT)
    .gte("last_validity_check", validityPublicCutoffIso())
    .neq("id", home.id)
    .neq("estate_company_id", home.estate_company_id)
    .eq("bedrooms", home.bedrooms)
    .in("location_precision", ["street", "building"])
    .gte("price_usd", Math.floor(home.price_usd * 0.92))
    .lte("price_usd", Math.ceil(home.price_usd * 1.08))
    .gte("lat", home.lat - near)
    .lte("lat", home.lat + near)
    .gte("lng", home.lng - near)
    .lte("lng", home.lng + near)
    .limit(40);
  if (error || !data) return [];

  const byAgent = new Map<string, Apartment>();
  for (const row of data as Record<string, unknown>[]) {
    const other = mapApartmentRow(row);
    const bothSizes = home.size_sqm != null && other.size_sqm != null;
    const same = bothSizes ? home.size_sqm === other.size_sqm : textOverlap(home.description, other.description) >= 0.5;
    const agent = String(row.estate_company_id);
    const kept = byAgent.get(agent);
    if (same && (!kept || (other.price_usd ?? 0) < (kept.price_usd ?? 0))) byAgent.set(agent, other);
  }
  const offers = [...byAgent].sort(([, a], [, b]) => (a.price_usd ?? 0) - (b.price_usd ?? 0)).slice(0, 4);
  return Promise.all(offers.map(async ([id, apartment]) => ({ apartment, agent: (await getPublicRealtor(id))?.name ?? null })));
}

export const getAreas = cache(async function getAreas(): Promise<Area[]> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("areas")
      .select(
        "id, name, images, vibe, price_range, who, aliases, typical_rent_1br_usd, typical_rent_2br_usd, canonical_area_name, centroid_lat, centroid_lon, boundary_geojson"
      )
      .order("id");

    if (error || !data) return [];
    return data as Area[];
  } catch {
    return [];
  }
});

/** Fetch a single area by id with all columns. */
export const getAreaByIdFull = cache(async function getAreaByIdFull(
  id: string
): Promise<Area | null> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("areas")
      .select(AREAS_SELECT)
      .eq("id", id)
      .single();

    if (error || !data) return null;
    return data as Area;
  } catch {
    return null;
  }
});

/** Resolve slug or id to area. Tries id first, then slug from name/canonical_area_name. */
export const getAreaBySlugOrId = cache(async function getAreaBySlugOrId(
  slugOrId: string
): Promise<Area | null> {
  const byId = await getAreaByIdFull(slugOrId);
  if (byId) return byId;

  try {
    const supabase = getAnonClient();
    if (!supabase) return null;

    // Light index for slug match — avoid pulling full AREAS_SELECT for every row.
    const { data, error } = await supabase
      .from("areas")
      .select("id, name, canonical_area_name")
      .order("id");

    if (error || !data || data.length === 0) return null;

    const normalized = String(slugOrId).trim().toLowerCase().replace(/\s+/g, "-");
    const match = data.find((a) =>
      areaSlugAliases(a).some((alias) => alias.toLowerCase() === normalized)
    );
    if (!match) return null;
    return getAreaByIdFull(match.id);
  } catch {
    return null;
  }
});

export const getAreaById = cache(async function getAreaById(
  id: string
): Promise<Area | null> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("areas")
      .select(
        "id, name, images, vibe, price_range, who, aliases, typical_rent_1br_usd, typical_rent_2br_usd, canonical_area_name"
      )
      .eq("id", id)
      .maybeSingle();

    if (error || !data) return null;
    return data as Area;
  } catch {
    return null;
  }
});

export const getApartmentTypes = cache(async function getApartmentTypes(): Promise<
  ApartmentType[]
> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("apartment_types")
      .select("id, title, desc, sort_order")
      .order("sort_order");

    if (error || !data) return [];
    return data.map((row) => ({
      id: String(row.id),
      title: row.title,
      desc: row.desc,
      sort_order: row.sort_order,
    })) as ApartmentType[];
  } catch {
    return [];
  }
});

export const getApartments = cache(async function getApartments(opts?: {
  area_id?: string;
}): Promise<Apartment[]> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return [];

    let query = supabase
      .from("public_listings")
      .select(APARTMENT_LIST_SELECT)
      .gte("last_validity_check", validityPublicCutoffIso())
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .order("id", { ascending: true }); // stable order so 1000-row pages don't overlap

    if (opts?.area_id) query = query.eq("area_id", opts.area_id);
    const [data, verified, photos] = await Promise.all([
      fetchAllPages(query),
      getVerifiedCompanyIds(),
      getPartnerPhotos(),
    ]);
    if (!data) return [];
    // Default order everywhere (home page, listings, areas): best value first.
    return sortByRelevance(data.map((row) => mapListRow(row, verified, photos)));
  } catch {
    return [];
  }
});

/** PostgREST returns at most this many rows per request. */
const PAGE_ROWS = 1000;

/** Read every row of a query, 1000 at a time (a single request silently stops at 1000). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function fetchAllPages(query: any): Promise<Record<string, unknown>[] | null> {
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += PAGE_ROWS) {
    const { data, error } = await query.range(from, from + PAGE_ROWS - 1);
    if (error || !data) return from === 0 ? null : rows;
    rows.push(...(data as Record<string, unknown>[]));
    if (data.length < PAGE_ROWS) return rows;
  }
}

/** Filters accepted by search_public_listings (supabase/80-feature-filter.sql). */
export type ApartmentSearchFilters = {
  areaId?: string;
  unitType?: string;
  propertyType?: string;
  minPrice?: number | null;
  maxPrice?: number | null;
  furnishedOnly?: boolean;
  maxLeaseMonths?: number | null;
  maxDepositMonths?: number | null;
  utilities?: string;
  /** Words the title or description must contain, such as a street or building name. */
  q?: string;
  /** "Must have" keys from AMENITIES, e.g. ["pets", "pool"]. */
  features?: AmenityKey[];
};

/** The search function matches features by the label listings store. */
function toSearchFilters({ features, q: _q, ...rest }: ApartmentSearchFilters) {
  if (!features?.length) return rest;
  return { ...rest, features: AMENITIES.filter((a) => features.includes(a.key)).map((a) => a.label) };
}

/** One condition per typed word: the public title or description must contain it. */
function keywordConditions(q: string | undefined): string[] {
  const words = cleanKeyword(q).split(" ").map((w) => w.replace(/[^\p{L}\p{N}-]/gu, "")).filter(Boolean).slice(0, 6);
  return words.map((w) => `title.ilike."%${w}%",description.ilike."%${w}%"`);
}

export type ApartmentSearchSort = "recommended" | "price_asc" | "price_desc" | "newest";

/** One page of public listings, filtered and sorted in the database, plus the total that match. */
export async function searchPublicApartments(
  filters: ApartmentSearchFilters,
  sort: ApartmentSearchSort,
  offset: number,
  limit: number
): Promise<{ apartments: Apartment[]; total: number }> {
  const supabase = getAnonClient();
  if (!supabase) return { apartments: [], total: 0 };
  let homes = supabase
    .rpc("search_public_listings", { cutoff: validityPublicCutoffIso(), f: toSearchFilters(filters), sort }, { count: "exact" })
    .select(APARTMENT_LIST_SELECT);
  for (const condition of keywordConditions(filters.q)) homes = homes.or(condition);
  const [{ data, error, count }, verified, photos] = await Promise.all([
    homes.range(offset, offset + limit - 1),
    getVerifiedCompanyIds(),
    getPartnerPhotos(),
  ]);
  if (error || !data) return { apartments: [], total: 0 };
  const rows = data as unknown as Record<string, unknown>[];
  return { apartments: rows.map((row) => mapListRow(row, verified, photos)), total: count ?? rows.length };
}

/** Every matching listing, with only the fields typical rents are worked out from. */
export async function searchPublicApartmentRents(filters: ApartmentSearchFilters): Promise<Apartment[]> {
  const supabase = getAnonClient();
  if (!supabase) return [];
  let query = supabase
    .rpc("search_public_listings", { cutoff: validityPublicCutoffIso(), f: toSearchFilters(filters), sort: "recommended" })
    .select("id, area_id, price, price_usd, bedrooms, features, min_lease_months");
  for (const condition of keywordConditions(filters.q)) query = query.or(condition);
  return ((await fetchAllPages(query)) ?? []).map(mapApartmentRow);
}

const APARTMENT_PIN_SELECT =
  "id, area_id, title, lat, lng, location_precision, price, price_display, price_usd, main_image, bedrooms, size_sqm, property_type, public_slug";

/** Every matching listing that has a map location, with only the fields a map pin needs. */
export async function searchPublicApartmentPins(filters: ApartmentSearchFilters): Promise<Apartment[]> {
  const supabase = getAnonClient();
  if (!supabase) return [];
  let query = supabase
    .rpc("search_public_listings", { cutoff: validityPublicCutoffIso(), f: toSearchFilters(filters), sort: "recommended" })
    .select(APARTMENT_PIN_SELECT)
    .not("lat", "is", null)
    .not("lng", "is", null)
    .not("location_precision", "is", null);
  for (const condition of keywordConditions(filters.q)) query = query.or(condition);
  const rows = await fetchAllPages(query);
  return (rows ?? []).map(mapApartmentRow);
}

/** When a public listing was last posted or confirmed: the honest "last updated" of pages that show listings. */
export const getLastListingUpdate = cache(async function getLastListingUpdate(): Promise<string | null> {
  const supabase = getAnonClient();
  if (!supabase) return null;
  const { data } = await supabase
    .from("public_listings")
    .select("last_validity_check")
    .not("last_validity_check", "is", null)
    .order("last_validity_check", { ascending: false })
    .limit(1);
  return data?.[0]?.last_validity_check ?? null;
});

/** Counts service: public listings per area id, from one GROUP BY in the database. */
export const getPublicApartmentCounts = cache(async function getPublicApartmentCounts(): Promise<
  Record<string, number>
> {
  const supabase = getAnonClient();
  if (!supabase) return {};
  const { data, error } = await supabase.rpc("public_apartment_counts", { cutoff: validityPublicCutoffIso() });
  if (error || !data) return {};
  const out: Record<string, number> = {};
  for (const row of data as { area_id: string; n: number }[]) out[row.area_id] = Number(row.n);
  return out;
});

export type ApartmentsPaginated = {
  apartments: Apartment[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/** Fetch apartments with pagination, newest first. 1-based page. */
export const getApartmentsPaginated = cache(async function getApartmentsPaginated(
  page: number,
  limit: number
): Promise<ApartmentsPaginated> {
  try {
    const supabase = getAnonClient();
    if (!supabase) {
      return { apartments: [], total: 0, page: 1, limit, totalPages: 0 };
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from("public_listings")
      .select(APARTMENT_LIST_SELECT, {
        count: "exact",
      })
      .gte("last_validity_check", validityPublicCutoffIso())
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error || !data) {
      return { apartments: [], total: 0, page, limit, totalPages: 0 };
    }

    const total = count ?? 0;
    const apartments = data.map((row) => mapApartmentRow(row as Record<string, unknown>));

    return {
      apartments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  } catch {
    return { apartments: [], total: 0, page: 1, limit, totalPages: 0 };
  }
});

/** Link to the Facebook post a listing came from. The database gives none once the realtor has claimed their account. */
export const getListingSource = cache(async function getListingSource(id: string): Promise<string | null> {
  const supabase = getAnonClient();
  if (!supabase) return null;
  const { data } = await supabase.rpc("public_listing_source", { p_id: id });
  return typeof data === "string" && /^https:\/\//.test(data) ? data : null;
});

export type PublicRealtor = {
  id: string;
  name: string;
  has_logo: boolean;
  listing_count: number;
  /** Claimed in Partner Studio and chosen to be shown. */
  verified: boolean;
  /** Only ever a picture the seller uploaded themselves. */
  photo_url: string | null;
};

/** Public seller card data. Contact details are never included; scraped pictures are never exposed. */
export const getPublicRealtor = cache(async function getPublicRealtor(
  id: string | null | undefined
): Promise<PublicRealtor | null> {
  if (!id) return null;
  try {
    const supabase = getAnonClient();
    if (!supabase) return null;
    const { data } = await supabase
      .from("public_realtors")
      .select("id, name, has_logo, listing_count, verified, photo_url")
      .eq("id", id)
      .maybeSingle();
    return (data as PublicRealtor | null) ?? null;
  } catch {
    return null;
  }
});

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const getApartmentById = cache(async function getApartmentById(
  id: string
): Promise<Apartment | null> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return null;

    const param = id.trim();
    if (!param) return null;

    const cutoff = validityPublicCutoffIso();
    const available = () =>
      supabase
        .from("public_listings")
        .select(APARTMENT_DETAIL_SELECT)
        .gte("last_validity_check", cutoff);

    // Only query uuid column with real UUIDs — invalid values can throw and
    // abort the whole lookup (swallowing slug / derived-slug fallbacks).
    if (UUID_RE.test(param)) {
      const byId = await available().eq("id", param).maybeSingle();
      if (byId.data && !byId.error) {
        return await mapDetailRow(byId.data as Record<string, unknown>);
      }
    }

    const bySlug = await available().eq("public_slug", param).maybeSingle();
    if (bySlug.data && !bySlug.error) {
      return await mapDetailRow(bySlug.data as Record<string, unknown>);
    }

    // Derived SEO slug: {title-slug}-{uuid-prefix}
    // UUID columns don't support LIKE — use an id range on the 8-char prefix.
    const prefix = apartmentIdPrefixFromParam(param);
    if (prefix) {
      const byPrefix = await available()
        .gte("id", `${prefix}-0000-0000-0000-000000000000`)
        .lte("id", `${prefix}-ffff-ffff-ffff-ffffffffffff`)
        .limit(10);
      const rows = byPrefix.data ?? [];
      // A link made before the title changed still ends in the same id: the listing page redirects it to the new address.
      const match =
        rows.find((row) => apartmentDerivedSlug(String(row.id), String(row.title ?? "")) === param) ??
        (rows.length === 1 ? rows[0] : undefined);
      if (match) {
        return await mapDetailRow(match as Record<string, unknown>);
      }
    }

    return null;
  } catch {
    return null;
  }
});

function mapCoworking(row: Record<string, unknown>): CoworkingSpace {
  return {
    id: String(row.id),
    name: String(row.name),
    area_id: (row.area_id as string | null) ?? null,
    neighbourhood_label: (row.neighbourhood_label as string | null) ?? null,
    description: String(row.description ?? ""),
    address: (row.address as string | null) ?? null,
    day_pass_usd: row.day_pass_usd != null ? Number(row.day_pass_usd) : null,
    monthly_usd: row.monthly_usd != null ? Number(row.monthly_usd) : null,
    price_note: (row.price_note as string | null) ?? null,
    wifi_note: (row.wifi_note as string | null) ?? null,
    best_for: (row.best_for as string | null) ?? null,
    website_url: (row.website_url as string | null) ?? null,
    maps_url: (row.maps_url as string | null) ?? null,
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    sort_order: Number(row.sort_order ?? 0),
    published: row.published !== false,
    created_at: row.created_at as string | undefined,
    updated_at: row.updated_at as string | undefined,
  };
}

function mapActivity(row: Record<string, unknown>): Activity {
  return {
    id: String(row.id),
    name: String(row.name),
    category: String(row.category ?? "general"),
    area_id: (row.area_id as string | null) ?? null,
    neighbourhood_label: (row.neighbourhood_label as string | null) ?? null,
    description: String(row.description ?? ""),
    typical_price_usd: row.typical_price_usd != null ? Number(row.typical_price_usd) : null,
    price_note: (row.price_note as string | null) ?? null,
    duration_note: (row.duration_note as string | null) ?? null,
    website_url: (row.website_url as string | null) ?? null,
    maps_url: (row.maps_url as string | null) ?? null,
    booking_url: (row.booking_url as string | null) ?? null,
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    sort_order: Number(row.sort_order ?? 0),
    published: row.published !== false,
    created_at: row.created_at as string | undefined,
    updated_at: row.updated_at as string | undefined,
  };
}

export const getCoworkingSpaces = cache(async function getCoworkingSpaces(): Promise<
  CoworkingSpace[]
> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("coworking_spaces")
      .select("*")
      .eq("published", true)
      .order("sort_order")
      .order("name");

    if (error || !data) return [];
    return data.map((row) => mapCoworking(row as Record<string, unknown>));
  } catch {
    return [];
  }
});

export const getActivities = cache(async function getActivities(): Promise<Activity[]> {
  try {
    const supabase = getAnonClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("activities")
      .select("*")
      .eq("published", true)
      .order("sort_order")
      .order("name");

    if (error || !data) return [];
    return data.map((row) => mapActivity(row as Record<string, unknown>));
  } catch {
    return [];
  }
});
