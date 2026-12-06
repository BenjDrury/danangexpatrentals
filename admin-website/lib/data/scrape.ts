import { createClient } from "@/lib/supabase/server";

export type ScrapeActor = "nice_dev" | "thedoor" | "memo23";

export type ScrapeSettings = {
  enabled: boolean;
  actor: ScrapeActor;
  interval_days: number;
  posted_after_days: number;
  only_new: boolean;
  expand_albums: boolean;
  max_posts_per_run: number;
  max_posts_read_per_group: number;
  max_cost_per_run_usd: number;
  monthly_budget_usd: number;
  target_listings_per_company: number;
  openai_model: "gpt-4o-mini" | "gpt-4.1-mini" | "gpt-5-mini" | "gpt-4o";
  max_structure_per_run: number;
  openai_monthly_budget_usd: number;
  auto_structure: boolean;
};

export type ScrapeSource = {
  id: string;
  group_url: string;
  author_facebook_id: string | null;
  label: string | null;
  enabled: boolean;
  last_run_at: string | null;
};

export type ScrapeRun = {
  id: string;
  started_at: string;
  finished_at: string | null;
  actor: string;
  status: "running" | "succeeded" | "failed" | "skipped";
  posts_fetched: number;
  posts_new: number;
  cost_usd: number;
  openai_cost_usd: number;
  structured_count: number;
  duplicates_count: number;
  note: string | null;
  error: string | null;
};

export const DEFAULT_SETTINGS: ScrapeSettings = {
  enabled: false,
  actor: "nice_dev",
  interval_days: 2,
  posted_after_days: 14,
  only_new: true,
  expand_albums: true,
  max_posts_per_run: 100,
  max_posts_read_per_group: 300,
  max_cost_per_run_usd: 0.5,
  monthly_budget_usd: 5,
  target_listings_per_company: 10,
  openai_model: "gpt-4.1-mini",
  max_structure_per_run: 40,
  openai_monthly_budget_usd: 2,
  auto_structure: true,
};

export async function getScrapeOverview() {
  const supabase = await createClient();
  const monthStart = new Date();
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);

  const [settings, sources, runs, month, rawCount] = await Promise.all([
    supabase.from("scrape_settings").select("*").eq("id", 1).maybeSingle(),
    supabase.from("scrape_sources").select("*").order("created_at", { ascending: false }),
    supabase.from("scrape_runs").select("*").order("started_at", { ascending: false }).limit(15),
    supabase
      .from("scrape_runs")
      .select("cost_usd, openai_cost_usd")
      .gte("started_at", monthStart.toISOString())
      .neq("status", "skipped"),
    supabase.from("scrape_raw_posts").select("id", { count: "exact", head: true }),
  ]);

  const missingTables = Boolean(settings.error && /relation|does not exist|schema cache/i.test(settings.error.message));
  const spent = (month.data ?? []).reduce((s, r) => s + Number(r.cost_usd ?? 0), 0);
  const openaiSpent = (month.data ?? []).reduce((s, r) => s + Number(r.openai_cost_usd ?? 0), 0);

  return {
    missingTables,
    settings: { ...DEFAULT_SETTINGS, ...(settings.data ?? {}) } as ScrapeSettings,
    sources: (sources.data ?? []) as ScrapeSource[],
    runs: ((runs.data ?? []) as ScrapeRun[]).map((r) => ({ ...r, cost_usd: Number(r.cost_usd), openai_cost_usd: Number(r.openai_cost_usd ?? 0) })),
    spentThisMonth: spent,
    openaiSpentThisMonth: openaiSpent,
    rawPostCount: rawCount.count ?? 0,
  };
}

/* ---------------- cost reporting ---------------- */

export type CostRangeKey = "mtd" | "7" | "30" | "90" | "all" | "custom";

export type CostRange = {
  key: CostRangeKey;
  from: Date | null;
  to: Date;
  label: string;
  fromParam: string;
  toParam: string;
};

const DAY_MS = 86_400_000;

