import { searchPublicApartments, searchPublicApartmentPins } from "@/lib/data";
import { paramsToBrowseQuery } from "@/lib/apartment-search-params";
import { clientKey, json, rateLimited } from "@/lib/api-utils";

/**
 * Backs the /apartments browser: one page of filtered, sorted listings (with the total),
 * or with ?pins=1 every matching listing that has a map location.
 */
export const dynamic = "force-dynamic";

const MAX_LIMIT = 90;
const CACHE = { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" };

export async function GET(request: Request) {
  if (rateLimited(`as:${clientKey(request)}`, 240, 10 * 60_000)) {
    return json({ error: "Too many requests. Try again later." }, 429, { "Retry-After": "600" });
  }
  const sp = new URL(request.url).searchParams;
  const { sort, ...filters } = paramsToBrowseQuery(sp);

  if (sp.get("pins") === "1") {
    const pins = await searchPublicApartmentPins(filters);
    return json({ apartments: pins }, 200, CACHE);
  }

  const offset = Math.max(0, Math.floor(Number(sp.get("offset")) || 0));
  const limit = Math.min(MAX_LIMIT, Math.max(1, Math.floor(Number(sp.get("limit")) || 9)));
  const page = await searchPublicApartments(filters, sort, offset, limit);
  return json(page, 200, CACHE);
}
