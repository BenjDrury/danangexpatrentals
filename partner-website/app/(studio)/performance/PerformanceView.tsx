"use client";

import { useState } from "react";
import { PageHeader, Section } from "@/components/ui";
import type { AiTopics, PlatformDay } from "@/lib/data/platform-days";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

const share = (d: { views: number; partnerViews: number }) => (d.views ? Math.round((d.partnerViews / d.views) * 100) : null);

/** How many people the public website reaches, day by day. */
export function PerformanceView({ days, ai }: { days: PlatformDay[] | null; ai: AiTopics | null }) {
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
      {ai ? (
        <Section title={t("performance.ai")} description={t("performance.aiHint", { from: day(ai.from), to: day(ai.to) })}>
          <TopicBars
            rows={ai.topics.map((x) => ({
              label: TOPICS[x.topic] ? t(TOPICS[x.topic]) : x.topic,
              value: x.cited / x.answers,
              text: t("performance.aiOf", { share: String(Math.round((x.cited / x.answers) * 100)), cited: number(x.cited), answers: number(x.answers) }),
            }))}
          />
        </Section>
      ) : null}
    </div>
  );
}

/** Peec's topic names in the reader's words. A new topic shows under Peec's name. */
const TOPICS: Record<string, MessageKey> = {
  "Rental scam prevention": "performance.topic.scams",
  "Apartment rental service": "performance.topic.services",
  "Rental property listings": "performance.topic.homes",
  "Neighbourhood guides": "performance.topic.areas",
  "Property management": "performance.topic.owners",
};

/** One bar per topic, full width is 100%. The numbers stand next to each. */
function TopicBars({ rows }: { rows: { label: string; value: number; text: string }[] }) {
  return (
    <ul className="space-y-4">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm">
            <span className="font-semibold text-charcoal">{r.label}</span>
            <span className="tabular-nums text-muted">{r.text}</span>
          </div>
          <span aria-hidden className="mt-1.5 block h-3 overflow-hidden rounded-r bg-ocean/10">
            <span className="block h-full rounded-r bg-ocean" style={{ width: r.value ? `max(2px, ${r.value * 100}%)` : 0 }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

type Bar = { label: string; value: number | null; text: string };

/** A round number at or above the highest bar, that halves well. */
function niceMax(n: number): number {
  const step = 10 ** Math.floor(Math.log10(Math.max(n, 1)));
  return Math.max(2, [1, 2, 4, 6, 8, 10].map((m) => m * step).find((m) => m >= n)!);
}

/** One bar per day. Pointing at, or tapping, a day shows its number above the chart. */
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
