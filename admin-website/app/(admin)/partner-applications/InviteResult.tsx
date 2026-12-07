"use client";

import { useState } from "react";
import { whatsappHref } from "@/lib/contact-links";

export type Invite = { url: string; digits: string; company: string };

/** A freshly created invite link, ready to send to that person's chat. */
export function InviteResult({ invite, name = "" }: { invite: Invite; name?: string }) {
  const [copied, setCopied] = useState(false);
  // The whole name: in Vietnamese the first word is the family name.
  const greeting = name.trim() ? `Chào ${name.trim()}` : "Chào bạn";
  const message = `${greeting}, đây là link đăng nhập Partner Studio của bạn:\n${invite.url}\n\nBạn mở link và đặt mật khẩu. Sau đó, đăng nhập bằng số WhatsApp của bạn (+${invite.digits}).\n\nBenji`;

  return (
    <div className="space-y-2 rounded-quieter border border-ocean/20 bg-ocean/5 p-3">
      <p className="whitespace-pre-wrap break-words text-sm text-charcoal">{message}</p>
      <p className="text-xs text-muted">Send it only to their own chat: whoever opens it first can set the password.</p>
      <div className="flex gap-2">
        <a className="btn-primary" href={whatsappHref(invite.digits, message) ?? "#"} target="_blank" rel="noopener noreferrer">
          Send on WhatsApp
        </a>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => void navigator.clipboard.writeText(message).then(() => setCopied(true))}
        >
          {copied ? "Copied" : "Copy message"}
        </button>
      </div>
    </div>
  );
}
