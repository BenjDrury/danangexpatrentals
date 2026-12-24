/** Small dependency-free charts, server-rendered. */

export function Delta({ value, previous }: { value: number; previous: number }) {
  if (previous === 0 && value === 0) return <span className="text-muted">—</span>;
  if (previous === 0) return <span className="text-palm">new</span>;
  const pct = Math.round(((value - previous) / previous) * 100);
  if (pct === 0) return <span className="text-muted">no change</span>;
  return (
    <span className={pct > 0 ? "text-palm" : "text-coral"}>
      {pct > 0 ? "↑" : "↓"} {Math.abs(pct)}%
    </span>
  );
}

export function StatCard({
  label,
  value,
  previous,
  note,
}: {
  label: string;
  value: number;
  previous?: number;
  /** Shown instead of the comparison, for totals that have no previous period. */
  note?: string;
}) {
  return (
    <div className="surface px-4 py-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold tabular-nums text-charcoal">
        {value.toLocaleString()}
      </p>
      <p className="mt-1 text-xs">
        {previous === undefined ? (
          <span className="text-muted">{note}</span>
        ) : (
          <>
            <Delta value={value} previous={previous} />
            <span className="text-muted"> vs previous period</span>
          </>
        )}
      </p>
    </div>
  );
}

export function DailyChart({
  data,
}: {
  data: { day: string; visitors: number; leads: number }[];
}) {
  if (data.length === 0) return null;
  const max = Math.max(1, ...data.map((d) => d.visitors));
  const W = 600;
  const H = 140;
  const barW = W / data.length;

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H + 18}`}
        className="h-44 w-full"
        role="img"
        aria-label="Daily visitors, with days that produced a lead highlighted"
        preserveAspectRatio="none"
      >
        {data.map((d, i) => {
          const h = (d.visitors / max) * H;
          return (
            <g key={d.day}>
              <title>{`${d.day}: ${d.visitors} visitors, ${d.leads} lead${d.leads === 1 ? "" : "s"}`}</title>
              <rect
                x={i * barW + barW * 0.12}
                y={H - h}
                width={barW * 0.76}
                height={Math.max(h, d.visitors > 0 ? 2 : 0)}
                rx={2}
                fill="var(--ocean)"
                opacity={0.8}
              />
              {d.leads > 0 ? (
                <circle cx={i * barW + barW / 2} cy={H + 10} r={4} fill="var(--palm)" />
              ) : null}
            </g>
          );
        })}
        <line x1="0" y1={H} x2={W} y2={H} stroke="var(--line)" />
      </svg>
      <p className="mt-1 flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-ocean/80" /> Visitors per day
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-palm" /> Day with a lead
        </span>
        <span className="ml-auto">Peak {max.toLocaleString()}</span>
      </p>
    </div>
  );
}

export function BarList({
  rows,
  empty = "No data yet.",
}: {
  rows: { label: string; value: number; sub?: string }[];
  empty?: string;
}) {
  if (rows.length === 0) return <p className="text-sm text-muted">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => (
        <li key={r.label} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate text-charcoal">{r.label}</span>
            <span className="shrink-0 tabular-nums text-muted">
              {r.value.toLocaleString()}
              {r.sub ? <span className="ml-1 text-xs">{r.sub}</span> : null}
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand">
            <div
              className="h-full rounded-full bg-ocean/70"
              style={{ width: `${(r.value / max) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Funnel({
  steps,
}: {
  steps: { label: string; value: number }[];
}) {
  const top = Math.max(1, steps[0]?.value ?? 1);
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => {
        const pct = (s.value / top) * 100;
        const fromPrev = i > 0 && steps[i - 1].value > 0 ? (s.value / steps[i - 1].value) * 100 : null;
        return (
          <li key={s.label}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-charcoal">{s.label}</span>
              <span className="tabular-nums text-muted">
                {s.value.toLocaleString()}
                {fromPrev !== null ? (
                  <span className="ml-1.5 text-xs">{fromPrev.toFixed(fromPrev < 10 ? 1 : 0)}% of previous</span>
                ) : null}
              </span>
            </div>
            <div className="mt-1 h-6 overflow-hidden rounded-md bg-sand">
              <div
                className="h-full rounded-md bg-ocean/75"
                style={{ width: `${Math.max(pct, s.value > 0 ? 2 : 0)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
