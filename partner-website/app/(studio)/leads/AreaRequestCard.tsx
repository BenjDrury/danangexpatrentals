"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { capture } from "@/lib/analytics";
import type { AreaRequest } from "@/lib/area-requests";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { requestIntro } from "./actions";
import { ChatButton } from "./ChatButton";
import { ContactButtons } from "./ContactButtons";
import { HomePicker } from "./HomePicker";
import { LeadDetails } from "./LeadDetails";
import { LeadFitBadge } from "./LeadFitBadge";

/** A renter looking in the company's areas. The realtor picks homes close to the request and the chat opens with those,
 * without seeing who the renter is. Renters who left no email address cannot chat: for those we make the introduction. */
export function AreaRequestCard({
  request,
  senderName,
  readOnly,
}: {
  request: AreaRequest;
  senderName: string | null;
  readOnly: boolean;
}) {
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
        <span className="text-xs text-muted">
          {request.closed ? `${t("leads.closed")} · ` : ""}
          {day(request.createdAt)}
        </span>
      </div>
      {request.leadIds.length > 1 ? (
        <p className="mt-0.5 text-sm text-muted">{t("leads.askedHomes", { count: String(request.leadIds.length) })}</p>
      ) : null}
      <LeadDetails lead={{ ...request, kind: "similar", areaName: null }} />
      {request.listings.length && !(request.canChat && !request.inChat && !request.approvedAt) ? (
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
        {request.approvedAt ? (
          <>
            <Introduced request={request} senderName={senderName} date={day(request.approvedAt)} />
            {request.canChat ? <div className="mt-3"><ChatButton personId={request.personId} readOnly={readOnly} open={request.inChat} /></div> : null}
          </>
        ) : request.inChat ? (
          <ChatButton personId={request.personId} readOnly={readOnly} secondary open />
        ) : request.canChat ? (
          <HomePicker personId={request.personId} homes={request.closeHomes} readOnly={readOnly} />
        ) : requestedAt ? (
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

/** We approved the introduction: who the renter is, and a button per way to reach them. */
function Introduced({ request, senderName, date }: { request: AreaRequest; senderName: string | null; date: string }) {
  const { t } = useLocale();
  const contact = request.contact;
  const ways = [contact?.whatsapp, contact?.zalo, contact?.email].filter((v, i, all): v is string => !!v && all.indexOf(v) === i);
  return (
    <div className="rounded-md bg-palm/10 px-3 py-2.5 text-sm">
      <p className="font-semibold text-palm">{t("leads.introducedOn", { date })}</p>
      {contact && ways.length ? (
        <>
          <p className="mt-0.5 text-muted">{t("leads.introducedNext")}</p>
          <p className="mb-2 mt-2 break-words font-medium text-charcoal">{ways.join(" · ")}</p>
          <ContactButtons
            person={contact}
            prominent
            message={t(senderName ? "leads.helloIntroduced" : "leads.helloIntroducedNoName", { name: senderName ?? "" })}
            onUse={(via) => capture("lead_contact_used", { via, lead_id: request.leadIds[0] })}
          />
        </>
      ) : (
        <p className="mt-0.5 text-muted">{t("leads.noContact")}</p>
      )}
    </div>
  );
}
