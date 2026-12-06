/** Days since last partner validity check before a listing is hidden publicly. */
export const VALIDITY_STALE_DAYS = 14;

/**
 * Master switch for hiding stale listings on the public site.
 * Off for now: listings stay public until their status changes. Set to true to bring the
 * VALIDITY_STALE_DAYS rule back.
 */
export const HIDE_STALE_LISTINGS = false;

/**
 * ISO cutoff for public apartment queries.
 * Buckets to UTC midnight so ISR / shared caches aren't busted every request.
 */
export function validityPublicCutoffIso(now = new Date()): string {
  if (!HIDE_STALE_LISTINGS) return new Date(0).toISOString();
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - VALIDITY_STALE_DAYS);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}
