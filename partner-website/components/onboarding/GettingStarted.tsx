"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { GOOD_SCORE } from "@/lib/listing-quality";
import { Section } from "@/components/ui";
import { QualityBar } from "./QualityBar";

export type OnboardingSummary = {
  hasContact: boolean;
  listingCount: number;
  /** Listings below GOOD_SCORE, weakest first. */
  weak: { id: string; title: string; score: number }[];
};

const LISTING_GOAL = 5;

export function GettingStarted({ summary }: { summary: OnboardingSummary }) {
  const { t } = useLocale();
  const { hasContact, listingCount, weak } = summary;
  const steps = [
    { key: "contact", done: hasContact, href: "/settings" },
    { key: "first", done: listingCount > 0, href: "/listings/new" },
    { key: "five", done: listingCount >= LISTING_GOAL, href: "/listings/new" },
    { key: "quality", done: listingCount > 0 && weak.length === 0, href: weak[0] ? `/listings/${weak[0].id}` : "/listings/new" },
  ] as const;
  const done = steps.filter((s) => s.done).length;

  return (
    <>
      {done < steps.length ? (
        <Section title={t("start.title")} description={t("start.progress", { done, total: steps.length })}>
          <ul className="space-y-1">
            {steps.map((s) => (
              <li key={s.key}>
                <Link href={s.href} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-foam">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs ${
                      s.done ? "border-palm bg-palm text-white" : "border-line"
                    }`}
                    aria-hidden
                  >
                    {s.done ? "✓" : ""}
                  </span>
                  <span className={`text-sm ${s.done ? "text-muted line-through" : "font-medium text-charcoal"}`}>
                    {t(`start.${s.key}`, { goal: LISTING_GOAL, score: GOOD_SCORE })}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {weak.length ? (
        <Section title={t("start.improveTitle")} description={t("start.improveBody")}>
          <ul className="space-y-2">
            {weak.slice(0, 3).map((l) => (
              <li key={l.id}>
                <Link href={`/listings/${l.id}`} className="block rounded-md border border-line/70 px-3 py-2 hover:border-ocean/40">
                  <span className="mb-1.5 block truncate text-sm font-medium text-charcoal">{l.title}</span>
                  <QualityBar score={l.score} />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </>
  );
}
