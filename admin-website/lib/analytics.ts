import { hogql, posthogConfigured } from "@/lib/posthog";
import { getLeads } from "@/lib/data/leads";
import { getPartnerApplications } from "@/lib/data/partner-applications";
import { getRealtorLogins, type RealtorLogins } from "@/lib/data/realtor-logins";

export type Range = 7 | 30 | 90;

export type Kpi = { value: number; previous: number };

export type Analytics = {
  range: Range;
  configured: boolean;
  error: string | null;
  visitors: Kpi;
  views: Kpi;
  leads: Kpi;
  partnerApplications: Kpi;
  whatsappClicks: Kpi;
  /** Null when the service role key is missing or the lookup failed. */
  realtorLogins: RealtorLogins | null;
  daily: { day: string; visitors: number; leads: number }[];
  topPages: { path: string; views: number; visitors: number }[];
  sources: { source: string; visitors: number }[];
  funnel: { visitors: number; engaged: number; leads: number };
};

const ZERO: Kpi = { value: 0, previous: 0 };
const EMPTY = (range: Range): Analytics => ({
  range,
  configured: false,
  error: null,
  visitors: ZERO,
  views: ZERO,
  leads: ZERO,
  partnerApplications: ZERO,
  whatsappClicks: ZERO,
  realtorLogins: null,
  daily: [],
  topPages: [],
  sources: [],
  funnel: { visitors: 0, engaged: 0, leads: 0 },
});

function inWindow(iso: string, days: number, offsetDays: number): boolean {
  const t = new Date(iso).getTime();
  const end = Date.now() - offsetDays * 86_400_000;
  return t >= end - days * 86_400_000 && t < end;
}

function split(items: { created_at: string }[], days: number): Kpi {
  return {
    value: items.filter((i) => inWindow(i.created_at, days, 0)).length,
    previous: items.filter((i) => inWindow(i.created_at, days, days)).length,
  };
}

export async function getAnalytics(range: Range): Promise<Analytics> {
  const out = EMPTY(range);

  // Leads and partner applications come from our own database — the source of truth,
  // unaffected by ad-blockers.
  const [leads, partners, realtorLogins] = await Promise.all([
    getLeads(),
    getPartnerApplications(),
    getRealtorLogins(),
  ]);
  out.realtorLogins = realtorLogins;
  out.leads = split(leads, range);
  out.partnerApplications = split(partners, range);

  if (!posthogConfigured()) return out;
  out.configured = true;

  const cur = `timestamp >= now() - INTERVAL ${range} DAY`;
  const prev = `timestamp < now() - INTERVAL ${range} DAY`;
  // Real people only: drop local development traffic and browserless crawlers.
  const real = `properties.$host NOT LIKE 'localhost%' AND properties.$browser IS NOT NULL`;

  try {
    const [kpi, daily, pages, sources, funnel] = await Promise.all([
      hogql<[number, number, number, number, number, number]>(`
        SELECT
          uniqIf(person_id, event = '$pageview' AND ${cur}),
          uniqIf(person_id, event = '$pageview' AND ${prev}),
          countIf(event = '$pageview' AND ${cur}),
          countIf(event = '$pageview' AND ${prev}),
          countIf(event = 'whatsapp_cta_clicked' AND ${cur}),
          countIf(event = 'whatsapp_cta_clicked' AND ${prev})
        FROM events
        WHERE timestamp >= now() - INTERVAL ${range * 2} DAY AND ${real}`),
      hogql<[string, number]>(`
        SELECT toString(toDate(timestamp)) AS day, uniqIf(person_id, event = '$pageview')
        FROM events
        WHERE ${cur} AND ${real}
        GROUP BY day ORDER BY day`),
      hogql<[string, number, number]>(`
        SELECT properties.$pathname AS path, count(), uniq(person_id)
        FROM events
        WHERE event = '$pageview' AND ${cur} AND ${real}
        GROUP BY path ORDER BY 2 DESC LIMIT 8`),
      hogql<[string, number]>(`
        SELECT properties.$referring_domain AS source, uniq(person_id)
        FROM events
        WHERE event = '$pageview' AND ${cur} AND ${real}
        GROUP BY source ORDER BY 2 DESC LIMIT 6`),
      hogql<[number, number]>(`
        SELECT
          uniqIf(person_id, event = '$pageview'),
          uniqIf(person_id, event IN ('contact_cta_clicked', 'whatsapp_cta_clicked',
            'apartment_inquiry_clicked', 'area_cta_clicked', 'explore_apartments_clicked'))
        FROM events
        WHERE ${cur} AND ${real}`),
    ]);

    const k = kpi[0] ?? [0, 0, 0, 0, 0, 0];
    out.visitors = { value: k[0], previous: k[1] };
    out.views = { value: k[2], previous: k[3] };
    out.whatsappClicks = { value: k[4], previous: k[5] };

    // Zero-fill days with no traffic so the chart has a continuous axis.
    const byDay = new Map(daily.map(([d, v]) => [d, v]));
    const leadsByDay = new Map<string, number>();
    for (const l of leads) {
      const d = l.created_at.slice(0, 10);
      leadsByDay.set(d, (leadsByDay.get(d) ?? 0) + 1);
    }
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86_400_000).toISOString().slice(0, 10);
      out.daily.push({ day: d, visitors: byDay.get(d) ?? 0, leads: leadsByDay.get(d) ?? 0 });
    }

    out.topPages = pages.map(([path, views, visitors]) => ({ path: path || "/", views, visitors }));
    out.sources = sources.map(([s, v]) => ({
      source: !s || s === "$direct" ? "Direct" : s.replace(/^www\./, ""),
      visitors: v,
    }));
    const f = funnel[0] ?? [0, 0];
    out.funnel = { visitors: f[0], engaged: f[1], leads: out.leads.value };
  } catch (e) {
    out.error = e instanceof Error ? e.message : "PostHog query failed";
  }
  return out;
}
