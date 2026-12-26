import { getApartments, getAreas } from "@/lib/data";
import { apartmentPath, areaDisplayName, areaSlug } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";
import type { Apartment, Area } from "types";
import { AMENITIES, browseLink, linkToBrowseQuery } from "@/lib/apartment-search-params";

/** Search and output shared by /api/listings and the MCP server (/mcp), so both keep the same limits and fields. */
export const MAX_PAGE = 10;
export const MAX_OFFSET = 30;

export function num(v: string | null): number | null {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export function areaList(areas: Area[]) {
  return areas.map((a) => ({ id: a.id, slug: areaSlug(a), name: areaDisplayName(a) }));
}

/** Bedrooms read from free text (`q`): "3 bedrooms" means three or more, as on the site. */
const matchesUnit = (unit: string | undefined, bedrooms: number) =>
  !unit || unit === "all" || (unit === "studio" ? !bedrooms : unit === "3br" ? bedrooms >= 3 : bedrooms === parseInt(unit, 10));

/** The public facts about one home. Every field here is already on the site. */
export function publicListing(a: Apartment, area: Area | null | undefined) {
  return {
    id: a.id,
    slug: apartmentPath(a).replace("/apartments/", ""),
    title: a.title,
    url: absoluteUrl(apartmentPath(a)),
    area: area ? areaDisplayName(area) : null,
    bedrooms: a.bedrooms,
    bathrooms: a.bathrooms,
    size_sqm: a.size_sqm,
    price_usd_per_month: a.price_usd,
    price_vnd_per_month: a.price_vnd,
    price_display: a.price_display,
    available_from: a.available_from,
    min_lease_months: a.min_lease_months,
    property_type: a.property_type,
    utilities_included: a.utilities_included,
    deposit_months: a.deposit_months,
    agency_fee_months: a.agency_fee_months,
    features: a.features,
    from_partner: Boolean(a.from_partner),
  };
}

/** Takes the same names and values as the /apartments links; only `bedrooms` is an exact number here. */
export async function searchListings(sp: URLSearchParams) {
  const bedrooms = sp.get("bedrooms")?.trim().toLowerCase() === "studio" ? 0 : num(sp.get("bedrooms"));
  const limit = Math.min(Math.max(num(sp.get("limit")) ?? MAX_PAGE, 1), MAX_PAGE);
  const offset = Math.min(Math.max(num(sp.get("offset")) ?? 0, 0), MAX_OFFSET);

  const [apartments, areas] = await Promise.all([getApartments(), getAreas()]);
  const areaById = new Map(areas.map((a) => [a.id, a]));

  const { query: q } = linkToBrowseQuery(sp, areas);
  const areaParam = sp.get("area")?.trim();
  if (areaParam && !q.areaId) return { ok: false as const, unknownArea: areaParam.slice(0, 60), areas: areaList(areas) };

  const labels = AMENITIES.filter((a) => q.features?.includes(a.key)).map((a) => a.label.toLowerCase());
  const words = (q.q ?? "").toLowerCase().split(" ").filter(Boolean);
  const rows = apartments.filter((a) => {
    const features = a.features.map((f) => f.toLowerCase());
    return (
      (!q.areaId || a.area_id === q.areaId) &&
      (bedrooms == null ? matchesUnit(q.unitType, a.bedrooms) : a.bedrooms === bedrooms) &&
      (!q.propertyType || a.property_type === q.propertyType) &&
      (q.minPrice == null || (a.price_usd != null && a.price_usd >= q.minPrice)) &&
      (q.maxPrice == null || (a.price_usd != null && a.price_usd <= q.maxPrice)) &&
      (q.maxLeaseMonths == null || (a.min_lease_months != null && a.min_lease_months <= q.maxLeaseMonths)) &&
      (q.maxDepositMonths == null || (a.deposit_months != null && a.deposit_months <= q.maxDepositMonths)) &&
      (!q.furnishedOnly || features.some((f) => f.includes("furnished"))) &&
      labels.every((l) => features.includes(l)) &&
      words.every((w) => `${a.title} ${a.description ?? ""}`.toLowerCase().includes(w))
    );
  });
  if (q.sort === "price_asc") rows.sort((a, b) => a.price - b.price);
  if (q.sort === "price_desc") rows.sort((a, b) => b.price - a.price);
  if (q.sort === "newest") rows.sort((a, b) => (b.updated_at ?? "").localeCompare(a.updated_at ?? ""));

  return {
    ok: true as const,
    /** False when the database gave us nothing, so "0 homes" is not a real answer. */
    loaded: apartments.length > 0,
    total: rows.length,
    returned: Math.max(Math.min(rows.length - offset, limit), 0),
    offset,
    next_offset: offset + limit < Math.min(rows.length, MAX_OFFSET + MAX_PAGE) ? offset + limit : null,
    search_page: absoluteUrl(browseLink(q, areas)),
    areas: areaList(areas),
    listings: rows.slice(offset, offset + limit).map((a) => publicListing(a, areaById.get(a.area_id))),
  };
}
