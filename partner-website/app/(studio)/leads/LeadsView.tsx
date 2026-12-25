"use client";

import { useEffect, useState } from "react";
import { Section } from "@/components/ui";
import { capture } from "@/lib/analytics";
import { groupAreaRequests } from "@/lib/area-requests";
import type { PartnerLead } from "@/lib/data/leads";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { AreaRequestCard } from "./AreaRequestCard";
import { ExampleLead } from "./ExampleLead";
import { InboxTop } from "./InboxTop";
import { PersonCard } from "./PersonCard";

/** One entry per person, in the order their latest request came in. */
function byPerson(leads: PartnerLead[]): PartnerLead[][] {
  const people = new Map<string, PartnerLead[]>();
  for (const lead of leads) people.set(lead.personId, [...(people.get(lead.personId) ?? []), lead]);
  return [...people.values()];
}

export function LeadsView({
  leads,
  emails,
  senderName,
  readOnly,
}: {
  leads: PartnerLead[];
  emails: EmailSettings;
  senderName: string | null;
  readOnly: boolean;
}) {
  const { t } = useLocale();
  const [showUnfit, setShowUnfit] = useState(false);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("from") !== "alert") return;
    capture("lead_alert_email_clicked");
    // Off the address, so a reload does not count as another click.
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);

  const hideUnfit = emails.onlyFitting && !showUnfit;
  const visible = hideUnfit ? leads.filter((l) => l.fit.level !== "poor" || l.introApprovedAt) : leads;
  const hiddenCount = leads.length - visible.length;
  const own = byPerson(visible.filter((l) => l.kind === "own"));
  // The renters we introduced come first: those are waiting to hear from the realtor.
  const similar = groupAreaRequests(visible).sort((a, b) => Number(!!b.approvedAt) - Number(!!a.approvedAt));
  const hasRealLead = leads.some((l) => l.kind === "own");

  return (
    <div className="space-y-6 animate-fade-up">
      <InboxTop emails={emails} readOnly={readOnly} />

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
            {similar.map((request) => (
              <li key={request.personId}>
                <AreaRequestCard request={request} senderName={senderName} readOnly={readOnly} />
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
