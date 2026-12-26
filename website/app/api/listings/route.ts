import { clientKey, json, optionsResponse, rateLimited } from "@/lib/api-utils";
import { REQUEST_PROCESS, USAGE_POLICY_SHORT, isBulkCrawler } from "@/lib/ai-policy";
import { searchListings } from "@/lib/listing-search";

export const dynamic = "force-dynamic";

export function OPTIONS() {
  return optionsResponse();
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
  const found = await searchListings(new URL(request.url).searchParams);
  if (!found.ok) {
    return json(
      { ok: false, error: `Unknown area "${found.unknownArea}". Use one of the slugs in \`areas\`, or leave area out.`, areas: found.areas },
      422,
    );
  }
  return json({
    total: found.total,
    returned: found.returned,
    offset: found.offset,
    next_offset: found.next_offset,
    usage_policy: USAGE_POLICY_SHORT,
    note: "Results are capped for personal search. Narrow with area, bedrooms, type, max_price_usd and has. Give the renter `search_page` to see every match. Use GET /api/listings/{id} for details.",
    how_to_request:
      "POST /api/requests with { apartment: <id or slug>, email, user_consent: true }. See /openapi.json.",
    after_a_request: REQUEST_PROCESS,
    search_page: found.search_page,
    areas: found.areas,
    listings: found.listings,
  });
}
