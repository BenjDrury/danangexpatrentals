import { getApartments, getAreas } from "@/lib/data";
import { apartmentPath, areaDisplayName, areaSlug } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";
import { clientKey, json, optionsResponse, rateLimited } from "@/lib/api-utils";
import type { Area } from "types";
import { AMENITIES, browseLink, linkToBrowseQuery } from "@/lib/apartment-search-params";
import { REQUEST_PROCESS, USAGE_POLICY_SHORT, isBulkCrawler } from "@/lib/ai-policy";

export const dynamic = "force-dynamic";

const MAX_PAGE = 10;
const MAX_OFFSET = 30;

export function OPTIONS() {
  return optionsResponse();
}

function num(v: string | null): number | null {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function areaList(areas: Area[]) {
  return areas.map((a) => ({ id: a.id, slug: areaSlug(a), name: areaDisplayName(a) }));
}

/** Bedrooms read from free text (`q`): "3 bedrooms" means three or more, as on the site. */
const matchesUnit = (unit: string | undefined, bedrooms: number) =>
  !unit || unit === "all" || (unit === "studio" ? !bedrooms : unit === "3br" ? bedrooms >= 3 : bedrooms === parseInt(unit, 10));

export async function GET(request: Request) {
  if (isBulkCrawler(request.headers.get("user-agent"))) {
    return json(
      { ok: false, error: "Automated bulk access is not permitted.", usage_policy: USAGE_POLICY_SHORT },
      403,
    );
  }
  if (rateLimited(`l:${clientKey(request)}`, 30, 10 * 60_000)) {
    return json({ ok: false, error: "Too many requests. Try again later.", usage_policy: USAGE_POLICY_SHORT }, 429, {
      "Retry-After": "600",
    });
  }
  const sp = new URL(request.url).searchParams;
  const bedrooms = sp.get("bedrooms")?.trim().toLowerCase() === "studio" ? 0 : num(sp.get("bedrooms"));
  const limit = Math.min(Math.max(num(sp.get("limit")) ?? MAX_PAGE, 1), MAX_PAGE);
  const offset = Math.min(Math.max(num(sp.get("offset")) ?? 0, 0), MAX_OFFSET);

  const [apartments, areas] = await Promise.all([getApartments(), getAreas()]);
  const areaById = new Map(areas.map((a) => [a.id, a]));

  // Same names and values as the /apartments links; only `bedrooms` is an exact number here.
  const { query: q } = linkToBrowseQuery(sp, areas);
  const areaParam = sp.get("area")?.trim();
  if (areaParam && !q.areaId) {
    return json(
      { ok: false, error: `Unknown area "${areaParam.slice(0, 60)}". Use one of the slugs in \`areas\`, or leave area out.`, areas: areaList(areas) },
      422,
    );
  }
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

  return json({
    total: rows.length,
    returned: Math.max(Math.min(rows.length - offset, limit), 0),
    offset,
    next_offset: offset + limit < Math.min(rows.length, MAX_OFFSET + MAX_PAGE) ? offset + limit : null,
    usage_policy: USAGE_POLICY_SHORT,
    note: "Results are capped for personal search. Narrow with area, bedrooms, type, max_price_usd and has. Give the renter `search_page` to see every match. Use GET /api/listings/{id} for details.",
    how_to_request:
      "POST /api/requests with { apartment: <id or slug>, email, user_consent: true }. See /openapi.json.",
    after_a_request: REQUEST_PROCESS,
    search_page: absoluteUrl(browseLink(q, areas)),
    areas: areaList(areas),
    listings: rows.slice(offset, offset + limit).map((a) => {
      const area = areaById.get(a.area_id);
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
    }),
  });
}
