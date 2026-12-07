"use client";

import { useState } from "react";
import { whatsappHref } from "@/lib/contact-links";

export type Invite = { url: string; digits: string; company: string };

/** A freshly created invite link, ready to send to that person's chat. */
export function InviteResult({ invite, name = "" }: { invite: Invite; name?: string }) {
  const [copied, setCopied] = useState(false);
  const first = name.trim().split(/\s+/)[0];
  const message = `Hi${first ? ` ${first}` : ""}! Here is your Partner Studio login for ${invite.company}:\n${invite.url}\n\nOpen the link and set a password. After that, sign in with your WhatsApp number (+${invite.digits}).\n\nBenji`;

  return (
    <div className="space-y-2 rounded-quieter border border-ocean/20 bg-ocean/5 p-3">
      <p className="break-all text-sm text-charcoal">{invite.url}</p>
      <p className="text-xs text-muted">Send it only to their own chat: whoever opens it first can set the password.</p>
      <div className="flex gap-2">
        <a className="btn-primary" href={whatsappHref(invite.digits, message) ?? "#"} target="_blank" rel="noopener noreferrer">
          Send on WhatsApp
        </a>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => void navigator.clipboard.writeText(invite.url).then(() => setCopied(true))}
        >
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}
