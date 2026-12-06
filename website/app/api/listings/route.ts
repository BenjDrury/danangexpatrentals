import { getApartments, getAreas } from "@/lib/data";
import { apartmentPath, areaDisplayName, areaSlug } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";
import { clientKey, json, optionsResponse, rateLimited } from "@/lib/api-utils";
import { USAGE_POLICY_SHORT, isBulkCrawler } from "@/lib/ai-policy";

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
  const areaParam = sp.get("area")?.trim().toLowerCase() || null;
  const bedrooms = num(sp.get("bedrooms"));
  const maxUsd = num(sp.get("max_price_usd"));
  const minUsd = num(sp.get("min_price_usd"));
  const limit = Math.min(Math.max(num(sp.get("limit")) ?? MAX_PAGE, 1), MAX_PAGE);
  const offset = Math.min(Math.max(num(sp.get("offset")) ?? 0, 0), MAX_OFFSET);

  const [apartments, areas] = await Promise.all([getApartments(), getAreas()]);
  const areaById = new Map(areas.map((a) => [a.id, a]));

  let rows = apartments;
  if (areaParam) {
    rows = rows.filter((a) => {
      const area = areaById.get(a.area_id);
      if (!area) return false;
      return (
        area.id.toLowerCase() === areaParam ||
        areaSlug(area) === areaParam ||
        areaDisplayName(area).toLowerCase().includes(areaParam)
      );
    });
  }
  if (bedrooms != null) rows = rows.filter((a) => a.bedrooms === bedrooms);
  if (maxUsd != null) rows = rows.filter((a) => a.price_usd != null && a.price_usd <= maxUsd);
  if (minUsd != null) rows = rows.filter((a) => a.price_usd != null && a.price_usd >= minUsd);

  return json({
    total: rows.length,
    returned: Math.max(Math.min(rows.length - offset, limit), 0),
    offset,
    next_offset: offset + limit < Math.min(rows.length, MAX_OFFSET + MAX_PAGE) ? offset + limit : null,
    usage_policy: USAGE_POLICY_SHORT,
    note: "Results are capped for personal search. Narrow with area, bedrooms and max_price_usd. Use GET /api/listings/{id} for details.",
    how_to_request:
      "POST /api/requests with { apartment: <id or slug>, email, user_consent: true }. See /openapi.json.",
    areas: areas.map((a) => ({ id: a.id, slug: areaSlug(a), name: areaDisplayName(a) })),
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
      };
    }),
  });
}
