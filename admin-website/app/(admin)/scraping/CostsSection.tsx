import Link from "next/link";
import type { CostRange, ScrapeCosts } from "@/lib/data/scrape";

const PRESETS: { key: string; label: string }[] = [
  { key: "mtd", label: "Month to date" },
  { key: "7", label: "7 days" },
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "all", label: "All time" },
];

const usd = (n: number, digits = 2) => `$${n.toFixed(digits)}`;
const per = (cost: number, n: number) => (n > 0 ? `$${(cost / n).toFixed(4)}` : "–");

export function CostsSection({ range, costs }: { range: CostRange; costs: ScrapeCosts }) {
  const max = Math.max(0.0001, ...costs.days.map((d) => d.apify + d.openai));
  return (
    <section className="surface px-5 py-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-semibold text-charcoal">Costs</h2>
          <p className="mt-1 text-xs text-muted">{range.label}. Days are UTC. Skipped runs cost nothing and are left out.</p>
        </div>
        <div className="flex flex-wrap gap-1 rounded-quieter border border-line bg-white/70 p-1" role="group" aria-label="Time range">
          {PRESETS.map((p) => (
            <Link
              key={p.key}
              href={`/scraping?range=${p.key}`}
              aria-current={p.key === range.key ? "true" : undefined}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                p.key === range.key ? "bg-ocean text-white" : "text-muted hover:text-charcoal"
              }`}
            >
              {p.label}
            </Link>
          ))}
        </div>
      </div>

      <form method="get" action="/scraping" className="mt-3 flex flex-wrap items-end gap-2 text-sm">
        <input type="hidden" name="range" value="custom" />
        <label className="text-xs text-muted">
          From
          <input type="date" name="from" defaultValue={range.key === "custom" ? range.fromParam : ""} className="field-input !mt-1 !py-1.5" />
        </label>
        <label className="text-xs text-muted">
          To
          <input type="date" name="to" defaultValue={range.key === "custom" ? range.toParam : ""} className="field-input !mt-1 !py-1.5" />
        </label>
        <button className={`btn-secondary !py-1.5 ${range.key === "custom" ? "!border-ocean !text-ocean" : ""}`}>Apply</button>
      </form>

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Total" value={usd(costs.total)} sub={`${costs.runs} run${costs.runs === 1 ? "" : "s"}${costs.failedRuns ? ` · ${costs.failedRuns} failed` : ""}`} />
        <Stat label="Apify" value={usd(costs.apify, 3)} sub={`${per(costs.apify, costs.posts)} per post fetched`} />
        <Stat label="OpenAI" value={usd(costs.openai, 4)} sub={`${per(costs.openai, costs.listings)} per listing`} />
        <Stat label="All-in per listing" value={costs.listings > 0 ? per(costs.total, costs.listings) : "–"} sub={`${costs.listings} listings · ${costs.duplicates} dupes`} />
      </div>

      <div className="mt-5">
        <div className="flex items-center gap-4 text-xs text-muted">
          <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-ocean" /> Apify</span>
          <span className="flex items-center gap-1.5"><i className="inline-block h-2.5 w-2.5 rounded-sm bg-coral" /> OpenAI</span>
        </div>
        {costs.days.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No runs in this period.</p>
        ) : (
          <div className="mt-2 flex h-32 items-end gap-[3px]" role="img" aria-label={`Daily cost, ${range.label}: total ${usd(costs.total)}`}>
            {costs.days.map((d) => {
              const total = d.apify + d.openai;
              return (
                <div
                  key={d.day}
                  className="flex h-full min-w-[3px] flex-1 flex-col justify-end"
                  title={`${d.day}: ${usd(total, 4)} (Apify ${usd(d.apify, 4)}, OpenAI ${usd(d.openai, 4)})`}
                >
                  <div className="w-full bg-coral" style={{ height: `${(d.openai / max) * 100}%` }} />
                  <div className="w-full bg-ocean" style={{ height: `${(d.apify / max) * 100}%` }} />
                </div>
              );
            })}
          </div>
        )}
        {costs.days.length > 1 ? (
          <div className="mt-1 flex justify-between text-[11px] text-muted">
            <span>{costs.days[0].day}</span>
            <span>{costs.days[costs.days.length - 1].day}</span>
          </div>
        ) : null}
      </div>

      {costs.byActor.length ? (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="py-2 pr-4">Scraper</th><th className="pr-4">Runs</th><th className="pr-4">Posts</th>
                <th className="pr-4">New</th><th className="pr-4">Listings</th><th className="pr-4">Apify</th>
                <th className="pr-4">OpenAI</th><th>Per post</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {costs.byActor.map((a) => (
                <tr key={a.actor}>
                  <td className="py-2 pr-4 font-medium">{a.actor}</td>
                  <td className="pr-4">{a.runs}</td>
                  <td className="pr-4">{a.posts}</td>
                  <td className="pr-4">{a.newPosts}</td>
                  <td className="pr-4">{a.listings}</td>
                  <td className="pr-4">{usd(a.apify, 3)}</td>
                  <td className="pr-4">{usd(a.openai, 4)}</td>
                  <td>{per(a.apify, a.posts)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {costs.truncated ? <p className="mt-3 text-xs text-coral-deep">Showing the first 5,000 runs of this period only.</p> : null}
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-quieter border border-line/70 bg-white/60 px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-display text-xl font-semibold text-charcoal">{value}</p>
      <p className="mt-0.5 text-xs text-muted">{sub}</p>
    </div>
  );
}
