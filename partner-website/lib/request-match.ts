/**
 * May a realtor write to this renter about this home? Only when it is close to what the renter asked for:
 *
 * - area: one the renter asked about
 * - price: up to 15% over the budget they gave. Without a budget, within 30% of the homes they asked about
 * - size: at most one bedroom more or less than the homes they asked about
 *
 * What we do not know is not counted against the home. Pure and dependency-free.
 */
export type HomeFacts = { areaId: string | null; priceUsd: number | null; bedrooms: number | null };
export type Wish = { areaIds: string[]; budgetMaxUsd: number | null; homes: HomeFacts[] };

export const MAX_FIRST_HOMES = 5;
const OVER_BUDGET = 0.15;
const PRICE_RANGE = 0.3;

export function isCloseToRequest(home: HomeFacts, wish: Wish): boolean {
  if (!home.areaId || !wish.areaIds.includes(home.areaId)) return false;
  if (home.priceUsd) {
    const asked = wish.homes.flatMap((h) => (h.priceUsd ? [h.priceUsd] : []));
    if (wish.budgetMaxUsd != null) {
      if (home.priceUsd > wish.budgetMaxUsd * (1 + OVER_BUDGET)) return false;
    } else if (asked.length) {
      if (home.priceUsd < Math.min(...asked) * (1 - PRICE_RANGE) || home.priceUsd > Math.max(...asked) * (1 + PRICE_RANGE)) return false;
    }
  }
  if (home.bedrooms != null) {
    const asked = wish.homes.flatMap((h) => (h.bedrooms == null ? [] : [h.bedrooms]));
    if (asked.length && (home.bedrooms < Math.min(...asked) - 1 || home.bedrooms > Math.max(...asked) + 1)) return false;
  }
  return true;
}

/** How far the price is from what they asked for. Closest first. */
export function priceDistance(home: HomeFacts, wish: Wish): number {
  const asked = wish.homes.flatMap((h) => (h.priceUsd ? [h.priceUsd] : []));
  const aim = wish.budgetMaxUsd ?? (asked.length ? asked.reduce((a, b) => a + b, 0) / asked.length : null);
  return home.priceUsd && aim ? Math.abs(home.priceUsd - aim) : Number.MAX_SAFE_INTEGER;
}
