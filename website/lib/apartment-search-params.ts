import type { ApartmentSearchFilters, ApartmentSearchSort } from "./data";

/** Shape the browse page sends: the sidebar filters plus sort. Shared by the client and the API route. */
export type BrowseQuery = ApartmentSearchFilters & { sort: ApartmentSearchSort };

const SORTS: ApartmentSearchSort[] = ["recommended", "price_asc", "price_desc", "newest"];
const TEXT_KEYS = ["areaId", "unitType", "propertyType", "utilities"] as const;
const NUM_KEYS = ["minPrice", "maxPrice", "maxLeaseMonths", "maxDepositMonths"] as const;

/** Only non-default filters go in the URL, so the common case is a short, cacheable query string. */
export function browseQueryToParams(q: BrowseQuery): URLSearchParams {
  const p = new URLSearchParams();
  for (const k of TEXT_KEYS) if (q[k] && q[k] !== "all") p.set(k, String(q[k]));
  for (const k of NUM_KEYS) if (q[k] != null) p.set(k, String(q[k]));
  if (q.furnishedOnly) p.set("furnishedOnly", "1");
  if (q.sort !== "recommended") p.set("sort", q.sort);
  return p;
}

/** Parse and whitelist; anything unknown or malformed is dropped. */
export function paramsToBrowseQuery(p: URLSearchParams): BrowseQuery {
  const q: BrowseQuery = { sort: "recommended" };
  for (const k of TEXT_KEYS) {
    const v = p.get(k);
    if (v && /^[\w-]{1,40}$/.test(v)) q[k] = v;
  }
  for (const k of NUM_KEYS) {
    const v = p.get(k);
    if (v == null || v === "") continue;
    const n = Number(v);
    if (Number.isFinite(n)) q[k] = n;
  }
  if (p.get("furnishedOnly") === "1") q.furnishedOnly = true;
  const sort = p.get("sort") as ApartmentSearchSort | null;
  if (sort && SORTS.includes(sort)) q.sort = sort;
  return q;
}