function startOfUtcDay(d: Date) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function parseDay(v: string | undefined): Date | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
  const d = new Date(`${v}T00:00:00.000Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function resolveCostRange(sp: { range?: string; from?: string; to?: string }): CostRange {
  const now = new Date();
  const today = startOfUtcDay(now);
  const iso = (d: Date | null) => (d ? d.toISOString().slice(0, 10) : "");

  const f = parseDay(sp.from);
  const t = parseDay(sp.to);
  if (sp.range === "custom" && (f || t)) {
    const to = t ? new Date(t.getTime() + DAY_MS - 1) : now;
    return { key: "custom", from: f, to, label: `${iso(f) || "start"} → ${iso(t) || "today"}`, fromParam: iso(f), toParam: iso(t) };
  }
  if (sp.range === "7" || sp.range === "30" || sp.range === "90") {
    const n = Number(sp.range);
    const from = new Date(today.getTime() - (n - 1) * DAY_MS);
    return { key: sp.range, from, to: now, label: `Last ${n} days`, fromParam: iso(from), toParam: iso(today) };
  }
  if (sp.range === "all") {
    return { key: "all", from: null, to: now, label: "All time", fromParam: "", toParam: "" };
  }
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  return { key: "mtd", from, to: now, label: "Month to date", fromParam: iso(from), toParam: iso(today) };
}

export type CostDay = { day: string; apify: number; openai: number };
export type CostActorRow = {
  actor: string;
  runs: number;
  apify: number;
  openai: number;
  posts: number;
  newPosts: number;
  listings: number;
  duplicates: number;
};

export type ScrapeCosts = {
  apify: number;
  openai: number;
  total: number;
  runs: number;
  failedRuns: number;
  posts: number;
  newPosts: number;
  listings: number;
  duplicates: number;
  days: CostDay[];
  byActor: CostActorRow[];
  truncated: boolean;
};

export async function getScrapeCosts(range: CostRange): Promise<ScrapeCosts> {
  const supabase = await createClient();
  let q = supabase
    .from("scrape_runs")
    .select("started_at, actor, status, cost_usd, openai_cost_usd, posts_fetched, posts_new, structured_count, duplicates_count")
    .neq("status", "skipped")
    .lte("started_at", range.to.toISOString())
    .order("started_at", { ascending: true })
    .limit(5000);
  if (range.from) q = q.gte("started_at", range.from.toISOString());
  const { data } = await q;
  const rows = data ?? [];

  const byDay = new Map<string, CostDay>();
  const byActor = new Map<string, CostActorRow>();
  const out: ScrapeCosts = {
    apify: 0, openai: 0, total: 0, runs: rows.length, failedRuns: 0,
    posts: 0, newPosts: 0, listings: 0, duplicates: 0, days: [], byActor: [], truncated: rows.length >= 5000,
  };

  for (const r of rows) {
    const apify = Number(r.cost_usd ?? 0);
    const openai = Number(r.openai_cost_usd ?? 0);
    out.apify += apify;
    out.openai += openai;
    out.posts += r.posts_fetched ?? 0;
    out.newPosts += r.posts_new ?? 0;
    out.listings += r.structured_count ?? 0;
    out.duplicates += r.duplicates_count ?? 0;
    if (r.status === "failed") out.failedRuns += 1;

    const day = String(r.started_at).slice(0, 10);
    const d = byDay.get(day) ?? { day, apify: 0, openai: 0 };
    d.apify += apify;
    d.openai += openai;
    byDay.set(day, d);

    const a = byActor.get(r.actor) ?? { actor: r.actor, runs: 0, apify: 0, openai: 0, posts: 0, newPosts: 0, listings: 0, duplicates: 0 };
    a.runs += 1;
    a.apify += apify;
    a.openai += openai;
    a.posts += r.posts_fetched ?? 0;
    a.newPosts += r.posts_new ?? 0;
    a.listings += r.structured_count ?? 0;
    a.duplicates += r.duplicates_count ?? 0;
    byActor.set(r.actor, a);
  }
  out.total = out.apify + out.openai;
  out.byActor = [...byActor.values()].sort((x, y) => y.apify + y.openai - (x.apify + x.openai));

  // Fill empty days for ranges up to ~4 months so the chart shows gaps honestly.
  const start = range.from ?? (rows[0] ? startOfUtcDay(new Date(rows[0].started_at)) : null);
  if (start && (range.to.getTime() - start.getTime()) / DAY_MS <= 120) {
    for (let t = startOfUtcDay(start).getTime(); t <= range.to.getTime(); t += DAY_MS) {
      const day = new Date(t).toISOString().slice(0, 10);
      out.days.push(byDay.get(day) ?? { day, apify: 0, openai: 0 });
    }
  } else {
    out.days = [...byDay.values()];
  }
  return out;
}
