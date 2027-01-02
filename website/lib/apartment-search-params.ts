import type { Area } from "types";
import { cleanKeyword, parseSearchText } from "./search-text";
import { areaPath, areaSlugAliases } from "./area-utils";
import type { ApartmentSearchFilters, ApartmentSearchSort } from "./data";

/** Shape the browse page sends: the sidebar filters plus sort. Shared by the client, the page and the API route. */
export type BrowseQuery = ApartmentSearchFilters & { sort: ApartmentSearchSort };

type AreaRef = Pick<Area, "id" | "name" | "canonical_area_name">;

/** Homes per page on /apartments. */
export const BROWSE_PER_PAGE = 24;

/** Steps offered in the budget and stay menus. A link can hold any number. */
export const BUDGETS = [300, 400, 500, 600, 800, 1000, 1500];
export const STAYS = [
  { months: 1, en: "1 month", vi: "1 tháng" },
  { months: 3, en: "3 months", vi: "3 tháng" },
  { months: 6, en: "6 months", vi: "6 tháng" },
  { months: 12, en: "1 year", vi: "1 năm" },
];

const SORTS: ApartmentSearchSort[] = ["recommended", "price_asc", "price_desc", "newest"];
const TEXT_KEYS = ["areaId", "unitType", "propertyType", "utilities"] as const;
const NUM_KEYS = ["minPrice", "maxPrice", "maxLeaseMonths", "maxDepositMonths"] as const;

/** "Must have" filters. `label` is the feature exactly as listings store it. */
export const AMENITIES = [
  { key: "pets", label: "Pet friendly", en: "Pets allowed", vi: "Cho nuôi thú cưng" },
  { key: "pool", label: "Pool", en: "Pool", vi: "Hồ bơi" },
  { key: "beach", label: "Near beach", en: "Near the beach", vi: "Gần biển" },
  { key: "gym", label: "Gym", en: "Gym", vi: "Phòng gym" },
  { key: "sea_view", label: "Sea view", en: "Sea view", vi: "View biển" },
  { key: "balcony", label: "Balcony", en: "Balcony", vi: "Ban công" },
  { key: "washer", label: "Washing machine", en: "Washing machine", vi: "Máy giặt" },
  { key: "desk", label: "Workspace / desk", en: "Desk", vi: "Bàn làm việc" },
] as const;
export type AmenityKey = (typeof AMENITIES)[number]["key"];

function parseAmenities(value: string | null): AmenityKey[] {
  const wanted = (value ?? "").toLowerCase().split(",");
  return AMENITIES.map((a) => a.key).filter((k) => wanted.includes(k));
}

/** Only non-default filters go in the URL, so the common case is a short, cacheable query string. */
export function browseQueryToParams(q: BrowseQuery): URLSearchParams {
  const p = new URLSearchParams();
  for (const k of TEXT_KEYS) if (q[k] && q[k] !== "all") p.set(k, String(q[k]));
  for (const k of NUM_KEYS) if (q[k] != null) p.set(k, String(q[k]));
  if (q.q) p.set("q", q.q);
  if (q.furnishedOnly) p.set("furnishedOnly", "1");
  if (q.features?.length) p.set("has", q.features.join(","));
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
  const words = cleanKeyword(p.get("q"));
  if (words) q.q = words;
  if (p.get("furnishedOnly") === "1") q.furnishedOnly = true;
  const features = parseAmenities(p.get("has"));
  if (features.length) q.features = features;
  const sort = p.get("sort") as ApartmentSearchSort | null;
  if (sort && SORTS.includes(sort)) q.sort = sort;
  return q;
}

/* ---------- Public links: /apartments?area=an-thuong-my-an&bedrooms=1&max_price=400 ---------- */

const TYPES = ["apartment", "house", "villa", "serviced"];
const UTILITIES = ["included", "partial", "not_included", "included_or_partial"];
const UNIT_TO_BEDROOMS: Record<string, string> = { studio: "studio", "1br": "1", "2br": "2", "3br": "3" };

