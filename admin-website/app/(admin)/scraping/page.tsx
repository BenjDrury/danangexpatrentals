import { getScrapeCosts, getScrapeOverview, resolveCostRange } from "@/lib/data/scrape";
import { CostsSection } from "./CostsSection";
import { ScrapeSettingsForm } from "./ScrapeSettingsForm";
import { addScrapeSource, removeScrapeSource, toggleScrapeSource } from "./actions";

export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  succeeded: "text-ocean",
  running: "text-muted",
  failed: "text-coral-deep",
  skipped: "text-muted",
};

export default async function ScrapingPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string; from?: string; to?: string }>;
}) {
  const sp = await searchParams;
  const range = resolveCostRange(sp);
  const [o, costs] = await Promise.all([getScrapeOverview(), getScrapeCosts(range)]);
  const budget = o.settings.monthly_budget_usd;
  const pct = budget > 0 ? Math.min(100, (o.spentThisMonth / budget) * 100) : 100;
  const aiBudget = o.settings.openai_monthly_budget_usd;
  const aiPct = aiBudget > 0 ? Math.min(100, (o.openaiSpentThisMonth / aiBudget) * 100) : 100;

  if (o.missingTables) {
    return (
      <div className="animate-fade-up">
        <h1 className="page-title">Scraping</h1>
        <p className="surface mt-6 px-5 py-4 text-sm text-muted">
          Run <code className="rounded bg-sand px-1">supabase/30-scrape-config.sql</code> first, then reload.
        </p>
      </div>
    );
  }

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <h1 className="page-title">Scraping</h1>
        <p className="page-lead">
          Control which Facebook groups are fetched, how often, and how much it is allowed to cost.
        </p>
      </div>

      <section className="surface px-5 py-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="font-display text-base font-semibold text-charcoal">This month</h2>
          <p className="text-sm text-muted">
            <strong className="text-charcoal">${o.spentThisMonth.toFixed(2)}</strong> of ${budget.toFixed(2)} budget ·{" "}
            {o.rawPostCount.toLocaleString()} posts stored
          </p>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
          <div className={`h-full ${pct >= 90 ? "bg-coral" : "bg-ocean"}`} style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-4 text-sm text-muted">
          OpenAI: <strong className="text-charcoal">${o.openaiSpentThisMonth.toFixed(3)}</strong> of ${aiBudget.toFixed(2)} budget
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-sand" role="progressbar" aria-valuenow={Math.round(aiPct)} aria-valuemin={0} aria-valuemax={100}>
          <div className={`h-full ${aiPct >= 90 ? "bg-coral" : "bg-ocean"}`} style={{ width: `${aiPct}%` }} />
        </div>
      </section>

      <CostsSection range={range} costs={costs} />

      <ScrapeSettingsForm settings={o.settings} />

      <section className="surface px-5 py-5">
        <h2 className="font-display text-base font-semibold text-charcoal">Sources</h2>
        <p className="mt-1 text-xs text-muted">
          Leave the author empty to read the whole group and discover every realtor posting in it (cheapest per useful post).
          Add an author id only to restrict to one person — on a busy group this reads many posts that get thrown away.
        </p>

        <ul className="mt-4 divide-y divide-line/70">
          {o.sources.length === 0 ? <li className="py-3 text-sm text-muted">No sources yet.</li> : null}
          {o.sources.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div className="min-w-0">
                <p className={`truncate font-medium ${s.enabled ? "text-charcoal" : "text-muted line-through"}`}>
                  {s.label || s.group_url}
                </p>
                <p className="truncate text-xs text-muted">
                  {s.group_url} · {s.author_facebook_id ? `author ${s.author_facebook_id}` : "all authors"}
                  {s.last_run_at ? ` · last run ${new Date(s.last_run_at).toLocaleDateString()}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <form action={toggleScrapeSource}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="enabled" value={String(s.enabled)} />
                  <button className="btn-secondary !px-3 !py-1.5 text-xs">{s.enabled ? "Pause" : "Resume"}</button>
                </form>
                <form action={removeScrapeSource}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="btn-danger">Remove</button>
                </form>
              </div>
            </li>
          ))}
        </ul>

        <form action={addScrapeSource} className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
          <input name="group_url" required placeholder="https://www.facebook.com/groups/…" className="field-input !mt-0" aria-label="Group URL" />
          <input name="author" placeholder="Author id (optional)" className="field-input !mt-0" aria-label="Author id" />
          <input name="label" placeholder="Label (optional)" className="field-input !mt-0" aria-label="Label" />
          <button className="btn-primary">Add</button>
        </form>
      </section>

      <section className="surface px-5 py-5">
        <h2 className="font-display text-base font-semibold text-charcoal">Recent runs</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="py-2 pr-4">Started</th><th className="pr-4">Scraper</th><th className="pr-4">Status</th>
                <th className="pr-4">Posts</th><th className="pr-4">New</th><th className="pr-4">Listings</th><th className="pr-4">Dupes</th><th className="pr-4">Apify</th><th className="pr-4">OpenAI</th><th>Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {o.runs.length === 0 ? (
                <tr><td colSpan={10} className="py-3 text-muted">No runs yet.</td></tr>
              ) : null}
              {o.runs.map((r) => (
                <tr key={r.id}>
                  <td className="py-2 pr-4 whitespace-nowrap">{new Date(r.started_at).toLocaleString()}</td>
                  <td className="pr-4">{r.actor}</td>
                  <td className={`pr-4 font-medium ${STATUS_STYLE[r.status]}`}>{r.status}</td>
                  <td className="pr-4">{r.posts_fetched}</td>
                  <td className="pr-4">{r.posts_new}</td>
                  <td className="pr-4">{r.structured_count}</td>
                  <td className="pr-4">{r.duplicates_count}</td>
                  <td className="pr-4">${r.cost_usd.toFixed(3)}</td>
                  <td className="pr-4">${r.openai_cost_usd.toFixed(4)}</td>
                  <td className="max-w-[18rem] truncate text-xs text-muted" title={r.error ?? r.note ?? ""}>{r.error ?? r.note ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted">
          Run it with <code className="rounded bg-sand px-1">npm run apify-ingest</code> (add <code className="rounded bg-sand px-1">-- --force</code> to ignore the schedule).
          It reads these settings every time.
        </p>
      </section>
    </div>
  );
}
