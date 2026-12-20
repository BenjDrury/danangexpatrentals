"use client";

import { useState, useTransition } from "react";
import { Button, PageHeader, Section, inputClass } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { AlertPrefs, PartnerLead } from "@/lib/data/leads";
import { saveLeadAlerts, sendViewingInfo } from "./actions";
import { LeadFitBadge } from "./LeadFitBadge";

export type LeadCardData = PartnerLead & { whatsappHref: string | null };

function Details({ lead }: { lead: PartnerLead }) {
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

function ViewingForm({ lead }: { lead: LeadCardData }) {
  const { t } = useLocale();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(lead.reply?.message ?? null);
  const [pending, start] = useTransition();

  if (sent) {
    return (
      <div className="mt-3 rounded-md bg-palm/10 p-3 text-sm">
        <p className="font-medium text-charcoal">{t("leads.replySent")}</p>
        <p className="mt-1 whitespace-pre-wrap text-muted">{sent}</p>
        <button type="button" className="mt-2 text-xs font-semibold text-ocean" onClick={() => { setText(sent); setSent(null); }}>
          {t("leads.replyEdit")}
        </button>
      </div>
    );
  }
  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const result = await sendViewingInfo(lead.id, text);
          if (result.error) setError(result.error);
          else setSent(text.trim());
        });
      }}
    >
      <label className="block text-sm font-medium text-charcoal" htmlFor={`v-${lead.id}`}>{t("leads.viewingQuestion")}</label>
      <textarea
        id={`v-${lead.id}`}
        className={inputClass}
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t("leads.viewingPlaceholder")}
        maxLength={2000}
      />
      {error ? <p className="text-sm text-coral-deep" role="alert">{error}</p> : null}
      <Button type="submit" size="sm" loading={pending} disabled={text.trim().length < 2}>{t("leads.send")}</Button>
    </form>
  );
}

function AlertsCard({ prefs, suggestedEmail, readOnly }: { prefs: AlertPrefs; suggestedEmail: string; readOnly: boolean }) {
  const { t, locale } = useLocale();
  const [own, setOwn] = useState(prefs.notifyOwn);
  const [similar, setSimilar] = useState(prefs.notifySimilar);
  const [onlyFitting, setOnlyFitting] = useState(prefs.onlyFitting);
  const [email, setEmail] = useState(prefs.email ?? suggestedEmail);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <Section title={t("leads.alertsTitle")} description={t("leads.alertsHint")}>
      <form
        className="space-y-3 text-sm"
        onSubmit={(e) => {
          e.preventDefault();
          setMessage(null);
          setError(null);
          start(async () => {
            const result = await saveLeadAlerts({ email, notifyOwn: own, notifySimilar: similar, onlyFitting, locale });
            if (result.error) setError(result.error);
            else setMessage(t("leads.saved"));
          });
        }}
      >
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={own} onChange={(e) => setOwn(e.target.checked)} disabled={readOnly} />
          <span>{t("leads.alertOwn")}</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={similar} onChange={(e) => setSimilar(e.target.checked)} disabled={readOnly} />
          <span>{t("leads.alertSimilar")}</span>
        </label>
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={onlyFitting} onChange={(e) => setOnlyFitting(e.target.checked)} disabled={readOnly} />
          <span>
            {t("leadFit.onlyFitting")}
            <span className="block text-xs text-muted">{t("leadFit.onlyFittingHint")}</span>
          </span>
        </label>
        <div className="max-w-sm">
          <label className="block font-medium text-charcoal" htmlFor="alert-email">{t("leads.emailLabel")}</label>
          <input id="alert-email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} disabled={readOnly} placeholder="name@example.com" />
          {!email ? <p className="mt-1 text-xs text-coral-deep">{t("leads.emailMissing")}</p> : null}
        </div>
        {!readOnly ? <Button type="submit" size="sm" loading={pending}>{t("leads.save")}</Button> : null}
        {message ? <p className="text-palm" role="status">{message}</p> : null}
        {error ? <p className="text-coral-deep" role="alert">{error}</p> : null}
      </form>
    </Section>
  );
}

export function LeadsView({
  leads,
  prefs,
  suggestedEmail,
  readOnly,
}: {
  leads: LeadCardData[];
  prefs: AlertPrefs;
  suggestedEmail: string;
  readOnly: boolean;
}) {
  const { t } = useLocale();
  const [showUnfit, setShowUnfit] = useState(false);
  const hideUnfit = prefs.onlyFitting && !showUnfit;
  const visible = hideUnfit ? leads.filter((l) => l.fit.level !== "poor") : leads;
  const hiddenCount = leads.length - visible.length;
  const own = visible.filter((l) => l.kind === "own");
  const similar = visible.filter((l) => l.kind === "similar");

  return (
    <div className="space-y-6 animate-fade-up">
      <PageHeader title={t("leads.title")} subtitle={t("leads.subtitle")} />
      <AlertsCard prefs={prefs} suggestedEmail={suggestedEmail} readOnly={readOnly} />

      {hiddenCount > 0 || (prefs.onlyFitting && showUnfit) ? (
        <p className="text-sm text-muted">
          {hideUnfit ? t("leadFit.hidden", { count: hiddenCount }) : null}{" "}
          <button type="button" className="font-medium text-ocean hover:underline" onClick={() => setShowUnfit((v) => !v)}>
            {hideUnfit ? t("leadFit.showHidden") : t("leadFit.hideAgain")}
          </button>
        </p>
      ) : null}

      <Section title={t("leads.ownTitle")} description={t("leads.ownHint")}>
        {own.length === 0 ? (
          <p className="text-sm text-muted">{t("leads.ownEmpty")}</p>
        ) : (
          <ul className="space-y-3">
            {own.map((lead) => (
              <li key={lead.id} className="rounded-md border border-line/80 bg-white p-3">
                <p className="font-medium text-charcoal">{lead.apartment?.title}</p>
                <p className="mt-1 text-sm text-ocean">{t("leads.weReachedOut")}</p>
                <Details lead={lead} />
                <div className="mt-2">
                  <LeadFitBadge fit={lead.fit} />
                </div>
                {!readOnly ? <ViewingForm lead={lead} /> : null}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title={t("leads.similarTitle")} description={t("leads.similarHint")}>
        {similar.length === 0 ? (
          <p className="text-sm text-muted">{t("leads.similarEmpty")}</p>
        ) : (
          <ul className="space-y-3">
            {similar.map((lead) => (
              <li key={lead.id} className="rounded-md border border-line/80 bg-white p-3">
                <p className="font-medium text-charcoal">{lead.areaName ?? t("leads.area")}</p>
                <Details lead={lead} />
                {lead.matchingListing ? (
                  <p className="mt-2 text-xs text-muted">{t("leads.yourListing", { title: lead.matchingListing.title })}</p>
                ) : null}
                <div className="mt-2">
                  <LeadFitBadge fit={lead.fit} />
                </div>
                <div className="mt-3">
                  {lead.whatsappHref ? (
                    <a
                      href={lead.whatsappHref}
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
              </li>
            ))}
          </ul>
        )}
      </Section>
    </div>
  );
}
