import type { Apartment } from "types";

/**
 * "Best value" relevance score: space and amenities you get per dollar.
 * Higher = better. Used for the default sort on the home page and the listings pages.
 */

/** Typical floor area when a listing does not state its size (sqm), by bedrooms. */
const SPACE_BY_BEDROOMS: Record<number, number> = { 0: 28, 1: 45, 2: 70, 3: 100, 4: 130 };

/** Amenity weights (a point is worth about 5% more space). */
const AMENITY_POINTS: Record<string, number> = {
  pool: 3,
  "sea view": 3,
  "near beach": 2,
  gym: 2,
  furnished: 2,
  "semi-furnished": 1,
  balcony: 1,
  elevator: 1,
  parking: 1,
  "washing machine": 1,
  "air conditioning": 1,
  "workspace / desk": 0.5,
  "pet friendly": 0.5,
};

/** Prices below this are almost always a wrong currency or typo: do not let them win. */
const MIN_PLAUSIBLE_PRICE = 150;
/** Cap on space counted: stated sizes of houses are often land area, and more than this stops adding value. */
const MAX_COUNTED_SPACE = 200;
/** Houses and villas: stated sizes are very often plot size, so count less of it. */
const MAX_COUNTED_SPACE_HOUSE = 150;
/** Listings flagged for review (unknown bedrooms, price outliers) are shown after clean ones. */
const FLAGGED_FACTOR = 0.4;
/** A price below the plausible minimum is probably a typo or wrong currency. */
const IMPLAUSIBLE_PRICE_FACTOR = 0.3;

function estimatedSpace(apt: Apartment): number {
  const isHouse = apt.property_type === "house" || apt.property_type === "villa";
  const cap = isHouse ? MAX_COUNTED_SPACE_HOUSE : MAX_COUNTED_SPACE;
  if (apt.size_sqm && apt.size_sqm > 0) return Math.min(apt.size_sqm, cap);
  const beds = Math.min(5, Math.max(0, Math.round(apt.bedrooms ?? 1)));
  const base = SPACE_BY_BEDROOMS[beds] ?? 160;
  return Math.min(isHouse ? base * 1.25 : base, cap);
}

function amenityPoints(apt: Apartment): number {
  let pts = 0;
  for (const f of apt.features ?? []) pts += AMENITY_POINTS[String(f).toLowerCase()] ?? 0;
  if (apt.utilities_included === "included") pts += 1.5;
  else if (apt.utilities_included === "partial") pts += 0.75;
  return pts;
}

export function listingValueScore(apt: Apartment): number {
  const price = apt.price_usd ?? apt.price;
  if (!price || price <= 0) return 0; // no price: always last
  const comfort = 1 + 0.05 * amenityPoints(apt);
  let score = (estimatedSpace(apt) * comfort) / Math.max(price, MIN_PLAUSIBLE_PRICE);
  if (price < MIN_PLAUSIBLE_PRICE) score *= IMPLAUSIBLE_PRICE_FACTOR;
  if (apt.review_flagged) score *= FLAGGED_FACTOR;
  return score;
}

/** Which of every three places goes to a listing without a partner. Varies, so they do not line up in one column. */
const OTHER_SLOTS = [2, 3, 2, 1, 3, 2, 1];

/** Partners take turns, each with their next best listing. */
function takeTurns<T extends Apartment>(list: T[]): T[] {
  const byCompany = new Map<string | null | undefined, T[]>();
  for (const a of list) byCompany.set(a.estate_company_id, [...(byCompany.get(a.estate_company_id) ?? []), a]);
  const queues = [...byCompany.values()];
  return Array.from({ length: Math.max(0, ...queues.map((q) => q.length)) }, (_, i) => queues.flatMap((q) => q.slice(i, i + 1))).flat();
}

/**
 * Two listings of verified partners to every other one, otherwise in the order given.
 * `rotate` for best value only: prices and dates keep their order. Mirrors search_public_listings.
 */
export function mixPartners<T extends Apartment>(list: T[], rotate: boolean): T[] {
  const verified = list.filter((a) => a.from_partner);
  const partners = rotate ? takeTurns(verified) : verified;
  const others = list.filter((a) => !a.from_partner);
  const mixed: T[] = [];
  for (let g = 0; partners.length || others.length; g++) {
    const three = partners.splice(0, 2);
    three.splice(OTHER_SLOTS[g % OTHER_SLOTS.length] - 1, 0, ...others.splice(0, 1));
    mixed.push(...three);
  }
  return mixed;
}

/** This many of the best value listings without a partner go last: the cheapest for their size are usually poor listings. */
const SKIPPED_OTHERS = 30;

/**
 * Best value first, ties to the newest listing. The first 30 without a partner (at most a third of them) go last.
 * Mirrors search_public_listings.
 */
export function sortByRelevance<T extends Apartment>(list: T[]): T[] {
  const sorted = [...list].sort((a, b) => {
    const d = listingValueScore(b) - listingValueScore(a);
    if (d !== 0) return d;
    return (b.created_at ?? "").localeCompare(a.created_at ?? "");
  });
  const others = sorted.filter((a) => !a.from_partner);
  const skipped = new Set(others.slice(0, Math.min(SKIPPED_OTHERS, Math.floor(others.length / 3))));
  return [...sorted.filter((a) => !skipped.has(a)), ...skipped];
}
