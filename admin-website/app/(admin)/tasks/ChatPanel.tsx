"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { ChatWith, InboxMessage } from "@/lib/data/inbox";
import { ChatMessages } from "../inbox/ChatMessages";
import { ScrollToEnd } from "../inbox/ScrollToEnd";
import { loadChat } from "./actions";

type Chat = { messages: InboxMessage[]; key: string | null; error?: string };

/** A button that opens the logged chat with someone in a panel on the right, without leaving the page. */
export function ChatButton({ who, name, label }: { who: ChatWith; name: string; label: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [chat, setChat] = useState<Chat | null>(null);

  // Loaded on every opening, so a message sent a moment ago is there.
  async function open() {
    setChat(null);
    dialog.current?.showModal();
    try {
      setChat(await loadChat(who));
    } catch {
      setChat({ messages: [], key: null, error: "Could not load the messages. Close this and try again." });
    }
  }

  return (
    <>
      <button type="button" className="btn-secondary !px-3 !py-1.5 !text-xs" aria-haspopup="dialog" onClick={open}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-label={`Messages with ${name}`}
        className="chat-panel m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-foam p-0 text-charcoal shadow-2xl backdrop:bg-charcoal/40"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="flex h-full flex-col">
          <header className="flex items-center gap-3 border-b border-line bg-white px-4 py-3">
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-semibold">{name}</h2>
              <p className="text-xs text-muted">Logged messages</p>
            </div>
            {chat?.key ? (
              <Link className="shrink-0 text-xs font-medium text-ocean hover:underline" href={`/inbox?t=${encodeURIComponent(chat.key)}`}>
                Open in inbox
              </Link>
            ) : null}
            <button
              type="button"
              className="rounded-full p-1.5 text-muted transition hover:bg-sand hover:text-charcoal"
              aria-label="Close"
              onClick={() => dialog.current?.close()}
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <path d="m5 5 10 10M15 5 5 15" />
              </svg>
            </button>
          </header>
          <ScrollToEnd watch={String(chat?.messages.length ?? "loading")} className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-4">
            {chat?.messages.length ? (
              <ChatMessages messages={chat.messages} />
            ) : (
              <p className={`mt-10 text-center text-sm ${chat?.error ? "text-coral" : "text-muted"}`} role="status">
                {!chat ? "Loading messages…" : (chat.error ?? "Nothing logged with them yet.")}
              </p>
            )}
          </ScrollToEnd>
        </div>
      </dialog>
    </>
  );
}
