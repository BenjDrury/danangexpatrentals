"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import type { StudioFeedback } from "@/lib/data/studio-feedback";
import { fullDate, timeAgo } from "@/lib/format";
import { setFeedbackDone } from "./actions";

export function FeedbackCard({ item, studioUrl }: { item: StudioFeedback; studioUrl: string }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const who = item.company?.name ?? item.personName ?? "Admin, no company selected";
  // Written by the sender's browser: only ever link to a page of the studio.
  const path = /^\/(?!\/)/.test(item.pagePath) ? item.pagePath : "/";

  return (
    <li className="surface px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold text-charcoal">{who}</p>
          <p className="mt-0.5 text-xs text-muted">
            <span title={fullDate(item.createdAt)} suppressHydrationWarning>
              {timeAgo(item.createdAt)}
            </span>
            {" · "}
            <a className="break-all text-ocean hover:underline" href={`${studioUrl}${path}`} target="_blank" rel="noopener noreferrer">
              {item.pagePath}
            </a>
            {item.locale ? ` · ${item.locale.toUpperCase()}` : ""}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {item.company ? (
            <Link className="btn-secondary !px-3 !py-1.5 !text-xs" href={`/inbox?t=${encodeURIComponent(`c:${item.company.id}`)}`}>
              Open chat
            </Link>
          ) : null}
          <button
            type="button"
            className="btn-secondary !px-3 !py-1.5 !text-xs"
            disabled={pending}
            onClick={() => start(async () => setError((await setFeedbackDone(item.id, !item.doneAt)).error ?? null))}
          >
            {item.doneAt ? "Reopen" : "Mark done"}
          </button>
        </div>
      </div>
      <p className="mt-3 whitespace-pre-wrap break-words text-sm text-charcoal">{item.message}</p>
      <details className="mt-3 text-xs text-muted">
        <summary className="cursor-pointer font-medium">Technical details</summary>
        {item.device ? <p className="mt-2 break-words">{item.device}</p> : null}
        <pre className="mt-2 max-h-80 overflow-auto whitespace-pre-wrap break-words rounded-quieter bg-sand/50 p-3 text-[0.7rem] leading-relaxed text-charcoal">
          {item.consoleLogs ?? "The console was empty."}
        </pre>
      </details>
      {error ? <p className="mt-2 text-sm text-coral">{error}</p> : null}
    </li>
  );
}
