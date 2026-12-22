"use client";

import Link from "next/link";
import { useState } from "react";
import { EmailSettingsCard } from "@/components/EmailSettingsCard";
import { PageHeader, Section } from "@/components/ui";
import type { PartnerLead } from "@/lib/data/leads";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { ExampleLead } from "./ExampleLead";
import { LeadDetails } from "./LeadDetails";
import { LeadFitBadge } from "./LeadFitBadge";
import { PersonCard } from "./PersonCard";

export type LeadCardData = PartnerLead & { teamHref: string | null };

/** One entry per person, in the order their latest request came in. */
function byPerson(leads: LeadCardData[]): LeadCardData[][] {
  const people = new Map<string, LeadCardData[]>();
  for (const lead of leads) people.set(lead.personId, [...(people.get(lead.personId) ?? []), lead]);
  return [...people.values()];
}

export function LeadsView({
  leads,
  emails,
  senderName,
  readOnly,
}: {
  leads: LeadCardData[];
  emails: EmailSettings;
  senderName: string | null;
  readOnly: boolean;
}) {
  const { t } = useLocale();
  const [showUnfit, setShowUnfit] = useState(false);
  const hideUnfit = emails.onlyFitting && !showUnfit;
  const visible = hideUnfit ? leads.filter((l) => l.fit.level !== "poor") : leads;
  const hiddenCount = leads.length - visible.length;
  const own = byPerson(visible.filter((l) => l.kind === "own"));
  const similar = byPerson(visible.filter((l) => l.kind === "similar"));
  const hasRealLead = leads.some((l) => l.kind === "own");

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title={t("leads.title")} subtitle={t("leads.subtitle")} />
      <EmailSettingsCard settings={emails} readOnly={readOnly} source="inbox" />

      {hiddenCount > 0 || (emails.onlyFitting && showUnfit) ? (
        <p className="text-sm text-muted">
          {hideUnfit ? t("leadFit.hidden", { count: hiddenCount }) : null}{" "}
          <button type="button" className="font-medium text-ocean hover:underline" onClick={() => setShowUnfit((v) => !v)}>
            {hideUnfit ? t("leadFit.showHidden") : t("leadFit.hideAgain")}
          </button>
        </p>
      ) : null}

      <Section title={t("leads.ownTitle")} description={t("leads.ownHint")}>
        {hasRealLead ? (
          <ul className="space-y-3">
            {own.map((requests) => (
              <li key={requests[0].personId}>
                <PersonCard requests={requests} senderName={senderName} readOnly={readOnly} />
              </li>
            ))}
          </ul>
        ) : (
          <ExampleLead />
        )}
      </Section>

      <Section title={t("leads.similarTitle")} description={t("leads.similarHint")}>
        {similar.length === 0 ? (
          <p className="text-sm text-muted">{t("leads.similarEmpty")}</p>
        ) : (
          <ul className="space-y-3">
            {similar.map((requests) => (
              <li key={requests[0].personId} className="divide-y divide-line/70 rounded-md border border-line/80 bg-white px-3">
                {requests.map((lead) => (
                  <div key={lead.id} className="py-3">
                    <p className="font-medium text-charcoal">{lead.areaName ?? t("leads.area")}</p>
                    <LeadDetails lead={lead} />
                    {lead.matchingListing ? (
                      <p className="mt-2 text-xs text-muted">
                        {t("leads.yourListing", { title: "" })}
                        <Link href={`/listings/${lead.matchingListing.id}`} className="font-medium text-ocean hover:underline">
                          {lead.matchingListing.title}
                        </Link>
                      </p>
                    ) : null}
                    <div className="mt-2">
                      <LeadFitBadge fit={lead.fit} />
                    </div>
                    <div className="mt-3">
                      {lead.teamHref ? (
                        <a
                          href={lead.teamHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center rounded-md bg-ocean px-3 py-1.5 text-sm font-semibold text-white"
                        >
                          {t("leads.messageUs")}
                        </a>
                      ) : (
                        <p className="text-xs text-muted">{t("leads.noWhatsApp")}</p>
                      )}
                    </div>
                  </div>
                ))}
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
