/**
 * Days since a listing was last confirmed before it is hidden publicly. Confirmed means: posted,
 * reposted on Facebook (the scraper refreshes the listing), or checked by the realtor in Partner Studio.
 */
export const VALIDITY_STALE_DAYS = 30;

/**
 * Master switch for hiding stale listings on the public site. Set to false to keep listings
 * public until their status changes.
 */
export const HIDE_STALE_LISTINGS = true;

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
