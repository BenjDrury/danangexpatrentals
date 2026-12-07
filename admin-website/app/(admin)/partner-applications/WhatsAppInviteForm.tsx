"use client";

import { useState, useTransition } from "react";
import { whatsappHref } from "@/lib/contact-links";
import { createWhatsAppInvite } from "./invite-actions";

const field = "w-full rounded-quieter border border-line bg-white px-3 py-2 text-sm text-charcoal";

export function WhatsAppInviteForm({ companies }: { companies: { id: string; name: string }[] }) {
  const [companyId, setCompanyId] = useState("");
  const [newCompanyName, setNewCompanyName] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; digits: string; company: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pending, start] = useTransition();

  function create() {
    setError(null);
    setResult(null);
    setCopied(false);
    start(async () => {
      const r = await createWhatsAppInvite({ companyId, newCompanyName, whatsapp });
      if (r.error !== undefined) return setError(r.error);
      setResult(r);
    });
  }

  const first = name.trim().split(/\s+/)[0];
  const message = result
    ? `Hi${first ? ` ${first}` : ""}! Here is your Partner Studio login for ${result.company}:\n${result.url}\n\nOpen the link and set a password. After that, sign in with your WhatsApp number (+${result.digits}).\n\nBenji`
    : "";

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
      {result ? (
        <div className="space-y-2 rounded-quieter border border-ocean/20 bg-ocean/5 p-3">
          <p className="break-all text-sm text-charcoal">{result.url}</p>
          <p className="text-xs text-muted">Send it only to their own chat: whoever opens it first can set the password.</p>
          <div className="flex gap-2">
            <a className="btn-primary" href={whatsappHref(result.digits, message) ?? "#"} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp
            </a>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => void navigator.clipboard.writeText(result.url).then(() => setCopied(true))}
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
