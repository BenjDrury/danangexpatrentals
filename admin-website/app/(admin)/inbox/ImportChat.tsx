"use client";

import { useState, useTransition } from "react";
import { parseWhatsAppChat } from "@/lib/whatsapp-chat-parse";
import { importChat } from "./actions";

/** Paste a WhatsApp chat export to add its messages to this thread. */
export function ImportChat({ threadKey }: { threadKey: string }) {
  const [chat, setChat] = useState("");
  const [me, setMe] = useState("Benjamin Drury");
  const [status, setStatus] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = () =>
    start(async () => {
      const parsed = parseWhatsAppChat(chat, me);
      if (parsed.length === 0) return setStatus("Could not read any messages. Paste the chat as copied from WhatsApp.");
      const res = await importChat({ key: threadKey, messages: parsed.map(({ at, direction, body }) => ({ at, direction, body })) });
      if (res.error) return setStatus(res.error);
      setStatus(`Imported ${res.added} new message${res.added === 1 ? "" : "s"}${res.skipped ? `, ${res.skipped} already here` : ""}.`);
      setChat("");
    });

  return (
    <div className="space-y-2">
      <textarea
        className="field-input !mt-0 min-h-[6rem] text-xs"
        value={chat}
        onChange={(e) => setChat(e.target.value)}
        placeholder={"[15.12.26, 11:42:40] Name: message\n[15.12.26, 11:44:28] You: reply"}
      />
      <div className="flex items-end gap-2">
        <label className="flex-1 text-[11px] font-medium text-muted">
          Your name in the chat
          <input className="field-input !mt-1 !py-1.5 text-xs" value={me} onChange={(e) => setMe(e.target.value)} />
        </label>
        <button type="button" className="btn-secondary !px-3 !py-1.5 !text-xs" onClick={run} disabled={pending || !chat.trim()}>
          {pending ? "Importing…" : "Import"}
        </button>
      </div>
      <p className="text-[11px] text-muted">{status ?? "Messages already logged are skipped. Times use this browser's time zone."}</p>
    </div>
  );
}
