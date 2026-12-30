"use client";

import { useState } from "react";
import { PageHeader, Section } from "@/components/ui";
import type { PlatformDay } from "@/lib/data/platform-days";
import { useLocale } from "@/lib/i18n/LocaleProvider";

const share = (d: { views: number; partnerViews: number }) => (d.views ? Math.round((d.partnerViews / d.views) * 100) : null);

/** How many people the public website reaches, day by day. */
export function PerformanceView({ days }: { days: PlatformDay[] | null }) {
  const { t, locale } = useLocale();
  if (!days) {
    return (
      <div className="space-y-6">
        <PageHeader title={t("performance.title")} />
        <p className="text-sm text-muted">{t("performance.failed")}</p>
      </div>
    );
  }
  const number = (n: number) => n.toLocaleString(locale === "vi" ? "vi-VN" : "en-US");
  // The dates have no time, so they must not move with the reader's time zone.
  const day = (iso: string) => new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  const sum = (key: "visits" | "views" | "partnerViews") => days.reduce((n, d) => n + d[key], 0);
  // Views have been counted since a later day than visits.
  const viewDays = days.slice(Math.max(0, days.findIndex((d) => d.views > 0)));
  const total = { views: sum("views"), partnerViews: sum("partnerViews") };
  const shareText = (d: { views: number; partnerViews: number }) =>
    t("performance.shareOf", { share: String(share(d) ?? 0), partner: number(d.partnerViews), total: number(d.views) });

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title={t("performance.title")} subtitle={t("performance.subtitle", { from: day(days[0].day), to: day(days[days.length - 1].day) })} />
      <Section title={t("performance.visits")} description={t("performance.visitsHint")}>
        <DayChart
          bars={days.map((d) => ({ label: day(d.day), value: d.visits, text: number(d.visits) }))}
          total={t("performance.total", { count: number(sum("visits")) })}
          tick={number}
        />
      </Section>
      <Section title={t("performance.views")} description={t("performance.viewsHint")}>
        <DayChart
          bars={viewDays.map((d) => ({ label: day(d.day), value: d.views, text: number(d.views) }))}
          total={t("performance.total", { count: number(total.views) })}
          tick={number}
        />
      </Section>
      <Section title={t("performance.share")} description={t("performance.shareHint")}>
        <DayChart
          bars={viewDays.map((d) => ({ label: day(d.day), value: share(d), text: d.views ? shareText(d) : t("performance.noViews") }))}
          total={shareText(total)}
          tick={(n) => `${n}%`}
          max={100}
        />
      </Section>
      <details className="rounded-lg border border-line/80 bg-white p-4 text-sm">
        <summary className="cursor-pointer font-semibold text-charcoal">{t("performance.table")}</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-right tabular-nums">
            <thead className="text-muted">
              <tr>
                <th scope="col" className="py-1.5 pr-3 text-left font-medium">{t("performance.day")}</th>
                <th scope="col" className="py-1.5 pr-3 font-medium">{t("performance.colVisits")}</th>
                <th scope="col" className="py-1.5 pr-3 font-medium">{t("performance.colViews")}</th>
                <th scope="col" className="py-1.5 font-medium">{t("performance.colShare")}</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day} className="border-t border-line/60">
                  <th scope="row" className="py-1.5 pr-3 text-left font-normal">{day(d.day)}</th>
                  <td className="py-1.5 pr-3">{number(d.visits)}</td>
                  <td className="py-1.5 pr-3">{d.day < viewDays[0].day ? "–" : number(d.views)}</td>
                  <td className="py-1.5">{share(d) == null ? "–" : `${share(d)}%`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

type Bar = { label: string; value: number | null; text: string };

/** A round number at or above the highest bar, that halves well. */
function niceMax(n: number): number {
  const step = 10 ** Math.floor(Math.log10(Math.max(n, 1)));
  return Math.max(2, [1, 2, 4, 6, 8, 10].map((m) => m * step).find((m) => m >= n)!);
}

/** One bar per day. Pointing at, or tapping, a day shows its number above the chart; the table holds them all. */
function DayChart({ bars, total, tick, max }: { bars: Bar[]; total: string; tick: (n: number) => string; max?: number }) {
  const [at, setAt] = useState<number | null>(null);
  const top = max ?? niceMax(Math.max(...bars.map((b) => b.value ?? 0)));
  const on = at == null ? null : bars[at];
  return (
    <figure>
      <figcaption className="mb-3 min-h-7 text-lg font-semibold text-charcoal" aria-live="off">
        {on ? (
          <>
            {on.text} <span className="text-sm font-normal text-muted">{on.label}</span>
          </>
        ) : (
          total
        )}
      </figcaption>
      <div className="flex gap-2" aria-hidden>
        <div className="flex h-40 w-9 shrink-0 flex-col justify-between text-right text-xs leading-none tabular-nums text-muted">
          <span>{tick(top)}</span>
          <span>{tick(top / 2)}</span>
          <span>{tick(0)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-40" onPointerLeave={() => setAt(null)}>
            <span className="absolute inset-x-0 top-0 border-t border-line/60" />
            <span className="absolute inset-x-0 top-1/2 border-t border-line/60" />
            <span className="absolute inset-x-0 bottom-0 border-t border-line" />
            <div className="absolute inset-0 flex">
              {bars.map((b, i) => (
                <div key={b.label} className="flex h-full flex-1 items-end justify-center px-px" onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)}>
                  <span
                    className={`block w-full max-w-6 rounded-t transition-colors ${at == null || at === i ? "bg-ocean" : "bg-ocean/40"}`}
                    style={{ height: b.value ? `max(2px, ${(b.value / top) * 100}%)` : 0 }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-muted">
            <span>{bars[0].label}</span>
            {bars.length > 2 ? <span>{bars[Math.floor((bars.length - 1) / 2)].label}</span> : null}
            <span>{bars[bars.length - 1].label}</span>
          </div>
        </div>
      </div>
    </figure>
  );
}
