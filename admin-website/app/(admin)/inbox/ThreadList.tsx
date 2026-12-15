"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchInput } from "@/components/SearchInput";
import { timeAgo } from "@/lib/format";
import type { InboxThread } from "@/lib/data/inbox";
import { Avatar, StatusPill } from "./ui";

type Item = Omit<InboxThread, "messages"> & { count: number };
type Kind = "all" | "lead" | "partner";
type View = "active" | "reply" | "all";

/** They wrote last and we have not answered: the chats that need us. */
const needsReply = (t: Item) => t.active && t.lastDirection === "inbound";

export function ThreadList({ threads, activeKey }: { threads: Item[]; activeKey: string | null }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [view, setView] = useState<View>("active");

  const inView = (t: Item) => (view === "all" ? true : view === "reply" ? needsReply(t) : t.active);
  const count = (k: Kind) => threads.filter((t) => (k === "all" || t.kind === k) && inView(t)).length;

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter(
      (t) =>
        (kind === "all" || t.kind === kind) &&
        (q ? true : inView(t)) &&
        (!q || [t.title, t.phone, t.email, t.lastPreview].filter(Boolean).join(" ").toLowerCase().includes(q))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [threads, query, kind, view]);

  const views: { v: View; label: string; n: number }[] = [
    { v: "active", label: "Active", n: threads.filter((t) => t.active).length },
    { v: "reply", label: "Needs reply", n: threads.filter(needsReply).length },
    { v: "all", label: "All", n: threads.length },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-2.5 border-b border-line/70 p-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search name, phone, email, message…" />
        <div className="flex rounded-quieter bg-sand/60 p-0.5 text-xs font-medium">
          {(["all", "lead", "partner"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`flex-1 rounded-[0.4rem] px-2 py-1.5 transition ${
                kind === k ? "bg-white text-charcoal shadow-sm" : "text-muted hover:text-charcoal"
              }`}
            >
              {k === "all" ? "All" : k === "lead" ? "Leads" : "Realtors"}
              <span className="ml-1 text-muted">{count(k)}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-1.5 text-[11px] font-medium">
          {views.map(({ v, label, n }) => (
            <button
              key={v}
              type="button"
              onClick={() => setView(v)}
              className={`rounded-full border px-2.5 py-1 transition ${
                view === v ? "border-ocean bg-ocean text-white" : "border-line bg-white/70 text-muted hover:text-charcoal"
              }`}
            >
              {label} {n ? <span className={view === v ? "text-white/80" : "text-muted/80"}>{n}</span> : null}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-muted">
          {query ? `Nothing matches “${query}”.` : view === "reply" ? "All caught up. Nobody is waiting on you." : "No chats here."}
        </p>
      ) : (
        <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-1.5">
          {shown.map((t) => {
            const selected = t.key === activeKey;
            const unanswered = needsReply(t);
            return (
              <li key={t.key}>
                <Link
                  href={`/inbox?t=${encodeURIComponent(t.key)}`}
                  aria-current={selected ? "page" : undefined}
                  className={`flex gap-3 rounded-quieter px-2.5 py-2.5 transition ${
                    selected ? "bg-ocean/10 ring-1 ring-ocean/20" : "hover:bg-sand/50"
                  } ${t.active ? "" : "opacity-60"}`}
                >
                  <Avatar name={t.title} kind={t.kind} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className={`truncate text-sm ${unanswered ? "font-semibold text-charcoal" : "font-medium text-charcoal"}`}>{t.title}</p>
                      <span className={`shrink-0 text-[11px] ${unanswered ? "font-semibold text-ocean" : "text-muted"}`}>{timeAgo(t.lastAt)}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <p className={`min-w-0 flex-1 truncate text-xs ${unanswered ? "text-charcoal" : "text-muted"}`}>
                        {t.lastDirection === "outbound" ? "You: " : t.lastDirection === "internal" ? "Note: " : ""}
                        {t.lastPreview}
                      </p>
                      {unanswered ? <span className="size-2 shrink-0 rounded-full bg-ocean" title="Needs a reply" /> : null}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <StatusPill kind={t.kind} status={t.status} />
                      <span className="truncate text-[10px] text-muted/80">
                        {t.kind === "lead" ? "Lead" : "Realtor"} · {t.channels.filter((c) => c !== "note").join(", ")}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
