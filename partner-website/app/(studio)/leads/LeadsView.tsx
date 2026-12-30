"use client";

import { useState } from "react";
import { groupAreaRequests } from "@/lib/area-requests";
import type { PartnerLead } from "@/lib/data/leads";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useAlertClick } from "@/lib/use-alert-click";
import { AreaRequestCard } from "./AreaRequestCard";
import { InboxTop } from "./InboxTop";

/** Open requests from renters who look for homes like this company's. Whoever asked about one of its homes is in Messages. */
export function LeadsView({
  leads: all,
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
  const leads = all.filter((l) => l.kind === "similar");
  const [showUnfit, setShowUnfit] = useState(false);

  useAlertClick();

  const hideUnfit = emails.onlyFitting && !showUnfit;
  const visible = hideUnfit ? leads.filter((l) => l.fit.level !== "poor" || l.introApprovedAt) : leads;
  const hiddenCount = leads.length - visible.length;
  // The renters we introduced come first: those are waiting to hear from the realtor.
  const similar = groupAreaRequests(visible).sort((a, b) => Number(!!b.approvedAt) - Number(!!a.approvedAt));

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
    </div>
  );
}
