"use client";

import type { PartnerCommunication } from "@/lib/data/partner-communications";
import { fullDate } from "@/lib/format";

function what(c: PartnerCommunication): string {
  const channel = c.channel === "whatsapp" ? "WhatsApp" : c.channel[0].toUpperCase() + c.channel.slice(1);
  if (c.direction === "inbound") return `${channel} · They wrote`;
  if (c.source === "opened") return `${channel} · Opened to send`;
  return `${channel} · We sent`;
}

/** Messages with partners, newest first. Tap one to read all of it. */
export function CommHistory({ items, showName }: { items: PartnerCommunication[]; showName?: boolean }) {
  return (
    <ul className="space-y-2">
      {items.map((c) => (
        <li key={c.id} className="rounded-quieter border border-line/70 bg-white px-3 py-2">
          <details className="group">
            <summary className="cursor-pointer list-none">
              <span className="flex flex-wrap gap-x-2 text-xs text-muted">
                {showName ? (
                  <span className="font-medium text-charcoal">{c.contact_name || (c.phone ? `+${c.phone}` : c.email)}</span>
                ) : null}
                <span>{what(c)}</span>
                <span className="ml-auto" suppressHydrationWarning>{fullDate(c.created_at)}</span>
              </span>
              <span className="mt-1 block truncate text-sm text-charcoal group-open:hidden">
                {c.subject || c.body || "Opened a chat (no prepared text)."}
              </span>
            </summary>
            {c.subject ? <p className="mt-1 text-sm font-medium text-charcoal">{c.subject}</p> : null}
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-charcoal">{c.body}</p>
          </details>
        </li>
      ))}
    </ul>
  );
}
