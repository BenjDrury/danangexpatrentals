import { getServiceRoleClient } from "@/lib/supabase/server";

/** Totals of the public website for one day. See supabase/92-platform-days.sql. */
export type PlatformDay = { day: string; visits: number; views: number; partnerViews: number };

export const PLATFORM_DAYS = 30;

/** The last 30 days that are over, oldest first, with zeros for days without visits. Null: could not load. */
export async function getPlatformDays(): Promise<PlatformDay[] | null> {
  const service = getServiceRoleClient();
  if (!service) return null;
  const { data, error } = await service
    .from("platform_days")
    .select("day, visits, listing_views, partner_listing_views")
    .order("day", { ascending: false })
    .limit(PLATFORM_DAYS);
  if (error || !data?.length) return null;
  const known = new Map(data.map((d) => [d.day as string, d]));
  const last = Date.parse(data[0].day as string);
  const first = Date.parse(data[data.length - 1].day as string);
  const out: PlatformDay[] = [];
  for (let at = Math.max(first, last - (PLATFORM_DAYS - 1) * 86_400_000); at <= last; at += 86_400_000) {
    const day = new Date(at).toISOString().slice(0, 10);
    const d = known.get(day);
    out.push({ day, visits: d?.visits ?? 0, views: d?.listing_views ?? 0, partnerViews: d?.partner_listing_views ?? 0 });
  }
  return out;
}
