"use client";

import { useState, useTransition } from "react";
import { InviteResult, type Invite } from "./InviteResult";
import { createWhatsAppInvite } from "./invite-actions";

const field = "w-full rounded-quieter border border-line bg-white px-3 py-2 text-sm text-charcoal";

export function WhatsAppInviteForm({ companies }: { companies: { id: string; name: string }[] }) {
  const [companyId, setCompanyId] = useState("");
  const [newCompanyName, setNewCompanyName] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Invite | null>(null);
  const [pending, start] = useTransition();

  function create() {
    setError(null);
    setResult(null);
    start(async () => {
      const r = await createWhatsAppInvite({ companyId, newCompanyName, whatsapp });
      if (r.error !== undefined) return setError(r.error);
      setResult(r);
    });
  }

  return (
    <section className="surface mt-6 space-y-3 p-4">
      <div>
        <h2 className="text-sm font-semibold text-charcoal">Invite a partner by WhatsApp</h2>
        <p className="mt-0.5 text-xs text-muted">
          No email needed. Creating a new link for the same number also works as a password reset.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <select className={field} value={companyId} onChange={(e) => setCompanyId(e.target.value)} aria-label="Company">
          <option value="">New company…</option>
          {companies.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {companyId ? null : (
          <input className={field} placeholder="New company name" value={newCompanyName} onChange={(e) => setNewCompanyName(e.target.value)} />
        )}
        <input className={field} placeholder="Their name (for the message)" value={name} onChange={(e) => setName(e.target.value)} />
        <input className={field} placeholder="WhatsApp, e.g. +84 905 123 456" inputMode="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
      </div>
      <div className="flex items-center justify-end gap-3">
        {error ? <span className="text-sm text-coral-deep">{error}</span> : null}
        <button type="button" onClick={create} disabled={pending} className="btn-primary">
          {pending ? "Creating…" : "Create invite link"}
        </button>
      </div>
      {result ? <InviteResult key={result.url} invite={result} name={name} /> : null}
    </section>
  );
}