/** Names people use that are not in an area's address. Ngu Hanh Son also covers Hoa Hai (DN-E), but most of its homes are here. */
const AREA_NICKNAMES: Record<string, string> = { "ngu-hanh-son": "DN-A", "my-khe": "DN-B" };

function findArea(value: string, areas: AreaRef[]): AreaRef | undefined {
  const v = value.trim().toLowerCase().replace(/[\s_]+/g, "-");
  if (v.length < 3) return undefined;
  return (
    areas.find((a) => a.id === AREA_NICKNAMES[v]) ??
    areas.find((a) => areaSlugAliases(a).some((s) => s.toLowerCase() === v)) ??
    // People and AI assistants shorten names: "an-thuong", "son-tra", "hoi-an".
    areas.find((a) => areaPath(a).includes(v))
  );
}

function parseBedrooms(value: string): string | undefined {
  const v = value.toLowerCase();
  if (v === "studio") return "studio";
  const n = parseInt(v, 10);
  if (!Number.isFinite(n) || n < 0) return undefined;
  return n === 0 ? "studio" : n >= 3 ? "3br" : `${n}br`;
}

/** Read a public link. Forgiving about names, strict about values. */
export function linkToBrowseQuery(p: URLSearchParams, areas: AreaRef[]): { query: BrowseQuery; page: number } {
  const get = (...names: string[]) => names.map((n) => p.get(n)?.trim()).find(Boolean) ?? null;
  const num = (...names: string[]) => {
    const n = Number((get(...names) ?? "").replace(/[$,]/g, "") || NaN);
    return Number.isFinite(n) && n > 0 && n < 1e6 ? n : undefined;
  };
  // Free text first ("2 bedrooms with a pool under $600"); a filter given by name wins over it.
  const q: BrowseQuery = { ...parseSearchText(get("q") ?? "", areas), sort: "recommended" };

  const area = get("area", "areaId");
  if (area && area !== "all") q.areaId = findArea(area, areas)?.id;
  const bedrooms = get("bedrooms", "unitType");
  if (bedrooms) q.unitType = parseBedrooms(bedrooms) ?? q.unitType;
  const type = get("type", "property_type", "propertyType")?.toLowerCase().replace(/s$/, "");
  if (type && TYPES.includes(type)) q.propertyType = type;
  const utilities = get("utilities");
  if (utilities && UTILITIES.includes(utilities)) q.utilities = utilities;
  q.minPrice = num("min_price", "min_price_usd", "minPrice") ?? q.minPrice;
  q.maxPrice = num("max_price", "max_price_usd", "maxPrice") ?? q.maxPrice;
  q.maxLeaseMonths = num("max_lease_months", "maxLeaseMonths") ?? q.maxLeaseMonths;
  q.maxDepositMonths = num("max_deposit_months", "maxDepositMonths");
  if (get("furnished", "furnishedOnly") === "1") q.furnishedOnly = true;
  const flags = AMENITIES.map((a) => a.key).filter((k) => ["1", "true"].includes(p.get(k) ?? ""));
  const features = parseAmenities([get("has") ?? "", ...flags, ...(q.features ?? [])].join(","));
  if (features.length) q.features = features;
  const sort = get("sort") as ApartmentSearchSort | null;
  if (sort && SORTS.includes(sort)) q.sort = sort;

  for (const k of Object.keys(q) as (keyof BrowseQuery)[]) if (q[k] === undefined) delete q[k];
  const page = Math.min(500, Math.max(1, Math.floor(Number(p.get("page")) || 1)));
  return { query: q, page };
}

