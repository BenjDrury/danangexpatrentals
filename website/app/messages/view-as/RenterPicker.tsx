"use client";

import { useState } from "react";
import { chatWhen } from "types";
import { startViewAs } from "@/app/actions/view-as";
import { authInput } from "@/app/sign-in/AuthCard";
import type { RenterChoice } from "@/lib/renter/view-as";

const count = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** Admins pick the renter whose pages they want to see. English only, like the admin app. */
export function RenterPicker({ renters }: { renters: RenterChoice[] | null }) {
  const [search, setSearch] = useState("");
  const [chatsOnly, setChatsOnly] = useState(false);
  const shown = (renters ?? []).filter((r) => (!chatsOnly || r.chats > 0) && r.email.includes(search.trim().toLowerCase()));

  return (
    <div className="min-h-screen bg-foam pb-20 pt-28 sm:pt-32">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-charcoal">View as a renter</h1>
        <p className="mt-2 text-muted">
          Pick someone to see their messages and requests as they do. You can only look: nothing is sent, and their messages stay unread.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email"
            aria-label="Search by email"
            className={`${authInput} sm:max-w-sm`}
          />
          <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm font-medium text-charcoal">
            <input type="checkbox" checked={chatsOnly} onChange={(e) => setChatsOnly(e.target.checked)} className="size-4 accent-ocean" />
            Only with chats
          </label>
        </div>
        {renters === null ? (
          <p role="alert" className="mt-6 rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            The renters could not be loaded. Reload the page.
          </p>
        ) : shown.length === 0 ? (
          <p className="mt-6 text-muted">No renter found.</p>
        ) : (
          <form action={startViewAs} className="mt-5">
            <ul className="divide-y divide-line overflow-hidden rounded-soft border border-line bg-white">
              {shown.map((r) => (
                <li key={r.email}>
                  <button type="submit" name="email" value={r.email} className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-sand/60">
                    <span className="min-w-0 flex-1">
                      <span className="ph-no-capture block truncate font-semibold text-charcoal">{r.email}</span>
                      <span className="block text-sm text-muted">
                        {[count(r.requests, "request"), count(r.chats, "chat"), r.unread ? `${r.unread} unread` : null].filter(Boolean).join(" · ")}
                      </span>
                    </span>
                    <span className="shrink-0 text-xs text-muted">{chatWhen(r.lastAt, false)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </form>
        )}
      </div>
    </div>
  );
}
