"use client";

import { formatUsd } from "types";
import type { FitReason, LeadFit } from "@/lib/lead-fit";
import { useLocale } from "@/lib/i18n/LocaleProvider";

function formatDay(iso: string, locale: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

/** Fit of a request against the listing's price, minimum lease and available-from date. */
export function LeadFitBadge({ fit }: { fit: LeadFit }) {
  const { t, locale } = useLocale();

  function reasonText(reason: FitReason): string {
    switch (reason.code) {
      case "budget":
        return t("leadFit.reason.budget", { budget: formatUsd(reason.budgetUsd), price: formatUsd(reason.priceUsd) });
      case "stay":
        return t("leadFit.reason.stay", { stay: reason.stayMonths, min: reason.minMonths });
      case "move_in":
        return t("leadFit.reason.moveIn", {
          move: formatDay(reason.moveDate, locale),
          free: formatDay(reason.availableFrom, locale),
        });
    }
  }

  if (fit.level === "unclear") return null;
  if (fit.level === "fits") {
    return (
      <span className="inline-flex rounded bg-palm-soft px-1.5 py-0.5 text-[0.7rem] font-semibold text-palm">
        {t("leadFit.fits")}
      </span>
    );
  }
  return (
    <div className="space-y-1">
      <span className="inline-flex rounded bg-coral-soft px-1.5 py-0.5 text-[0.7rem] font-semibold text-coral">
        {t("leadFit.poor")}
      </span>
      <ul className="list-disc pl-4 text-xs text-muted">
        {fit.reasons.map((reason) => (
          <li key={reason.code}>{reasonText(reason)}</li>
        ))}
      </ul>
    </div>
  );
}
