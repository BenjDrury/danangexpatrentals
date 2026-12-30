import type { SupabaseClient } from "@supabase/supabase-js";
import { hogql } from "@/lib/posthog";

const DAYS = 90;
const ZONE = "Asia/Ho_Chi_Minh";

/**
 * Copies the daily totals of the public website from PostHog to platform_days (supabase/92-platform-days.sql), for the
 * page realtors see. Visits count every visit, also a second one by the same person. Known bots, crawlers without a
 * browser and other sites are left out. Recent days are written again each time, so late events and missed runs settle.
 */
export async function savePlatformDays(service: SupabaseClient): Promise<number> {
  const real = `properties.$host IN ('danangexpatrentals.com', 'www.danangexpatrentals.com')
    AND properties.$browser IS NOT NULL AND NOT coalesce(properties.$virt_is_bot, false)
    AND timestamp >= now() - INTERVAL ${DAYS} DAY`;
  const day = `toString(toDate(toTimeZone(timestamp, '${ZONE}')))`;
  const [visits, views, homes, companies] = await Promise.all([
    hogql<[string, number]>(`SELECT ${day} AS day, uniq(properties.$session_id) FROM events
      WHERE event = '$pageview' AND ${real} GROUP BY day ORDER BY day LIMIT 1000`),
    hogql<[string, string, number]>(`SELECT ${day} AS day, toString(properties.apartment_id) AS home, count() FROM events
      WHERE event = 'listing_viewed' AND ${real} GROUP BY day, home ORDER BY day LIMIT 50000`),
    companyOfHomes(service),
    service.from("estate_companies").select("id, claimed_at").not("claimed_at", "is", null).limit(1000),
  ]);
  if (companies.error) throw new Error(companies.error.message);

  const inDaNang = (at: string | number) => new Date(at).toLocaleDateString("en-CA", { timeZone: ZONE });
  const claimed = new Map((companies.data ?? []).map((c) => [c.id as string, inDaNang(c.claimed_at as string)]));
  const today = inDaNang(Date.now());
  // The oldest day is cut off by the time window.
  const oldest = inDaNang(Date.now() - DAYS * 86_400_000);
  const rows = new Map<string, { day: string; visits: number; listing_views: number; partner_listing_views: number }>();
  const row = (d: string) => {
    const known = rows.get(d) ?? { day: d, visits: 0, listing_views: 0, partner_listing_views: 0 };
    rows.set(d, known);
    return known;
  };
  for (const [d, n] of visits) row(d).visits = Number(n);
  for (const [d, home, n] of views) {
    const r = row(d);
    r.listing_views += Number(n);
    const since = claimed.get(homes.get(home) ?? "");
    if (since && since <= d) r.partner_listing_views += Number(n);
  }
  const done = [...rows.values()].filter((r) => r.day > oldest && r.day < today).map((r) => ({ ...r, updated_at: new Date().toISOString() }));
  if (!done.length) return 0;
  const { error } = await service.from("platform_days").upsert(done);
  if (error) throw new Error(error.message);
  return done.length;
}

/** The company of each home of a claimed account; those are the only ones that matter here. */
async function companyOfHomes(service: SupabaseClient): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await service
      .from("apartments")
      .select("id, estate_company_id, estate_companies!inner(claimed_at)")
      .not("estate_companies.claimed_at", "is", null)
      .order("id")
      .range(from, from + 999);
    if (error) throw new Error(error.message);
    for (const h of data ?? []) out.set(h.id as string, h.estate_company_id as string);
    if ((data ?? []).length < 1000) return out;
  }
}
