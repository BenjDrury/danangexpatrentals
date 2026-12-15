import { ScrollToEnd } from "./ScrollToEnd";
import { SyncMailboxButton } from "./SyncMailboxButton";
import Link from "next/link";
import { getInboxThreads, type InboxMessage, type InboxThread } from "@/lib/data/inbox";
import { getCustomerShortlist, getListingOptions, getRealtorContext, type RealtorContext } from "@/lib/data/inbox-context";
import { isRealtorActive } from "@/lib/pipeline";
import { PipelineStatus } from "./PipelineStatus";
import { ShortlistPanel, type ShortlistRow } from "./ShortlistPanel";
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

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const inboxHref = (key: string, draft?: string) =>
  `/inbox?t=${encodeURIComponent(key)}${draft ? `&draft=${encodeURIComponent(draft)}` : ""}`;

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
  const [shortlist, listingOptions] = customerId
    ? await Promise.all([getCustomerShortlist(customerId), getListingOptions()])
    : [[], []];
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
  const openDemand = realtor?.listings.filter((l) => l.openCustomerIds.length > 0).length ?? 0;
  const waText = draft ? `?text=${encodeURIComponent(draft)}` : "";

  return (
    <div className="animate-fade-up flex flex-col lg:h-[calc(100dvh-4rem)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">Inbox</h1>
          <p className="mt-1 text-sm text-muted">All chats with realtors and leads.</p>
        </div>
        <SyncMailboxButton />
      </div>

      <div className="mt-4 grid gap-4 lg:min-h-0 lg:flex-1 lg:grid-cols-[22rem_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
        <div className={`lg:min-h-0 ${selected ? "hidden lg:block" : ""}`}>
          <ThreadList
            activeKey={selected?.key ?? null}
            threads={threads.map(({ messages, ...rest }) => ({ ...rest, count: messages.length }))}
          />
        </div>

        <div className={`surface flex h-[calc(100dvh-9rem)] min-h-[28rem] flex-col overflow-hidden lg:h-auto lg:min-h-0 ${selected ? "" : "hidden lg:flex"}`}>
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
                    <a className={`${draft ? "btn-primary" : "btn-secondary"} !px-3 !py-1.5 !text-xs`} href={`https://wa.me/${selected.phone}${waText}`} target="_blank" rel="noopener noreferrer">
                      {draft ? "Send in WhatsApp" : "WhatsApp"}
                    </a>
                  ) : null}
                  {selected.leadId ? (
                    <Link className="btn-secondary !px-3 !py-1.5 !text-xs" href={`/leads/${selected.leadId}`}>
                      Open lead
                    </Link>
                  ) : null}
                </div>
                <div className="flex w-full flex-wrap gap-x-4 gap-y-1">
                  {selected.customerId ? <PipelineStatus key={`c${selected.customerId}`} kind="customer" id={selected.customerId} value={selected.customerStatus ?? "open"} /> : null}
                  {selected.companyId ? <PipelineStatus key={`r${selected.companyId}`} kind="realtor" id={selected.companyId} value={realtor?.status ?? "active"} /> : null}
                  {realtor?.hasPlatformAccount ? <span className="self-center text-xs text-palm">Has a platform account</span> : null}
                </div>
              </div>
              {customerId ? (
                <details open className="max-h-[40%] shrink-0 overflow-y-auto border-b border-line/70 bg-sand/30 px-4 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-charcoal">
                    Listings they’re looking at ({shortlistRows.length})
                  </summary>
                  <div className="mt-2">
                    <ShortlistPanel key={customerId} customerId={customerId} items={shortlistRows} options={listingOptions} />
                  </div>
                </details>
              ) : null}
              {realtor ? (
                <details open={openDemand > 0} className="max-h-[40%] shrink-0 overflow-y-auto border-b border-line/70 bg-sand/30 px-4 py-2">
                  <summary className="cursor-pointer text-xs font-semibold text-charcoal">
                    Their listings ({realtor.listings.length}){openDemand ? ` · ${openDemand} with open requests` : ""}
                  </summary>
                  <ul className="mt-2 space-y-1.5">
                    {realtor.listings.slice(0, 100).map((l) => {
                      const hot = l.openCustomerIds.length > 0;
                      return (
                        <li
                          key={l.apartmentId}
                          className={`rounded-quieter border px-3 py-2 text-xs ${hot ? "border-amber-300 bg-amber-50" : "border-line/70 bg-white"}`}
                        >
                          <div className="flex items-center gap-2">
                            <a href={l.url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate font-medium text-charcoal hover:text-ocean">
                              {l.title}
                            </a>
                            <span className="shrink-0 text-muted">
                              {[l.priceDisplay, l.listingStatus === "draft" ? "draft" : null].filter(Boolean).join(" · ")}
                            </span>
                            {hot ? (
                              <span className="shrink-0 rounded-full bg-amber-200 px-2 py-0.5 font-semibold text-amber-900">
                                {l.openCustomerIds.length} open request{l.openCustomerIds.length === 1 ? "" : "s"}
                              </span>
                            ) : null}
                          </div>
                          {hot ? (
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {l.openCustomerIds.map((cid) => {
                                const ct = threadByCustomer.get(cid);
                                return ct ? (
                                  <Link key={cid} href={inboxHref(ct.key)} className="rounded-full border border-line bg-white px-2 py-0.5 text-ocean hover:border-ocean">
                                    {ct.title}
                                  </Link>
                                ) : null;
                              })}
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                    {realtor.listings.length === 0 ? <li className="text-xs text-muted">No listings.</li> : null}
                  </ul>
                </details>
              ) : null}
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
              <ThreadComposer key={`${selected.key}|${draft ?? ""}`} threadKey={selected.key} initialBody={draft ?? ""} />
            </>
          ) : (
            <p className="m-auto px-6 text-center text-sm text-muted">Pick a chat on the left.</p>
          )}
        </div>
      </div>
    </div>
  );
}
