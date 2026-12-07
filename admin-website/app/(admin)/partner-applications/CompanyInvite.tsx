"use client";

import { useState, useTransition } from "react";
import { InviteResult, type Invite } from "./InviteResult";
import { createWhatsAppInvite } from "./invite-actions";

/** Invite someone from a company we already know, without retyping its details. */
export function CompanyInvite({ companyId, number }: { companyId: string; number: string }) {
  const [whatsapp, setWhatsapp] = useState(number);
  const [error, setError] = useState<string | null>(null);
  const [invite, setInvite] = useState<Invite | null>(null);
  const [pending, start] = useTransition();

  function create() {
    setError(null);
    setInvite(null);
    start(async () => {
      const r = await createWhatsAppInvite({ companyId, whatsapp });
      if (r.error !== undefined) return setError(r.error);
      setInvite(r);
    });
  }

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium text-muted">Partner Studio invite</p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          className="w-full rounded-quieter border border-line bg-white px-3 py-2 text-sm text-charcoal sm:w-64"
          aria-label="WhatsApp number to invite"
          placeholder="WhatsApp, e.g. +84 905 123 456"
          inputMode="tel"
          value={whatsapp}
          onChange={(e) => {
            setWhatsapp(e.target.value);
            setInvite(null);
          }}
        />
        <button type="button" onClick={create} disabled={pending} className="btn-primary">
          {pending ? "Creating…" : "Create invite link"}
        </button>
        {error ? <span className="text-sm text-coral-deep">{error}</span> : null}
      </div>
      {invite ? <InviteResult key={invite.url} invite={invite} name={invite.company} /> : null}
    </div>
  );
}
