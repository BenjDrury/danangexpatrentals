"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchInput } from "@/components/SearchInput";
import { timeAgo } from "@/lib/format";
import type { InboxThread } from "@/lib/data/inbox";
import { customerStatusLabel, realtorStatusLabel } from "@/lib/pipeline";

type Item = Omit<InboxThread, "messages"> & { count: number };

/** One colour per pipeline state, so a chat's status reads at a glance. */
const STATUS_STYLE: Record<string, string> = {
  // leads
  open: "bg-ocean/10 text-ocean",
  waiting_realtor: "bg-amber-100 text-amber-800",
  closed: "bg-emerald-100 text-emerald-800",
  // realtors
  active: "bg-ocean/10 text-ocean",
  waiting_reply: "bg-amber-100 text-amber-800",
  login_offered: "bg-violet-100 text-violet-800",
  logged_in: "bg-emerald-100 text-emerald-800",
  // both
  lost: "bg-line/70 text-muted line-through",
};

function StatusPill({ t }: { t: Item }) {
  const status = t.status ?? (t.kind === "lead" ? "open" : "active");
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_STYLE[status] ?? "bg-line/60 text-muted"}`}>
      {t.kind === "lead" ? customerStatusLabel(status) : realtorStatusLabel(status)}
    </span>
  );
}

export function ThreadList({ threads, activeKey }: { threads: Item[]; activeKey: string | null }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "partner" | "lead">("all");
  const [activeOnly, setActiveOnly] = useState(true);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter(
      (t) =>
        (filter === "all" || t.kind === filter) &&
        (!activeOnly || t.active || t.key === activeKey) &&
        (!q || [t.title, t.phone, t.email, t.lastPreview].filter(Boolean).join(" ").toLowerCase().includes(q))
    );
  }, [threads, query, filter, activeOnly, activeKey]);
  const hidden = threads.filter((t) => !t.active).length;

  return (
    <div className="flex flex-col gap-3 lg:h-full">
      <SearchInput value={query} onChange={setQuery} placeholder="Search chats…" />
      <div className="flex gap-1.5 text-xs">
        {(["all", "partner", "lead"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1 font-medium transition ${
              filter === f ? "border-ocean bg-ocean/10 text-ocean" : "border-line text-muted hover:text-charcoal"
            }`}
          >
            {f === "all" ? "All" : f === "partner" ? "Realtors" : "Leads"}
          </button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-muted">
          <input type="checkbox" checked={activeOnly} onChange={(e) => setActiveOnly(e.target.checked)} />
          Active only{hidden ? ` (${hidden} hidden)` : ""}
        </label>
      </div>
      {shown.length === 0 ? (
        <p className="surface px-4 py-8 text-center text-sm text-muted">No chats yet.</p>
      ) : (
        <ul className="surface max-h-[70vh] divide-y lg:max-h-none lg:min-h-0 lg:flex-1 divide-line/70 overflow-y-auto">
          {shown.map((t) => (
            <li key={t.key}>
              <Link
                href={`/inbox?t=${encodeURIComponent(t.key)}`}
                className={`block px-4 py-3 transition hover:bg-ocean/5 ${t.key === activeKey ? "bg-ocean/10" : ""}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className={`truncate text-sm font-semibold ${t.active ? "text-charcoal" : "text-muted"}`}>{t.title}</p>
                  <div className="flex shrink-0 items-center gap-2">
                    <StatusPill t={t} />
                    <span className="text-[11px] text-muted">{timeAgo(t.lastAt)}</span>
                  </div>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {t.lastDirection === "outbound" ? "You: " : t.lastDirection === "internal" ? "Note: " : ""}
                  {t.lastPreview}
                </p>
                <p className="mt-1 text-[11px] text-muted/80">
                  {t.kind === "lead" ? "Lead" : "Realtor"} · {t.channels.join(", ")} · {t.count}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
