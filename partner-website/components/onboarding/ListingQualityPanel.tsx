"use client";

import type { Apartment } from "types";
import { listingQuality } from "@/lib/listing-quality";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Section } from "@/components/ui";
import { QualityBar } from "./QualityBar";

export function ListingQualityPanel({
  listing,
  onFix,
}: {
  listing: Apartment;
  onFix: (tab: "photos" | "details") => void;
}) {
  const { t } = useLocale();
  const { score, missing } = listingQuality(listing);

  return (
    <Section
      title={t("quality.title")}
      description={missing.length ? t("quality.intro") : t("quality.complete")}
    >
      <QualityBar score={score} />
      {missing.length ? (
        <ul className="mt-3 divide-y divide-line/60">
          {missing.map((m) => (
            <li key={m.key} className="flex items-start justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block text-sm font-medium text-charcoal">{t(`quality.${m.key}`)}</span>
                <span className="block text-xs text-muted">{t(`quality.${m.key}.why`)}</span>
              </span>
              <button
                type="button"
                onClick={() => onFix(m.tab)}
                className="shrink-0 text-xs font-semibold text-ocean hover:text-ocean-deep"
              >
                {t("quality.fix")}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </Section>
  );
}