/** The public link for a set of filters. Always the same parameter order, so one search has one URL. */
export function browseLink(q: Partial<BrowseQuery>, areas: AreaRef[], page = 1): string {
  const p: [string, string][] = [];
  const area = q.areaId && q.areaId !== "all" ? areas.find((a) => a.id === q.areaId) : undefined;
  if (area) p.push(["area", areaPath(area).replace("/areas/", "")]);
  if (q.unitType && UNIT_TO_BEDROOMS[q.unitType]) p.push(["bedrooms", UNIT_TO_BEDROOMS[q.unitType]]);
  if (q.propertyType && q.propertyType !== "all") p.push(["type", q.propertyType]);
  if (q.q) p.push(["q", encodeURIComponent(q.q)]);
  if (q.minPrice != null) p.push(["min_price", String(q.minPrice)]);
  if (q.maxPrice != null) p.push(["max_price", String(q.maxPrice)]);
  if (q.furnishedOnly) p.push(["furnished", "1"]);
  if (q.features?.length) p.push(["has", parseAmenities(q.features.join(",")).join(",")]);
  if (q.maxLeaseMonths != null) p.push(["max_lease_months", String(q.maxLeaseMonths)]);
  if (q.maxDepositMonths != null) p.push(["max_deposit_months", String(q.maxDepositMonths)]);
  if (q.utilities && q.utilities !== "all") p.push(["utilities", q.utilities]);
  if (q.sort && q.sort !== "recommended") p.push(["sort", q.sort]);
  if (page > 1) p.push(["page", String(page)]);
  return `/apartments${p.length ? `?${p.map(([k, v]) => `${k}=${v}`).join("&")}` : ""}`;
}

/**
 * Buildings with enough homes for a page of their own. People search for them by name, and few sites answer.
 * `q` is the word the posts use. Check the count before adding one: "Peninsula" also finds "Son Tra Peninsula views".
 */
export const BUILDINGS: { name: string; q: string }[] = [
  { name: "Masteri Rivera", q: "Masteri" },
  { name: "Panoma", q: "Panoma" },
  { name: "Sun Cosmo Residence", q: "Sun Cosmo" },
  { name: "Sun Ponte Residence", q: "Sun Ponte" },
  { name: "The Filmore", q: "Filmore" },
  { name: "Sam Towers", q: "Sam Tower" },
];

/** Searches people make often, also of AI assistants. Each is its own page for search engines and is in the sitemap. */
export const LANDING_QUERIES: Partial<BrowseQuery>[] = [
  { unitType: "studio" },
  { unitType: "1br" },
  { unitType: "2br" },
  { unitType: "3br" },
  { propertyType: "house" },
  { propertyType: "villa" },
  { maxLeaseMonths: 1 },
  { maxLeaseMonths: 3 },
  { maxLeaseMonths: 6 },
  { maxPrice: 300 },
  { maxPrice: 400 },
  { maxPrice: 500 },
  { features: ["pets"] },
  { features: ["pool"] },
  { features: ["beach"] },
  { furnishedOnly: true },
  { unitType: "studio", features: ["beach"] },
  { unitType: "1br", features: ["beach"] },
  { propertyType: "villa", features: ["pool"] },
  { furnishedOnly: true, maxLeaseMonths: 3 },
  { maxPrice: 600, maxLeaseMonths: 3 },
  ...BUILDINGS.map(({ q }) => ({ q })),
];

/** A minimum lease of this many months or less is what we call short-term. */
export const SHORT_TERM_MONTHS = 3;

/** "Houses for rent in Hai Chau", "short-term apartments for rent in Son Tra": pages per area, where there are enough homes. */
export const AREA_TYPE_QUERIES: Pick<BrowseQuery, "propertyType" | "maxLeaseMonths" | "features">[] = [
  { propertyType: "house" },
  { propertyType: "villa" },
  { maxLeaseMonths: SHORT_TERM_MONTHS },
  { features: ["beach"] },
];

/** With fewer homes than this, an area + one filter search points search engines to the area page instead. */
export const MIN_LANDING_HOMES = 5;

/** Two- and three-filter examples, linked for visitors. */
export const EXAMPLE_QUERIES: Partial<BrowseQuery>[] = [
  { areaId: "DN-A", unitType: "1br", maxPrice: 400 },
  { areaId: "DN-B", unitType: "1br", maxPrice: 400 },
  { areaId: "DN-C", unitType: "2br" },
  { areaId: "HA-A", propertyType: "house" },
];

