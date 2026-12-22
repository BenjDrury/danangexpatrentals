"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import type { AreaRequest } from "@/lib/area-requests";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { requestIntro } from "./actions";
import { LeadDetails } from "./LeadDetails";
import { LeadFitBadge } from "./LeadFitBadge";

/** A renter looking in the company's areas. Who they are stays with us until we introduce them. */
export function AreaRequestCard({ request, readOnly }: { request: AreaRequest; readOnly: boolean }) {
  const { t, locale } = useLocale();
  const [requestedAt, setRequestedAt] = useState(request.requestedAt);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  function send() {
    setError(null);
    start(async () => {
      const result = await requestIntro(request.personId);
      if (result.requestedAt) setRequestedAt(result.requestedAt);
      else setError(result.error ?? t("leads.requestFailed"));
    });
  }

  return (
    <article className="rounded-lg border border-line/80 bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-charcoal">{request.areas.join(", ") || t("leads.area")}</h3>
        <span className="text-xs text-muted">{day(request.createdAt)}</span>
      </div>
      {request.leadIds.length > 1 ? (
        <p className="mt-0.5 text-sm text-muted">{t("leads.askedHomes", { count: String(request.leadIds.length) })}</p>
      ) : null}
      <LeadDetails lead={{ ...request, kind: "similar", areaName: null }} />
      {request.listings.length ? (
        <div className="mt-3 rounded-md bg-sand/50 px-3 py-2.5 text-sm">
          <p className="text-xs font-semibold text-muted">{t("leads.yourListing")}</p>
          <ul className="mt-1 space-y-1">
            {request.listings.map((l) => (
              <li key={l.id}>
                <Link href={`/listings/${l.id}`} className="font-medium text-charcoal hover:text-ocean">
                  {l.title}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 empty:hidden">
            <LeadFitBadge fit={request.fit} />
          </div>
        </div>
      ) : null}
      <div className="mt-3" aria-live="polite">
        {requestedAt ? (
          <div className="rounded-md bg-palm/10 px-3 py-2.5 text-sm">
            <p className="font-semibold text-palm">{t("leads.requestedOn", { date: day(requestedAt) })}</p>
            <p className="mt-0.5 text-muted">{t("leads.requestedNext")}</p>
          </div>
        ) : (
          <Button type="button" size="sm" disabled={pending || readOnly} onClick={send}>
            {pending ? t("leads.requesting") : t("leads.request")}
          </Button>
        )}
        {error ? <p role="alert" className="mt-2 text-sm text-coral-deep">{error}</p> : null}
      </div>
    </article>
  );
}
