"use client";

import { useEffect, useState, type ReactNode } from "react";

const KEY = "inbox:details";

/**
 * Conversation column plus a details sidebar. The sidebar sits beside the chat on wide screens and
 * slides over it on narrower ones; the choice to show or hide it is remembered.
 */
export function ChatLayout({
  header,
  actions,
  messages,
  composer,
  details,
}: {
  header: ReactNode;
  actions: ReactNode;
  messages: ReactNode;
  composer: ReactNode;
  details: ReactNode;
}) {
  // null = default (open on extra-wide screens, closed otherwise).
  const [open, setOpen] = useState<boolean | null>(null);
  useEffect(() => {
    const v = localStorage.getItem(KEY);
    if (v === "1" || v === "0") setOpen(v === "1");
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && window.innerWidth < 1280 && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const toggle = () => {
    const isOpen = open ?? window.innerWidth >= 1280;
    localStorage.setItem(KEY, isOpen ? "0" : "1");
    setOpen(!isOpen);
  };
  const shown = open === null ? "hidden xl:flex" : open ? "flex" : "hidden";

  return (
    <div className="relative flex h-full min-h-0 min-w-0 flex-1">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-line/70 bg-white/70 px-3 py-2.5 sm:px-4">
          <div className="min-w-0 flex-1">{header}</div>
          <div className="flex shrink-0 items-center gap-1.5">
            {actions}
            <button
              type="button"
              onClick={toggle}
              className="btn-secondary !px-2.5 !py-1.5 !text-xs"
              aria-label="Show or hide details"
              title="Details: status, listings, contact"
            >
              <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="3" y="3.5" width="14" height="13" rx="2" />
                <path d="M12.5 3.5v13" />
              </svg>
              <span className="ml-1.5 hidden sm:inline">Details</span>
            </button>
          </div>
        </div>
        {messages}
        {composer}
      </div>
      <aside
        className={`${shown} absolute inset-y-0 right-0 z-20 w-full max-w-sm flex-col border-l border-line/70 bg-foam shadow-xl xl:static xl:w-[21rem] xl:max-w-none xl:shadow-none`}
      >
        <div className="flex items-center justify-between border-b border-line/70 px-4 py-3 xl:hidden">
          <p className="text-sm font-semibold text-charcoal">Details</p>
          <button type="button" onClick={() => setOpen(false)} className="text-xl leading-none text-muted hover:text-charcoal" aria-label="Close details">
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{details}</div>
      </aside>
    </div>
  );
}
