"use client";

import Link from "next/link";
import { capture } from "@/lib/analytics";
import { latestContact } from "@/lib/area-requests";
import type { ListingOwner, PartnerLead } from "@/lib/data/leads";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { ChatButton } from "./ChatButton";
import { ContactButtons } from "./ContactButtons";
import { LeadDetails } from "./LeadDetails";
import { LeadFitBadge } from "./LeadFitBadge";
import { ViewingForm } from "./ViewingForm";

export function OwnerLine({ owners, listingId, example }: { owners: ListingOwner[]; listingId?: string; example?: boolean }) {
  const { t } = useLocale();
  return (
    <div className="mt-3 rounded-md bg-sand/50 px-3 py-2.5 text-sm">
      <p className="text-xs font-semibold text-muted">{t("leads.owner")}</p>
      {owners.length ? (
        owners.map((owner) => (
          <div key={owner.id} className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            {example ? (
              <span className="font-medium text-charcoal">{owner.name}</span>
            ) : (
              <Link href={`/contacts/${owner.id}`} className="font-medium text-charcoal hover:text-ocean">
                {owner.name}
              </Link>
            )}
            <ContactButtons person={owner} disabled={example} />
          </div>
        ))
      ) : (
        <p className="mt-1 text-muted">
          {t("leads.ownerMissing")}{" "}
          <Link href={`/listings/${listingId}?tab=contacts`} className="font-semibold text-ocean hover:underline">
            {t("leads.ownerAdd")}
          </Link>
        </p>
      )}
    </div>
  );
}

/** One person, how to reach them (the chat, or their contact details if they left no email), and every request they made about this company's listings. */
export function PersonCard({
  requests,
  senderName,
  readOnly,
}: {
  requests: PartnerLead[];
  senderName: string | null;
  readOnly: boolean;
}) {
  const { t, locale } = useLocale();
  const contact = latestContact(requests);
  const title = requests[0].apartment?.title ?? "";
  const reachable = contact.whatsapp || contact.zalo || contact.email;
  const canChat = requests.some((r) => r.canChat);

  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "numeric", month: "short" });

  return (
    <article className="rounded-lg border border-line/80 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="break-words font-display text-base font-semibold text-charcoal">
            {contact.whatsapp ?? contact.zalo ?? contact.email ?? t(canChat ? "chats.renter" : "leads.noContact")}
          </h3>
          {contact.email && (contact.whatsapp || contact.zalo) ? (
            <p className="break-words text-sm text-muted">{contact.email}</p>
          ) : null}
          {canChat && !reachable ? <p className="text-sm text-muted">{t("leads.chatFirst")}</p> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
        {canChat ? <ChatButton personId={requests[0].personId} readOnly={readOnly} size="md" secondary={!!reachable} /> : null}
        {reachable ? (
          <ContactButtons
            person={contact}
            prominent
            message={t(senderName ? "leads.hello" : "leads.helloNoName", { name: senderName ?? "", title })}
            onUse={(via) => capture("lead_contact_used", { via, lead_id: requests[0].id })}
          />
        ) : null}
        </div>
      </div>

      <ul className="mt-3 divide-y divide-line/70 border-t border-line/70">
        {requests.map((lead) => (
          <li key={lead.id} className="py-3 last:pb-0">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Link href={`/listings/${lead.apartment?.id}`} className="font-medium text-charcoal hover:text-ocean">
                {lead.apartment?.title}
              </Link>
              <span className="text-xs text-muted">
                {lead.closed ? `${t("leads.closed")} · ` : ""}
                {day(lead.createdAt)}
              </span>
            </div>
            <LeadDetails lead={lead} />
            <div className="mt-2">
              <LeadFitBadge fit={lead.fit} />
            </div>
            <OwnerLine owners={lead.owners} listingId={lead.apartment?.id} />
            {!readOnly && !lead.closed ? <ViewingForm lead={lead} /> : null}
          </li>
        ))}
      </ul>
    </article>
  );
}
