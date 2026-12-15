"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchInput } from "@/components/SearchInput";
import { timeAgo } from "@/lib/format";
import type { InboxThread } from "@/lib/data/inbox";
import { Avatar, StatusText } from "./ui";

type Item = Omit<InboxThread, "messages"> & { count: number };
type Kind = "all" | "lead" | "partner";

/** They wrote last and we have not answered: the chats that need us. */
const needsReply = (t: Item) => t.active && t.lastDirection === "inbound";

export function ThreadList({ threads, activeKey }: { threads: Item[]; activeKey: string | null }) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<Kind>("all");
  const [replyOnly, setReplyOnly] = useState(false);
  const [showClosed, setShowClosed] = useState(false);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter((t) => {
      if (kind !== "all" && t.kind !== kind) return false;
      if (q) return [t.title, t.phone, t.email, t.lastPreview].filter(Boolean).join(" ").toLowerCase().includes(q);
      if (replyOnly) return needsReply(t);
      return showClosed || t.active;
    });
  }, [threads, query, kind, replyOnly, showClosed]);
  const waiting = threads.filter(needsReply).length;
  const closed = threads.filter((t) => !t.active && (kind === "all" || t.kind === kind)).length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="space-y-2 px-3 pb-2 pt-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search" />
        <div className="flex items-center gap-1 text-xs font-medium">
          {(["all", "lead", "partner"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-full px-2.5 py-1 transition ${kind === k ? "bg-charcoal text-white" : "text-muted hover:bg-sand/60 hover:text-charcoal"}`}
            >
              {k === "all" ? "All" : k === "lead" ? "Leads" : "Realtors"}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setReplyOnly((v) => !v)}
            className={`ml-auto rounded-full px-2.5 py-1 transition ${replyOnly ? "bg-ocean text-white" : "text-ocean hover:bg-ocean/10"}`}
            title="Chats where they wrote last"
          >
            Needs reply{waiting ? ` · ${waiting}` : ""}
          </button>
        </div>
      </div>

      <ul className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-2">
        {shown.map((t) => {
          const selected = t.key === activeKey;
          const unanswered = needsReply(t);
          return (
            <li key={t.key}>
              <Link
                href={`/inbox?t=${encodeURIComponent(t.key)}`}
                aria-current={selected ? "page" : undefined}
                className={`flex items-center gap-3 rounded-quieter px-2.5 py-2 transition ${selected ? "bg-white shadow-sm ring-1 ring-line" : "hover:bg-white/60"} ${
                  t.active ? "" : "opacity-55"
                }`}
              >
                <Avatar name={t.title} kind={t.kind} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <p className={`min-w-0 flex-1 truncate text-sm ${unanswered ? "font-semibold" : "font-medium"} text-charcoal`}>{t.title}</p>
                    <span className={`shrink-0 text-[11px] ${unanswered ? "font-semibold text-ocean" : "text-muted"}`}>{timeAgo(t.lastAt)}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <p className={`min-w-0 flex-1 truncate text-xs ${unanswered ? "text-charcoal" : "text-muted"}`}>
                      {t.lastDirection === "outbound" ? "You: " : ""}
                      {t.lastPreview}
                    </p>
                    <StatusText kind={t.kind} status={t.status} />
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
        {shown.length === 0 ? (
          <li className="px-6 py-10 text-center text-sm text-muted">
            {query ? `Nothing matches “${query}”.` : replyOnly ? "All caught up." : "No chats here."}
          </li>
        ) : null}
        {!query && !replyOnly && closed > 0 ? (
          <li className="px-3 pt-2">
            <button type="button" onClick={() => setShowClosed((v) => !v)} className="text-[11px] font-medium text-muted hover:text-charcoal">
              {showClosed ? "Hide closed and lost" : `Show ${closed} closed and lost`}
            </button>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