/** URL search engines should index for this search: its own for common searches, otherwise the closest main page. */
export function browseCanonical(q: BrowseQuery, page: number, areas: AreaRef[], total: number): string {
  const url = browseLink(q, areas);
  if (url === "/apartments" || LANDING_QUERIES.some((l) => browseLink(l, areas) === url)) return browseLink(q, areas, page);
  const area = areas.find((a) => a.id === q.areaId);
  if (!area) return "/apartments";
  if (browseLink({ areaId: area.id }, areas) === url) return areaPath(area);
  const own = [...(q.unitType ? [{ unitType: q.unitType }] : []), ...AREA_TYPE_QUERIES];
  if (own.some((l) => browseLink({ areaId: area.id, ...l }, areas) === url)) {
    return total >= MIN_LANDING_HOMES ? browseLink(q, areas, page) : areaPath(area);
  }
  return "/apartments";
}

/* ---------- Words for a search: "1-bedroom apartments for rent in Son Tra, Da Nang under $400 a month" ---------- */

const PLACES: Record<string, { en: string; vi: string }> = {
  "DN-A": { en: "An Thuong & My An, Da Nang", vi: "An Thượng & Mỹ An, Đà Nẵng" },
  "DN-B": { en: "Son Tra, Da Nang", vi: "Sơn Trà, Đà Nẵng" },
  "DN-C": { en: "Hai Chau, Da Nang", vi: "Hải Châu, Đà Nẵng" },
  "DN-D": { en: "Thanh Khe, Da Nang", vi: "Thanh Khê, Đà Nẵng" },
  "DN-E": { en: "FPT City & Hoa Hai, Da Nang", vi: "FPT City & Hòa Hải, Đà Nẵng" },
  "DN-F": { en: "Lien Chieu, Da Nang", vi: "Liên Chiểu, Đà Nẵng" },
  "DN-G": { en: "Hoa Xuan & Cam Le, Da Nang", vi: "Hòa Xuân & Cẩm Lệ, Đà Nẵng" },
  "DN-H": { en: "Hoa Vang, Da Nang", vi: "Hòa Vang, Đà Nẵng" },
  "HA-A": { en: "Hoi An", vi: "Hội An" },
  "HA-B": { en: "Hoi An (An Bang & Cam An)", vi: "Hội An (An Bàng & Cẩm An)" },
};
const DA_NANG = { en: "Da Nang", vi: "Đà Nẵng" };

/** Area name the way people search for it, with the city. */
export function searchPlace(areaId: string | undefined | null): { en: string; vi: string } {
  return (areaId && PLACES[areaId]) || DA_NANG;
}

/** With the old district name where people still search for it. Only for titles: links and headings stay short. */
export function titlePlace(areaId: string): { en: string; vi: string } {
  if (areaId !== "DN-A") return searchPlace(areaId);
  return { en: "An Thuong & My An (Ngu Hanh Son), Da Nang", vi: "An Thượng & Mỹ An (Ngũ Hành Sơn), Đà Nẵng" };
}

const NOUN: Record<string, { en: string; vi: string }> = {
  all: { en: "apartments", vi: "căn hộ" },
  apartment: { en: "apartments", vi: "căn hộ" },
  house: { en: "houses", vi: "nhà nguyên căn" },
  villa: { en: "villas", vi: "biệt thự" },
  serviced: { en: "serviced apartments", vi: "căn hộ dịch vụ" },
};

/** One month has its own word: "monthly apartments". */
const isMonthly = (q: Partial<BrowseQuery>) => q.maxLeaseMonths === 1;
/** A longer stay is said as it is: "for 6 months". */
const longStay = (q: Partial<BrowseQuery>) => (q.maxLeaseMonths != null && q.maxLeaseMonths > SHORT_TERM_MONTHS ? q.maxLeaseMonths : undefined);
const isShortTerm = (q: Partial<BrowseQuery>) => q.maxLeaseMonths != null && q.maxLeaseMonths <= SHORT_TERM_MONTHS;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const listOf = (parts: string[], and: string) =>
  parts.length > 1 ? `${parts.slice(0, -1).join(", ")} ${and} ${parts[parts.length - 1]}` : parts[0];

