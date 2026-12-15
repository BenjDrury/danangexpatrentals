import { ScrollToEnd } from "./ScrollToEnd";
import { SyncMailboxButton } from "./SyncMailboxButton";
import Link from "next/link";
import { getInboxThreads, type InboxMessage } from "@/lib/data/inbox";
import { fullDate } from "@/lib/format";
import { ThreadComposer } from "./ThreadComposer";
import { ThreadList } from "./ThreadList";

export const dynamic = "force-dynamic";

const CHANNEL_LABEL: Record<string, string> = { whatsapp: "WhatsApp", email: "Email", zalo: "Zalo", phone: "Phone", note: "Note", website: "Website form" };

function dayLabel(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

function Bubble({ m }: { m: InboxMessage }) {
  const out = m.direction === "outbound";
  const internal = m.direction === "internal";
  return (
    <div className={`flex ${internal ? "justify-center" : out ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-sm leading-relaxed sm:max-w-[70%] ${
          internal
            ? "border border-dashed border-line bg-foam text-muted"
            : out
              ? "rounded-br-md bg-ocean/90 text-white"
              : "rounded-bl-md border border-line bg-white text-charcoal"
        }`}
      >
        {m.subject ? <p className="mb-1 font-semibold">{m.subject}</p> : null}
        {m.body}
        <p className={`mt-1 text-[11px] ${out ? "text-white/70" : "text-muted"}`}>
          {CHANNEL_LABEL[m.channel] ?? m.channel}
          {m.note === "opened" ? " · opened in app" : m.note === "whatsapp_import" ? " · imported" : m.note && m.note !== "sent" ? ` · ${m.note}` : ""}
          {" · "}
          {new Date(m.at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>
    </div>
  );
}

export const maxDuration = 60;

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const { t } = await searchParams;
  const threads = await getInboxThreads();
  const selected = threads.find((x) => x.key === t) ?? null;

  return (
    <div className="animate-fade-up">
      <h1 className="page-title">Inbox</h1>
      <p className="page-lead">
        Every chat we have logged, with realtors, partners and leads, newest first. WhatsApp and email you open from the
        admin are logged automatically; paste a chat or add a message by hand for the rest. Sync email adds mail from your
        mailbox to or from addresses we already know.
      </p>
      <div className="mt-3">
        <SyncMailboxButton />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <div className={selected ? "hidden lg:block" : ""}>
          <ThreadList
            activeKey={selected?.key ?? null}
            threads={threads.map(({ messages, ...rest }) => ({ ...rest, count: messages.length }))}
          />
        </div>

        <div className={`surface flex h-[calc(100dvh-9rem)] min-h-[28rem] flex-col overflow-hidden lg:sticky lg:top-4 ${selected ? "" : "hidden lg:flex"}`}>
          {selected ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line/70 px-4 py-3">
                <div className="min-w-0">
                  <Link href="/inbox" className="text-xs text-ocean hover:underline lg:hidden">
                    ← All chats
                  </Link>
                  <p className="truncate font-semibold text-charcoal">{selected.title}</p>
                  <p className="text-xs text-muted">
                    {[selected.subtitle, selected.phone ? `+${selected.phone}` : null, selected.email].filter(Boolean).join(" · ")}
                  </p>
                </div>
                <div className="flex gap-2 text-xs">
                  {selected.phone ? (
                    <a className="btn-secondary !px-3 !py-1.5 !text-xs" href={`https://wa.me/${selected.phone}`} target="_blank" rel="noopener noreferrer">
                      WhatsApp
                    </a>
                  ) : null}
                  {selected.leadId ? (
                    <Link className="btn-secondary !px-3 !py-1.5 !text-xs" href={`/leads/${selected.leadId}`}>
                      Open lead
                    </Link>
                  ) : null}
                </div>
              </div>
              <ScrollToEnd watch={`${selected.key}:${selected.messages.length}`} className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-foam/50 px-4 py-4">
                {selected.messages.map((m, i) => (
                  <div key={m.id} className="space-y-2">
                    {i === 0 || dayLabel(selected.messages[i - 1].at) !== dayLabel(m.at) ? (
                      <p className="py-1 text-center text-[11px] font-medium uppercase tracking-wide text-muted" title={fullDate(m.at)}>
                        {dayLabel(m.at)}
                      </p>
                    ) : null}
                    <Bubble m={m} />
                  </div>
                ))}
              </ScrollToEnd>
              <ThreadComposer threadKey={selected.key} />
            </>
          ) : (
            <p className="m-auto px-6 text-center text-sm text-muted">Pick a chat on the left.</p>
          )}
        </div>
      </div>
    </div>
  );
}
