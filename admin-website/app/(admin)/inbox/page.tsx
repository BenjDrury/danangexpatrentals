import Link from "next/link";
import { getInboxThreads, type InboxMessage, type InboxThread } from "@/lib/data/inbox";
import { getCustomerShortlist, getListingOptions, getRealtorContext, type RealtorContext } from "@/lib/data/inbox-context";
import { isRealtorActive } from "@/lib/pipeline";
import { fullDate } from "@/lib/format";
import { ChatLayout } from "./ChatLayout";
import { ImportChat } from "./ImportChat";
import { getCustomerReminders } from "@/lib/data/tasks";
import { PipelineStatus } from "./PipelineStatus";
import { RemindersPanel } from "./RemindersPanel";
import { ScrollToEnd } from "./ScrollToEnd";
import { ShortlistPanel, type ShortlistRow } from "./ShortlistPanel";
import { SyncMailboxButton } from "./SyncMailboxButton";
import { ThreadComposer } from "./ThreadComposer";
import { ThreadList } from "./ThreadList";
import { Avatar, StatusPill } from "./ui";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const CHANNEL_LABEL: Record<string, string> = { whatsapp: "WhatsApp", email: "Email", zalo: "Zalo", phone: "Phone", note: "Note", website: "Website form" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const inboxHref = (key: string, draft?: string) =>
  `/inbox?t=${encodeURIComponent(key)}${draft ? `&draft=${encodeURIComponent(draft)}` : ""}`;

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

function Section({ title, children, aside }: { title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="border-b border-line/70 px-4 py-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** A realtor we have not talked to yet still gets a (empty) chat, so we can start one. */
function emptyRealtorThread(key: string, ctx: RealtorContext): InboxThread {
  return {
    key,
    kind: "partner",
    title: ctx.name ?? "Realtor",
    subtitle: "Realtor / partner",
    phone: ctx.phone,
    email: ctx.email,
    leadId: null,
    customerId: null,
    companyId: ctx.companyId,
    status: ctx.status,
    active: isRealtorActive(ctx.status),
    customerStatus: null,
    lastAt: new Date().toISOString(),
    lastPreview: "",
    lastDirection: "internal",
    channels: [],
    messages: [],
  };
}

export default async function InboxPage({ searchParams }: { searchParams: Promise<{ t?: string; draft?: string }> }) {
  const { t, draft } = await searchParams;
  // Renters with no activity for 30 days become lost (see supabase/56-auto-statuses.sql).
  {
    const { createClient } = await import("@/lib/supabase/server");
    const supabase = await createClient();
    await supabase.rpc("expire_stale_customers", { p_days: 30 });
  }
  const threads = await getInboxThreads();
  let selected = threads.find((x) => x.key === t) ?? null;

  // Linked from a lead's listing: open the realtor's chat even when nothing was logged yet.
  const tCompany = t?.startsWith("c:") && UUID.test(t.slice(2)) ? t.slice(2) : null;
  const realtorId = selected?.companyId ?? (selected ? null : tCompany);
  const realtor = realtorId ? await getRealtorContext(realtorId) : null;
  if (!selected && realtor && t) selected = emptyRealtorThread(t, realtor);

  const threadByCompany = new Map<string, string>();
  const threadByCustomer = new Map<string, InboxThread>();
  for (const x of threads) {
    if (x.companyId && !threadByCompany.has(x.companyId)) threadByCompany.set(x.companyId, x.key);
    if (x.customerId && !threadByCustomer.has(x.customerId)) threadByCustomer.set(x.customerId, x);
  }

  const customerId = selected?.customerId ?? null;
  const [shortlist, listingOptions, reminders] = customerId
    ? await Promise.all([getCustomerShortlist(customerId), getListingOptions(), getCustomerReminders(customerId)])
    : [[], [], []];
  const shortlistRows: ShortlistRow[] = shortlist.map((i) => {
    const existing = i.companyId ? threadByCompany.get(i.companyId) ?? null : null;
    return {
      apartmentId: i.apartmentId,
      title: i.title,
      url: i.url,
      priceDisplay: i.priceDisplay,
      listingStatus: i.listingStatus,
      source: i.source,
      companyName: i.companyName,
      chatHref: existing ? inboxHref(existing) : null,
      forwardHref: i.companyId ? inboxHref(existing ?? `c:${i.companyId}`, i.forwardMessage) : null,
    };
  });
  const hotListings = realtor?.listings.filter((l) => l.openCustomerIds.length > 0) ?? [];
  const otherListings = realtor?.listings.filter((l) => l.openCustomerIds.length === 0) ?? [];
  const waText = draft ? `?text=${encodeURIComponent(draft)}` : "";
  const request = selected?.kind === "lead" ? selected.subtitle?.replace(/^Lead(\s·\s)?/, "") : null;

  return (
    <div className="-mx-4 -mb-6 -mt-6 flex h-[calc(100dvh-5.5rem)] flex-col sm:-mx-6 sm:-mt-8 lg:fixed lg:inset-y-0 lg:left-60 lg:right-0 lg:m-0 lg:h-auto">
      <div className="flex items-center justify-between gap-3 border-b border-line/70 bg-foam/90 px-4 py-3 lg:px-5">
        <div className="flex items-baseline gap-3">
          <h1 className="font-display text-xl font-semibold text-charcoal">Inbox</h1>
        </div>
        <SyncMailboxButton />
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className={`${selected ? "hidden lg:flex" : "flex"} w-full flex-col border-line/70 bg-foam/60 lg:w-[21rem] lg:shrink-0 lg:border-r`}>
          <ThreadList activeKey={selected?.key ?? null} threads={threads.map(({ messages, ...rest }) => ({ ...rest, count: messages.length }))} />
        </aside>

        <section className={`${selected ? "flex" : "hidden lg:flex"} min-w-0 flex-1`}>
          {selected ? (
            <ChatLayout
              header={
                <div className="flex min-w-0 items-center gap-2.5">
                  <Link href="/inbox" className="-ml-1 rounded-full p-1 text-lg leading-none text-muted hover:bg-sand/60 hover:text-charcoal lg:hidden" aria-label="Back to chats">
                    ←
                  </Link>
                  <Avatar name={selected.title} kind={selected.kind} size="sm" />
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-2">
                      <p className="truncate font-semibold text-charcoal">{selected.title}</p>
                      {selected.kind === "lead" && selected.customerId ? (
                        <PipelineStatus compact key={`hc${selected.customerId}`} kind="customer" id={selected.customerId} value={selected.customerStatus ?? "open"} />
                      ) : selected.kind === "partner" && selected.companyId ? (
                        <PipelineStatus compact key={`hr${selected.companyId}`} kind="realtor" id={selected.companyId} value={realtor?.status ?? "active"} />
                      ) : (
                        <StatusPill kind={selected.kind} status={selected.status} />
                      )}
                    </div>
                    <p className="truncate text-[11px] text-muted">
                      {[selected.kind === "lead" ? "Lead" : "Realtor", selected.phone ? `+${selected.phone}` : null, selected.email !== selected.title ? selected.email : null]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                </div>
              }
              actions={
                <>
                  {selected.phone ? (
                    <a
                      className={`${draft ? "btn-primary" : "btn-secondary"} !px-2.5 !py-1.5 !text-xs`}
                      href={`https://wa.me/${selected.phone}${waText}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {draft ? "Send in WhatsApp" : "WhatsApp"}
                    </a>
                  ) : null}
                  {selected.email ? (
                    <a className="btn-secondary hidden !px-2.5 !py-1.5 !text-xs sm:inline-flex" href={`mailto:${selected.email}`}>
                      Email
                    </a>
                  ) : null}
                </>
              }
              messages={
                <ScrollToEnd watch={`${selected.key}:${selected.messages.length}`} className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-foam/50 px-3 py-4 sm:px-5">
                  {selected.messages.length === 0 ? (
                    <p className="mx-auto mt-10 max-w-xs text-center text-sm text-muted">
                      {draft ? "A message is ready below. Send it in WhatsApp, then log it here." : "No messages yet."}
                    </p>
                  ) : null}
                  {selected.messages.map((m, i) => (
                    <div key={m.id} className="space-y-2">
                      {i === 0 || dayLabel(selected.messages[i - 1].at) !== dayLabel(m.at) ? (
                        <div className="sticky top-0 z-10 flex justify-center py-1">
                          <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted shadow-sm" title={fullDate(m.at)}>
                            {dayLabel(m.at)}
                          </span>
                        </div>
                      ) : null}
                      <Bubble m={m} />
                    </div>
                  ))}
                </ScrollToEnd>
              }
              composer={<ThreadComposer key={`${selected.key}|${draft ?? ""}`} threadKey={selected.key} initialBody={draft ?? ""} />}
              details={
                <>
                  <Section title="Status">
                    <div className="space-y-3">
                      {selected.customerId ? (
                        <PipelineStatus key={`c${selected.customerId}`} kind="customer" id={selected.customerId} value={selected.customerStatus ?? "open"} />
                      ) : null}
                      {selected.companyId ? (
                        <PipelineStatus key={`r${selected.companyId}`} kind="realtor" id={selected.companyId} value={realtor?.status ?? "active"} />
                      ) : null}
                      {realtor?.hasPlatformAccount ? <p className="text-[11px] font-medium text-palm">✓ Has a platform account</p> : null}
                      {!selected.customerId && !selected.companyId ? <p className="text-xs text-muted">This contact isn’t linked to a lead or realtor yet.</p> : null}
                    </div>
                  </Section>

                  <Section
                    title="Contact"
                    aside={
                      selected.leadId ? (
                        <Link href={`/leads/${selected.leadId}`} className="text-[11px] font-medium text-ocean hover:underline">
                          Open lead →
                        </Link>
                      ) : null
                    }
                  >
                    <dl className="space-y-1.5 text-xs">
                      {selected.phone ? (
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted">Phone</dt>
                          <dd>
                            <a href={`https://wa.me/${selected.phone}`} target="_blank" rel="noopener noreferrer" className="text-ocean hover:underline">
                              +{selected.phone}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                      {selected.email ? (
                        <div className="flex justify-between gap-3">
                          <dt className="text-muted">Email</dt>
                          <dd className="min-w-0 truncate">
                            <a href={`mailto:${selected.email}`} className="text-ocean hover:underline">
                              {selected.email}
                            </a>
                          </dd>
                        </div>
                      ) : null}
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">Messages</dt>
                        <dd className="text-charcoal">{selected.messages.length}</dd>
                      </div>
                    </dl>
                    {request ? <p className="mt-3 whitespace-pre-wrap rounded-quieter bg-white px-3 py-2 text-xs leading-relaxed text-charcoal">{request}</p> : null}
                  </Section>

                  {customerId && selected.leadId ? (
                    <Section title={`Reminders${reminders.length ? ` (${reminders.length})` : ""}`}>
                      <RemindersPanel key={customerId} leadId={selected.leadId} items={reminders} />
                    </Section>
                  ) : null}

                  {customerId ? (
                    <Section title={`Looking at (${shortlistRows.length})`}>
                      <ShortlistPanel key={customerId} customerId={customerId} items={shortlistRows} options={listingOptions} />
                    </Section>
                  ) : null}

                  {realtor ? (
                    <Section title={`Their listings (${realtor.listings.length})`}>
                      {hotListings.length ? (
                        <ul className="mb-3 space-y-2">
                          {hotListings.map((l) => (
                            <li key={l.apartmentId} className="rounded-quieter border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs">
                              <a href={l.url} target="_blank" rel="noopener noreferrer" className="line-clamp-2 font-medium text-charcoal hover:text-ocean">
                                {l.title}
                              </a>
                              <p className="mt-0.5 flex items-center gap-2 text-muted">
                                <span className="truncate">{[l.priceDisplay, l.listingStatus === "draft" ? "draft" : null].filter(Boolean).join(" · ")}</span>
                                <span className="ml-auto shrink-0 rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                                  {l.openCustomerIds.length} open
                                </span>
                              </p>
                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {l.openCustomerIds.map((cid) => {
                                  const ct = threadByCustomer.get(cid);
                                  return ct ? (
                                    <Link key={cid} href={inboxHref(ct.key)} className="max-w-full truncate rounded-full border border-line bg-white px-2 py-0.5 text-[11px] text-ocean hover:border-ocean">
                                      {ct.title}
                                    </Link>
                                  ) : null;
                                })}
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mb-2 text-xs text-muted">No open requests on their listings.</p>
                      )}
                      {otherListings.length ? (
                        <details className="group">
                          <summary className="cursor-pointer text-[11px] font-medium text-ocean">
                            {hotListings.length ? `${otherListings.length} other listings` : `Show ${otherListings.length} listings`}
                          </summary>
                          <ul className="mt-2 divide-y divide-line/60 rounded-quieter border border-line/70 bg-white">
                            {otherListings.slice(0, 150).map((l) => (
                              <li key={l.apartmentId} className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                <a href={l.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-charcoal hover:text-ocean">
                                  {l.title}
                                </a>
                                <span className="shrink-0 text-[10px] text-muted">{l.listingStatus === "draft" ? "draft" : l.priceDisplay}</span>
                              </li>
                            ))}
                          </ul>
                        </details>
                      ) : null}
                    </Section>
                  ) : null}

                  <details className="group px-4 py-4">
                    <summary className="cursor-pointer list-none text-[11px] font-semibold uppercase tracking-wide text-muted hover:text-charcoal">
                      <span className="mr-1 inline-block transition group-open:rotate-90">›</span> Import a WhatsApp chat
                    </summary>
                    <div className="mt-3">
                      <ImportChat threadKey={selected.key} />
                    </div>
                  </details>
                </>
              }
            />
          ) : (
            <div className="m-auto max-w-sm px-6 text-center">
              <p className="font-display text-lg font-semibold text-charcoal">Pick a chat</p>
              <p className="mt-1 text-sm text-muted">
                {threads.filter((x) => x.active && x.lastDirection === "inbound").length
                  ? `${threads.filter((x) => x.active && x.lastDirection === "inbound").length} chats are waiting for your reply. Use “Needs reply” on the left.`
                  : "Nobody is waiting on a reply right now."}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
