"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { logThreadMessage } from "./actions";

type Direction = "outbound" | "inbound" | "internal";
const DIRECTIONS: { v: Direction; label: string }[] = [
  { v: "outbound", label: "I sent" },
  { v: "inbound", label: "They replied" },
  { v: "internal", label: "Note" },
];

/** Logs a message into the thread: what we sent, what they replied, or a note to self. */
export function ThreadComposer({ threadKey, initialBody = "" }: { threadKey: string; initialBody?: string }) {
  const [body, setBody] = useState(initialBody);
  const [direction, setDirection] = useState<Direction>("outbound");
  const [channel, setChannel] = useState("whatsapp");
  const [status, setStatus] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const ref = useRef<HTMLTextAreaElement>(null);

  // Grow with the text, up to a limit.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [body]);

  const log = () => {
    if (!body.trim() || pending) return;
    start(async () => {
      const res = await logThreadMessage({ key: threadKey, channel: direction === "internal" ? "note" : channel, direction, body });
      if (res.error) return setStatus(res.error);
      setStatus(null);
      setBody("");
    });
  };

  return (
    <div className="border-t border-line/70 bg-white/80 px-3 py-2.5 sm:px-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <div className="flex rounded-quieter bg-sand/60 p-0.5 text-[11px] font-medium">
          {DIRECTIONS.map((d) => (
            <button
              key={d.v}
              type="button"
              onClick={() => setDirection(d.v)}
              className={`rounded-[0.4rem] px-2.5 py-1 transition ${
                direction === d.v ? "bg-white text-charcoal shadow-sm" : "text-muted hover:text-charcoal"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>
        {direction !== "internal" ? (
          <select
            aria-label="Channel"
            className="rounded-quieter border border-line bg-white px-2 py-1 text-[11px] font-medium text-charcoal outline-none focus:border-ocean"
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
          >
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
            <option value="zalo">Zalo</option>
            <option value="phone">Phone</option>
          </select>
        ) : null}
        {status ? <span className="text-[11px] text-red-600">{status}</span> : null}
      </div>
      <div className="flex items-end gap-2">
        <textarea
          ref={ref}
          rows={1}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
              e.preventDefault();
              log();
            }
          }}
          placeholder={
            direction === "internal"
              ? "Write a note for yourself…"
              : direction === "inbound"
                ? "Paste what they replied…"
                : "Paste what you sent…"
          }
          className="max-h-[220px] min-h-[2.5rem] flex-1 resize-none rounded-quieter border border-line bg-foam/60 px-3 py-2 text-sm text-charcoal outline-none transition placeholder:text-muted/70 focus:border-ocean focus:ring-2 focus:ring-ocean/15"
        />
        <button type="button" className="btn-primary !px-4 !py-2" onClick={log} disabled={pending || !body.trim()} title="Log (⌘↵)">
          {pending ? "…" : "Log"}
        </button>
      </div>
    </div>
  );
}
