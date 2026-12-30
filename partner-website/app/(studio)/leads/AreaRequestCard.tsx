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
import { LeadDetails } from "./LeadDetails";

/** A renter looking in the company's areas, with one next step: write to them in Messages, or for a renter who left no
 * email address and so cannot chat, ask us for an introduction. */
export function AreaRequestCard({ request, senderName, readOnly }: { request: AreaRequest; senderName: string | null; readOnly: boolean }) {
  const { t, locale } = useLocale();
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <article className="rounded-lg border border-line/80 bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-charcoal">{request.areas.join(", ") || t("leads.area")}</h3>
        <span className="text-xs text-muted">{day(request.createdAt)}</span>
      </div>
      <LeadDetails lead={{ ...request, kind: "similar", areaName: null }} />
      {request.approvedAt ? <Introduced request={request} senderName={senderName} /> : null}
      <div className="mt-3 text-sm empty:hidden" aria-live="polite">
        {request.inChat ? (
          <ChatButton personId={request.personId} readOnly={readOnly} secondary open />
        ) : request.canChat && request.closeHomes.length ? (
          <Link
            href={`/chats/new/${request.personId}`}
            className="inline-flex min-h-10 items-center rounded-md bg-ocean px-4 text-sm font-semibold text-white transition hover:bg-ocean-deep"
          >
            {t("chats.write")}
          </Link>
        ) : request.approvedAt ? null : request.canChat ? (
          <p className="text-muted">
            {t("leads.noCloseHome")}{" "}
            <Link href="/listings/new" className="font-medium text-ocean hover:underline">
              {t("leads.addHome")}
            </Link>
          </p>
        ) : (
          <AskIntro request={request} readOnly={readOnly} day={day} />
        )}
      </div>
    </article>
  );
}

function AskIntro({ request, readOnly, day }: { request: AreaRequest; readOnly: boolean; day: (iso: string) => string }) {
  const { t } = useLocale();
  const [requestedAt, setRequestedAt] = useState(request.requestedAt);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  if (requestedAt) {
    return (
      <p className="text-muted">
        {t("leads.requestedOn", { date: day(requestedAt) })}. {t("leads.requestedNext")}
      </p>
    );
  }
  return (
    <>
      <Button
        type="button"
        size="sm"
        disabled={readOnly}
        loading={pending}
        onClick={() => {
          setError(null);
          start(async () => {
            const result = await requestIntro(request.personId);
            if (result.requestedAt) setRequestedAt(result.requestedAt);
            else setError(result.error ?? t("leads.requestFailed"));
          });
        }}
      >
        {t("leads.request")}
      </Button>
      {error ? <p role="alert" className="mt-2 text-coral-deep">{error}</p> : null}
    </>
  );
}

/** We approved the introduction: how to reach the renter outside the chat. */
function Introduced({ request, senderName }: { request: AreaRequest; senderName: string | null }) {
  const { t } = useLocale();
  const contact = request.contact;
  const ways = [contact?.whatsapp, contact?.zalo, contact?.email].filter((v, i, all): v is string => !!v && all.indexOf(v) === i);
  return (
    <div className="mt-3 text-sm">
      {contact && ways.length ? (
        <>
          <p className="mb-2 break-words text-charcoal">
            <span className="text-muted">{t("leads.introduced")}</span> {ways.join(" · ")}
          </p>
          <ContactButtons
            person={contact}
            message={t(senderName ? "leads.helloIntroduced" : "leads.helloIntroducedNoName", { name: senderName ?? "" })}
            onUse={(via) => capture("lead_contact_used", { via, lead_id: request.leadIds[0] })}
          />
        </>
      ) : (
        <p className="text-muted">{t("leads.noContact")}</p>
      )}
    </div>
  );
}
