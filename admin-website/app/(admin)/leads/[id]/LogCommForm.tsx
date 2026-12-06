"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { logLeadCommunication } from "../actions";

type Option = { id: string; title: string };

const field = "w-full rounded border border-line bg-white px-3 py-2 text-sm text-charcoal";

export function LogCommForm({ leadId, listings }: { leadId: string; listings: Option[] }) {
  const router = useRouter();
  const [who, setWho] = useState<"lead" | "realtor">("lead");
  const [channel, setChannel] = useState<"email" | "whatsapp" | "zalo" | "phone" | "note">("whatsapp");
  const [direction, setDirection] = useState<"outbound" | "inbound" | "internal">("outbound");
  const [realtor, setRealtor] = useState("");
  const [apartmentId, setApartmentId] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit() {
    setError(null);
    start(async () => {
      const r = await logLeadCommunication({
        leadId,
        channel,
        direction: channel === "note" ? "internal" : direction,
        counterparty: who,
        realtorName: realtor,
        apartmentId,
        body,
      });
      if (r.error) return setError(r.error);
      setBody("");
      router.refresh();
    });
  }

  return (
    <div className="surface space-y-3 p-4">
      <h2 className="text-sm font-semibold text-charcoal">Log a message or note</h2>
      <div className="grid gap-2 sm:grid-cols-3">
        <select className={field} value={who} onChange={(e) => setWho(e.target.value as "lead" | "realtor")} aria-label="With">
          <option value="lead">With the lead</option>
          <option value="realtor">With a realtor</option>
        </select>
        <select className={field} value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} aria-label="Channel">
          <option value="whatsapp">WhatsApp</option>
          <option value="email">Email</option>
          <option value="zalo">Zalo</option>
          <option value="phone">Phone</option>
          <option value="note">Internal note</option>
        </select>
        <select className={field} value={direction} onChange={(e) => setDirection(e.target.value as typeof direction)} disabled={channel === "note"} aria-label="Direction">
          <option value="outbound">We sent</option>
          <option value="inbound">We received</option>
        </select>
      </div>
      {who === "realtor" ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <input className={field} placeholder="Realtor / company name" value={realtor} onChange={(e) => setRealtor(e.target.value)} />
          <select className={field} value={apartmentId} onChange={(e) => setApartmentId(e.target.value)} aria-label="Listing">
            <option value="">Listing (optional)</option>
            {listings.map((l) => (
              <option key={l.id} value={l.id}>{l.title}</option>
            ))}
          </select>
        </div>
      ) : null}
      <textarea className={field} rows={4} placeholder="Paste the message or write what was said…" value={body} onChange={(e) => setBody(e.target.value)} />
      <div className="flex items-center justify-end gap-3">
        {error ? <span className="text-sm text-red-600">{error}</span> : null}
        <button type="button" onClick={submit} disabled={pending} className="rounded bg-ocean px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {pending ? "Saving…" : "Add to timeline"}
        </button>
      </div>
    </div>
  );
}
