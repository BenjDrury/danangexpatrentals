"use client";

import { useEffect, useState, useTransition } from "react";
import type { IntroRequest } from "@/lib/data/inbox";
import { whatsappHref } from "@/lib/contact-links";
import { buildIntroApprovedMessage } from "@/lib/outreach-messages";
import { setIntroApproved } from "./actions";

/** One fixed format and time zone, so the server and the browser write the same text. */
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

const SMALL = "!px-3 !py-1.5 !text-xs";

/** Under a realtor's request to meet a renter: approve it, tell the realtor on WhatsApp, or undo it. */
export function IntroApproval({ intro }: { intro: IntroRequest }) {
  // Kept here too: the chat panel on tasks does not reload after an action.
  const [approvedAt, setApprovedAt] = useState(intro.approvedAt);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => setApprovedAt(intro.approvedAt), [intro.approvedAt]);

  const { companyName, renter } = intro;
  const contact = [
    renter.email && `Email ${renter.email}`,
    renter.whatsapp && `WhatsApp ${renter.whatsapp}`,
    renter.zalo && `Zalo ${renter.zalo}`,
  ].filter(Boolean);
  const wa = intro.companyWhatsapp ? whatsappHref(intro.companyWhatsapp, buildIntroApprovedMessage()) : null;

  const save = (approve: boolean) =>
    start(async () => {
      setError(null);
      try {
        const r = await setIntroApproved(intro.id, approve);
        if (r.error) return setError(r.error);
        setApprovedAt(r.approvedAt ?? null);
        setConfirming(false);
      } catch {
        setError("Could not save. Try again.");
      }
    });

  const details = (
    <ul className="mt-1 break-words font-medium text-charcoal">
      {contact.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  );

  return (
    <div
      className={`max-w-[85%] rounded-quieter border px-3.5 py-2.5 text-xs text-muted sm:max-w-[68%] ${approvedAt ? "border-palm/40 bg-palm/10" : "border-amber-300 bg-amber-50"}`}
      aria-live="polite"
    >
      {approvedAt ? (
        <>
          <p className="font-semibold text-palm">Introduction approved on {day(approvedAt)}</p>
          <p className="mt-1">{companyName} sees this renter’s contact details on their leads page:</p>
          {details}
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {wa ? (
              <a className={`btn-primary ${SMALL}`} href={wa} target="_blank" rel="noopener noreferrer">
                Tell {companyName} on WhatsApp
              </a>
            ) : (
              <span>No WhatsApp number saved for {companyName}.</span>
            )}
            <button type="button" className={`btn-secondary ${SMALL}`} disabled={pending} onClick={() => save(false)}>
              {pending ? "Undoing…" : "Undo approval"}
            </button>
          </div>
        </>
      ) : confirming ? (
        <>
          <p className="font-semibold text-charcoal">Share this renter’s contact details with {companyName}?</p>
          <p className="mt-1">{companyName} will see on their leads page:</p>
          {details}
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={`btn-primary ${SMALL}`} disabled={pending} onClick={() => save(true)}>
              {pending ? "Approving…" : `Yes, share with ${companyName}`}
            </button>
            <button type="button" className={`btn-secondary ${SMALL}`} disabled={pending} onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p>
            {contact.length
              ? `Waiting for you. ${companyName} cannot see who this renter is.`
              : "This renter left no contact details to share."}
          </p>
          {contact.length ? (
            <button type="button" className={`btn-primary ${SMALL}`} onClick={() => setConfirming(true)}>
              Approve
            </button>
          ) : null}
        </div>
      )}
      {error ? (
        <p role="alert" className="mt-2 text-red-600">
          {error}
        </p>
      ) : null}
    </div>
  );
}
