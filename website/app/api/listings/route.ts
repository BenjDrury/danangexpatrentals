import { getApartments, getAreas } from "@/lib/data";
import { apartmentPath, areaDisplayName, areaSlug } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";
import { json, optionsResponse } from "@/lib/api-utils";

export const revalidate = 600;

export function OPTIONS() {
  return optionsResponse();
}

function num(v: string | null): number | null {
  if (!v) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const areaParam = sp.get("area")?.trim().toLowerCase() || null;
  const bedrooms = num(sp.get("bedrooms"));
  const maxUsd = num(sp.get("max_price_usd"));
  const minUsd = num(sp.get("min_price_usd"));
  const limit = Math.min(Math.max(num(sp.get("limit")) ?? 20, 1), 50);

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
    returned: Math.min(rows.length, limit),
    how_to_request:
      "POST /api/requests with { apartment: <id or slug>, email, user_consent: true }. See /openapi.json.",
    areas: areas.map((a) => ({ id: a.id, slug: areaSlug(a), name: areaDisplayName(a) })),
    listings: rows.slice(0, limit).map((a) => {
      const area = areaById.get(a.area_id);
      return {
        id: a.id,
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