/** The building, when its name is the only filter. */
const buildingOf = (q: Partial<BrowseQuery>) => {
  const word = q.q?.toLowerCase();
  const building = word && BUILDINGS.find((b) => b.q.toLowerCase() === word || b.name.toLowerCase() === word);
  return building && browseLink({ ...q, sort: undefined }, []) === browseLink({ q: q.q }, []) && !q.areaId ? building.name : undefined;
};

/** `short` leaves out "for rent in Da Nang", for link labels. */
export function describeBrowse(q: Partial<BrowseQuery>, opts?: { short?: boolean }): { en: string; vi: string } {
  const building = buildingOf(q);
  if (building) {
    return opts?.short
      ? { en: building, vi: building }
      : { en: `Apartments for rent at ${building}, Da Nang`, vi: `Căn hộ cho thuê tại ${building}, Đà Nẵng` };
  }
  const has = new Set(q.features ?? []);
  const noun = NOUN[q.propertyType ?? "all"] ?? NOUN.all;
  const place = searchPlace(q.areaId);
  const inPlace = !opts?.short || place !== DA_NANG;
  const money = (n: number) => `$${n.toLocaleString("en-US")}`;
  const beds = q.unitType && UNIT_TO_BEDROOMS[q.unitType];

  const withEn = [has.has("pool") && "a pool", has.has("gym") && "a gym", has.has("sea_view") && "a sea view", has.has("balcony") && "a balcony", has.has("washer") && "a washing machine", has.has("desk") && "a desk"].filter(Boolean);
  const en = [
    isShortTerm(q) && (isMonthly(q) ? "monthly" : "short-term"),
    has.has("pets") && "pet-friendly",
    q.furnishedOnly && "furnished",
    beds && (beds === "studio" ? "studio" : beds === "3" ? "3+ bedroom" : `${beds}-bedroom`),
    noun.en,
    withEn.length && `with ${listOf(withEn as string[], "and")}`,
    has.has("beach") && "near the beach",
    !opts?.short && "for rent",
    inPlace && `in ${place.en}`,
    longStay(q) && `for ${longStay(q)} months`,
    q.minPrice != null && q.maxPrice != null
      ? `from ${money(q.minPrice)} to ${money(q.maxPrice)} a month`
      : q.maxPrice != null
        ? `under ${money(q.maxPrice)} a month`
        : q.minPrice != null && `from ${money(q.minPrice)} a month`,
    q.q && `matching “${q.q}”`,
  ];
  const withVi = [has.has("pool") && "hồ bơi", has.has("gym") && "phòng gym", has.has("sea_view") && "view biển", has.has("balcony") && "ban công", has.has("washer") && "máy giặt", has.has("desk") && "bàn làm việc"].filter(Boolean);
  const vi = [
    beds === "studio" ? "căn hộ studio" : noun.vi,
    beds && beds !== "studio" && (beds === "3" ? "từ 3 phòng ngủ" : `${beds} phòng ngủ`),
    q.furnishedOnly && "có nội thất",
    withVi.length && `có ${listOf(withVi as string[], "và")}`,
    has.has("beach") && "gần biển",
    has.has("pets") && "cho nuôi thú cưng",
    (!opts?.short || q.maxLeaseMonths != null) && "cho thuê",
    isShortTerm(q) && (isMonthly(q) ? "theo tháng" : "ngắn hạn"),
    longStay(q) && `${longStay(q)} tháng`,
    inPlace && `tại ${place.vi}`,
    q.minPrice != null && q.maxPrice != null
      ? `từ ${money(q.minPrice)} đến ${money(q.maxPrice)}/tháng`
      : q.maxPrice != null
        ? `dưới ${money(q.maxPrice)}/tháng`
        : q.minPrice != null && `từ ${money(q.minPrice)}/tháng`,
    q.q && `khớp với “${q.q}”`,
  ];
  return { en: cap(en.filter(Boolean).join(" ")), vi: cap(vi.filter(Boolean).join(" ")) };
}

