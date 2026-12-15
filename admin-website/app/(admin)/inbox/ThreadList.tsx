"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SearchInput } from "@/components/SearchInput";
import { timeAgo } from "@/lib/format";
import type { InboxThread } from "@/lib/data/inbox";
import { customerStatusLabel, realtorStatusLabel } from "@/lib/pipeline";

type Item = Omit<InboxThread, "messages"> & { count: number };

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
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-charcoal">{t.title}</p>
                  <span className="shrink-0 text-[11px] text-muted">{timeAgo(t.lastAt)}</span>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">
                  {t.lastDirection === "outbound" ? "You: " : t.lastDirection === "internal" ? "Note: " : ""}
                  {t.lastPreview}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-[11px] text-muted/80">
                  <span>
                    {t.kind === "lead" ? "Lead" : "Realtor"} · {t.channels.join(", ")} · {t.count}
                  </span>
                  {(t.kind === "lead" ? t.status !== "open" : t.status !== "active") ? (
                    <span
                      className={`rounded-full px-1.5 py-px font-medium ${
                        t.active ? "bg-ocean/10 text-ocean" : "bg-line/60 text-muted"
                      }`}
                    >
                      {t.kind === "lead" ? customerStatusLabel(t.status) : realtorStatusLabel(t.status)}
                    </span>
                  ) : null}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
