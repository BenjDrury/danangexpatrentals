"use client";

import type { PartnerLead } from "@/lib/data/leads";
import { useLocale } from "@/lib/i18n/LocaleProvider";

type Request = Pick<PartnerLead, "kind" | "areaName" | "wanted" | "budget" | "moveDate" | "stay">;

/** What the person asked for. */
export function LeadDetails({ lead }: { lead: Request }) {
  const { t } = useLocale();
  const rows: [string, string | null][] = [
    [t("leads.area"), lead.areaName],
    [t("leads.wanted"), lead.kind === "similar" ? lead.wanted : null],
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