/** Common searches, in any area: their English titles are in all six dictionaries. */
const hasFullTitle = (q: Partial<BrowseQuery>) => {
  const link = browseLink({ ...q, areaId: undefined, sort: undefined }, []);
  return LANDING_QUERIES.some((l) => browseLink(l, []) === link);
};

/**
 * The same heading for languages without their own sentence above: "Apartments for rent in Da Nang: 2 bedrooms, pool".
 * A plain list of filters reads right in every language. `tr` translates each piece.
 */
export function browseTitle(q: Partial<BrowseQuery>, tr: (en: string) => string, opts?: { short?: boolean }): string {
  const building = buildingOf(q);
  if (building) return opts?.short ? building : tr(describeBrowse(q).en);
  const money = (n: number) => `$${n.toLocaleString("en-US")}`;
  const noun = NOUN[q.propertyType ?? "all"] ?? NOUN.all;
  const place = searchPlace(q.areaId);
  const beds = q.unitType && UNIT_TO_BEDROOMS[q.unitType];
  // "Short-term apartments for rent in …" is a heading of its own; with a house or villa it is one more detail.
  const shortHead = isShortTerm(q) && !opts?.short && noun === NOUN.all;
  // The searches people make often have a sentence of their own in every language.
  if (!opts?.short && hasFullTitle(q)) return tr(describeBrowse(q).en);
  const details = [
    isShortTerm(q) && !shortHead && !isMonthly(q) && "Short-term",
    isMonthly(q) && "1 month",
    longStay(q) && `${longStay(q)} months`,
    opts?.short && q.propertyType && q.propertyType !== "all" && cap(noun.en),
    beds && (beds === "studio" ? "Studio" : beds === "3" ? "3+ bedrooms" : beds === "1" ? "1 bedroom" : `${beds} bedrooms`),
    q.furnishedOnly && "Furnished",
    ...AMENITIES.filter((a) => q.features?.includes(a.key)).map((a) => a.en),
    q.minPrice != null && `From ${money(q.minPrice)}`,
    q.maxPrice != null && `Up to ${money(q.maxPrice)}`,
  ]
    .filter((d): d is string => Boolean(d))
    .map(tr);
  if (q.q) details.push(`“${q.q}”`);
  if (opts?.short && details.length) return place === DA_NANG ? details.join(", ") : `${tr(place.en)}: ${details.join(", ")}`;
  const head = tr(`${shortHead ? `Short-term ${noun.en}` : cap(noun.en)} for rent in ${place.en}`);
  return details.length ? `${head}: ${details.join(", ")}` : head;
}

/**
 * Search-result title for one listing: its own name, with the city and rent when the name leaves them out. Names carry
 * the street or building, so titles differ. A name that doesn't say what the home is gets "2BR house for rent in Hoi An".
 */
export function listingSeoTitle(a: {
  title: string;
  area_id: string;
  bedrooms: number;
  property_type?: string | null;
  price_usd?: number | null;
}): string {
  const type = a.property_type === "house" || a.property_type === "villa" ? a.property_type : "apartment";
  const home = a.bedrooms > 0 ? `${a.bedrooms}BR ${type}` : type === "apartment" ? "Studio apartment" : cap(type);
  const name = a.title.trim();
  const city = a.area_id.startsWith("HA") ? "Hoi An" : "Da Nang";
  const namesPrice = /\$|\bvnd\b|\busd\b|million|triệu/i.test(name);
  const price = a.price_usd && !namesPrice ? ` – $${Math.round(a.price_usd).toLocaleString("en-US")}/month` : "";
  if (name.length >= 20 && /studio|bed|\dbr|house|villa|penthouse|apartment/i.test(name)) {
    return `${name}${/da ?nang|hoi an|đà nẵng|hội an/i.test(name) ? "" : `, ${city}`}${price}`;
  }
  return `${home} for rent in ${searchPlace(a.area_id).en}${price}`;
}
