import { getApartmentById, getAreaById } from "@/lib/data";
import { apartmentPath, areaDisplayName } from "@/lib/area-utils";
import { absoluteUrl } from "@/lib/seo";
import { clientKey, json, optionsResponse, rateLimited } from "@/lib/api-utils";
import { USAGE_POLICY_SHORT, isBulkCrawler } from "@/lib/ai-policy";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return optionsResponse();
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (isBulkCrawler(request.headers.get("user-agent"))) {
    return json({ ok: false, error: "Automated bulk access is not permitted.", usage_policy: USAGE_POLICY_SHORT }, 403);
  }
  if (rateLimited(`d:${clientKey(request)}`, 30, 10 * 60_000)) {
    return json({ ok: false, error: "Too many requests. Try again later.", usage_policy: USAGE_POLICY_SHORT }, 429, {
      "Retry-After": "600",
    });
  }
  const { id } = await params;
  const a = await getApartmentById(id);
  if (!a) return json({ ok: false, error: "Listing not found or no longer available." }, 404);
  const area = a.area_id ? await getAreaById(a.area_id) : null;

  return json({
    usage_policy: USAGE_POLICY_SHORT,
    id: a.id,
    title: a.title,
    url: absoluteUrl(apartmentPath(a)),
    area: area ? areaDisplayName(area) : null,
    description: a.description ? a.description.slice(0, 1200) : null,
    bedrooms: a.bedrooms,
    bathrooms: a.bathrooms,
    size_sqm: a.size_sqm,
    price_usd_per_month: a.price_usd,
    price_vnd_per_month: a.price_vnd,
    price_display: a.price_display,
    available_from: a.available_from,
    min_lease_months: a.min_lease_months,
    deposit_months: a.deposit_months,
    agency_fee_months: a.agency_fee_months,
    utilities_included: a.utilities_included,
    property_type: a.property_type,
    features: a.features,
    photos: "Photos are on the listing page (url above); not available via the API.",
    how_to_request: "POST /api/requests with { apartment: id, email, user_consent: true }",
  });
}
