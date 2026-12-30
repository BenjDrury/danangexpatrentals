"use client";

import { formatUsd } from "types";
import type { PartnerLead } from "@/lib/data/leads";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Request = Pick<PartnerLead, "kind" | "areaName" | "wanted" | "budget" | "moveDate" | "stay"> & { asked?: PartnerLead["asked"] };

/** What the person asked for. */
export function LeadDetails({ lead }: { lead: Request }) {
  const { t } = useLocale();
  /** Bedrooms and price of the homes they asked about, as on the public page. */
  function askedAbout(a: PartnerLead["asked"] | undefined): string | null {
    if (!a) return null;
    const beds = a.bedrooms.map((n) => (n === 0 ? t("leads.studio") : n >= 4 ? t("leads.bedrooms", { count: "4+" }) : n === 1 ? t("leads.bedroom") : t("leads.bedrooms", { count: n }))).join(", ");
    const price = a.min != null && a.max != null ? `${formatUsd(a.min)}–${formatUsd(a.max)}` : "";
    return [beds, price].filter(Boolean).join(" · ") || null;
  }
  const rows: [string, string | null][] = [
    [t("leads.area"), lead.areaName],
    [t("leads.wanted"), lead.kind === "similar" ? lead.wanted : null],
    [t("leads.askedAbout"), askedAbout(lead.asked)],
    [t("leads.budget"), lead.budget],
    [t("leads.moveIn"), lead.moveDate],
    [t("leads.stay"), lead.stay],
  ];
  return (
    <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
      {rows.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="min-w-0">
          <dt className="inline text-muted">{k}: </dt>
          <dd className="inline text-charcoal">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
