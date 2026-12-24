import Link from "next/link";
import { getAnalytics, type Range } from "@/lib/analytics";
import { BarList, DailyChart, Funnel, StatCard } from "@/components/AnalyticsCharts";

const RANGES: Range[] = [7, 30, 90];

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const { range: raw } = await searchParams;
  const range = (RANGES.find((r) => String(r) === raw) ?? 30) as Range;
  const a = await getAnalytics(range);

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-lead">Website traffic and enquiries. Changes are compared with the period before.</p>
        </div>
        <div className="flex gap-1 rounded-quieter border border-line bg-white/70 p-1" role="group" aria-label="Time range">
          {RANGES.map((r) => (
            <Link
              key={r}
              href={`/analytics?range=${r}`}
              aria-current={r === range ? "true" : undefined}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                r === range ? "bg-ocean text-white" : "text-muted hover:text-charcoal"
              }`}
            >
              {r} days
            </Link>
          ))}
        </div>
      </div>

      {!a.configured ? (
        <p className="surface mt-6 px-5 py-4 text-sm text-muted">
          Leads and partner numbers are live. To add traffic from PostHog, set{" "}
          <code className="rounded bg-sand px-1">POSTHOG_PERSONAL_API_KEY</code> (a personal API key with read access
          to the project) in this app&apos;s environment.
        </p>
      ) : null}
      {a.error ? (
        <p className="mt-6 rounded-quieter border border-coral/30 bg-coral-soft/50 px-5 py-3 text-sm text-coral-deep" role="alert">
          Couldn&apos;t load traffic from PostHog ({a.error}). Showing database numbers only.
        </p>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Visitors" {...a.visitors} />
        <StatCard label="Pageviews" {...a.views} />
        <StatCard label="Leads" {...a.leads} />
        <StatCard label="WhatsApp clicks" {...a.whatsappClicks} />
        <StatCard label="Partner applications" {...a.partnerApplications} />
        {a.realtorLogins ? (
          <StatCard
            label="Realtors logged in"
            value={a.realtorLogins.signedIn}
            note={`of ${a.realtorLogins.accounts} account${a.realtorLogins.accounts === 1 ? "" : "s"}, all time`}
          />
        ) : null}
      </div>

      {a.configured && !a.error ? (
        <>
          <section className="surface mt-4 px-5 py-5">
            <h2 className="mb-3 font-display text-base font-semibold text-charcoal">Visitors per day</h2>
            <DailyChart data={a.daily} />
          </section>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <section className="surface px-5 py-5">
              <h2 className="mb-4 font-display text-base font-semibold text-charcoal">From visit to enquiry</h2>
              <Funnel
                steps={[
                  { label: "Visited the site", value: a.funnel.visitors },
                  { label: "Clicked a contact or explore button", value: a.funnel.engaged },
                  { label: "Sent an enquiry", value: a.funnel.leads },
                ]}
              />
            </section>
            <section className="surface px-5 py-5">
              <h2 className="mb-4 font-display text-base font-semibold text-charcoal">Where visitors come from</h2>
              <BarList rows={a.sources.map((s) => ({ label: s.source, value: s.visitors }))} />
            </section>
          </div>

          <section className="surface mt-4 px-5 py-5">
            <h2 className="mb-4 font-display text-base font-semibold text-charcoal">Top pages</h2>
            <BarList
              rows={a.topPages.map((p) => ({ label: p.path, value: p.views, sub: `views · ${p.visitors} visitors` }))}
            />
          </section>
          <p className="mt-4 text-xs text-muted">
            Traffic excludes crawlers and local testing. Leads and partner applications come from the database.
          </p>
        </>
      ) : null}
    </div>
  );
}
