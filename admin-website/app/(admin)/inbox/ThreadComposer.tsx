"use client";

import { useState, useTransition } from "react";
import { parseWhatsAppChat } from "@/lib/whatsapp-chat-parse";
import { importChat, logThreadMessage } from "./actions";

export function ThreadComposer({ threadKey, initialBody = "" }: { threadKey: string; initialBody?: string }) {
  const [body, setBody] = useState(initialBody);
  const [direction, setDirection] = useState<"outbound" | "inbound" | "internal">("outbound");
  const [channel, setChannel] = useState("whatsapp");
  const [chat, setChat] = useState("");
  const [me, setMe] = useState("Benjamin Drury");
  const [status, setStatus] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const log = () =>
    start(async () => {
      const res = await logThreadMessage({ key: threadKey, channel: direction === "internal" ? "note" : channel, direction, body });
      if (res.error) return setStatus(res.error);
      setStatus("Logged.");
      setBody("");
    });

  const runImport = () =>
    start(async () => {
      const parsed = parseWhatsAppChat(chat, me);
      if (parsed.length === 0) return setStatus("Could not read any messages. Paste the chat as copied from WhatsApp.");
      const res = await importChat({
        key: threadKey,
        messages: parsed.map(({ at, direction, body }) => ({ at, direction, body })),
      });
      if (res.error) return setStatus(res.error);
      setStatus(`Imported ${res.added} new message${res.added === 1 ? "" : "s"}${res.skipped ? `, ${res.skipped} were already here` : ""}.`);
      setChat("");
    });

  return (
    <div className="space-y-3 border-t border-line/70 px-4 py-3">
      <div className="flex flex-wrap items-end gap-2">
        <textarea
          className="field-input !mt-0 min-h-[2.75rem] flex-1 text-sm"
          rows={initialBody ? 7 : 2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Log a message: paste what you sent or what they replied"
        />
        <div className="flex flex-col gap-1.5">
          <select className="field-select !py-1.5" value={direction} onChange={(e) => setDirection(e.target.value as typeof direction)}>
            <option value="outbound">I sent</option>
            <option value="inbound">They replied</option>
            <option value="internal">Note to self</option>
          </select>
          {direction !== "internal" ? (
            <select className="field-select !py-1.5" value={channel} onChange={(e) => setChannel(e.target.value)}>
              <option value="whatsapp">WhatsApp</option>
              <option value="email">Email</option>
              <option value="zalo">Zalo</option>
              <option value="phone">Phone</option>
            </select>
          ) : null}
        </div>
        <button className="btn-primary" onClick={log} disabled={pending || !body.trim()}>
          Log
        </button>
      </div>

      <details>
        <summary className="cursor-pointer text-xs font-medium text-ocean">Paste a whole WhatsApp chat</summary>
        <div className="mt-2 space-y-2">
          <textarea
            className="field-input !mt-0 min-h-[8rem] text-xs"
            value={chat}
            onChange={(e) => setChat(e.target.value)}
            placeholder={"[15.12.26, 11:42:40] Name: message\n[15.12.26, 11:44:28] You: reply"}
          />
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-xs font-medium text-charcoal">
              Your name in the chat
              <input className="field-input !mt-1 !py-1.5 text-sm" value={me} onChange={(e) => setMe(e.target.value)} />
            </label>
            <button className="btn-secondary" onClick={runImport} disabled={pending || !chat.trim()}>
              Import chat
            </button>
            <p className="text-xs text-muted">Times are read in this browser's time zone. Re-importing skips messages already logged.</p>
          </div>
        </div>
      </details>
      {status ? <p className="text-xs text-muted">{status}</p> : null}
    </div>
  );
}
