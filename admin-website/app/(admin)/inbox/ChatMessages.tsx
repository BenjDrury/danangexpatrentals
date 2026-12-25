import type { InboxMessage } from "@/lib/data/inbox";
import { fullDate } from "@/lib/format";
import { IntroApproval } from "./IntroApproval";

const CHANNEL_LABEL: Record<string, string> = { whatsapp: "WhatsApp", email: "Email", zalo: "Zalo", phone: "Phone", note: "Note", website: "Website form", studio: "Partner Studio" };

function dayLabel(iso: string) {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: d.getFullYear() === today.getFullYear() ? undefined : "numeric" });
}
const time = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });

function Bubble({ m }: { m: InboxMessage }) {
  if (m.direction === "internal") {
    return (
      <div className="flex justify-center px-6">
        <p className="max-w-[90%] whitespace-pre-wrap rounded-full bg-sand/70 px-3 py-1 text-center text-[11px] leading-relaxed text-muted">
          {m.body} <span className="text-muted/70">· {time(m.at)}</span>
        </p>
      </div>
    );
  }
  const out = m.direction === "outbound";
  return (
    <div className={`flex ${out ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm sm:max-w-[68%] ${
          out ? "rounded-br-md bg-ocean text-white" : "rounded-bl-md border border-line/80 bg-white text-charcoal"
        }`}
      >
        {m.subject ? <p className="mb-1 font-semibold">{m.subject}</p> : null}
        {m.body}
        <p className={`mt-1 text-right text-[10px] ${out ? "text-white/70" : "text-muted"}`}>
          {CHANNEL_LABEL[m.channel] ?? m.channel}
          {m.note === "opened" ? " · opened in app" : m.note === "whatsapp_import" ? " · imported" : m.note && m.note !== "sent" ? ` · ${m.note}` : ""}
          {" · "}
          {time(m.at)}
        </p>
      </div>
    </div>
  );
}

/** The bubbles of a chat with a day label between days. Used by the inbox and the panel on tasks. */
export function ChatMessages({ messages }: { messages: InboxMessage[] }) {
  return messages.map((m, i) => (
    <div key={m.id} className="space-y-2">
      {i === 0 || dayLabel(messages[i - 1].at) !== dayLabel(m.at) ? (
        <div className="sticky top-0 z-10 flex justify-center py-1">
          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted shadow-sm" title={fullDate(m.at)}>
            {dayLabel(m.at)}
          </span>
        </div>
      ) : null}
      <Bubble m={m} />
      {m.intro ? <IntroApproval key={m.intro.id} intro={m.intro} /> : null}
    </div>
  ));
}
