"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { chatWhen } from "types";
import { LeadStatusTag } from "@/components/LeadStatusSelect";
import type { ChatSummary, OpenChat } from "@/lib/data/chats";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useChatUpdates } from "@/lib/use-chat-updates";
import { ChatWindow } from "./ChatWindow";
import { ExampleInbox } from "./ExampleInbox";
import { MessagesTop } from "./MessagesTop";
import { NewChat, type ChatDraft } from "./NewChat";

/** The list of chats, and the open one next to it. On a phone one at a time. */
export function ChatsView({
  chats: initial,
  open,
  draft,
  homes = [],
  readOnly = false,
  children,
}: {
  chats: ChatSummary[];
  open?: OpenChat;
  /** A chat that starts with the first message about a home. */
  draft?: ChatDraft;
  homes?: { id: string; title: string }[];
  readOnly?: boolean;
  /** Shown above the list: requests from renters no chat reaches. */
  children?: ReactNode;
}) {
  const { t } = useLocale();
  const full = !!open || !!draft;
  const [chats, setChats] = useState(initial);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/chats", { cache: "no-store" }).catch(() => null);
    const data = res?.ok ? ((await res.json().catch(() => null)) as { chats: ChatSummary[] } | null) : null;
    if (!data) return;
    setChats(data.chats);
    // For the number in the menu.
    window.dispatchEvent(new CustomEvent("chats-unread", { detail: data.chats.reduce((n, c) => n + c.unread, 0) }));
  }, []);
  // The open chat listens for itself and refreshes the list after it marked the messages as read.
  useChatUpdates(chats.filter((c) => c.id !== open?.id).map((c) => c.topic), refresh);

  return (
    // The animation would keep an open chat from filling the screen of a phone.
    <div className={full ? "space-y-5" : "space-y-5 animate-fade-up"}>
      <div className={full ? "hidden lg:block" : ""}>
        <MessagesTop tab={draft ? "requests" : "chats"} />
      </div>
      {children}
      {!chats.length && !full ? <ExampleInbox /> : (
      <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className={full ? "hidden lg:block" : ""}>
          {chats.length ? (
            <ul className="divide-y divide-line/70 overflow-hidden rounded-lg border border-line/80 bg-white lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto">
              {chats.map((c) => (
                <li key={c.id}>
                  <ChatRow chat={c} active={c.id === open?.id} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="rounded-lg border border-line/80 bg-white p-4 text-sm text-muted">{t("chats.none")}</p>
          )}
        </div>
        {draft ? (
          <NewChat key={draft.personId} draft={draft} readOnly={readOnly} />
        ) : open ? (
          <ChatWindow key={open.id} chat={open} homes={homes} readOnly={readOnly} onRead={refresh} />
        ) : (
          <p className="hidden rounded-lg border border-dashed border-line p-8 text-center text-sm text-muted lg:block">
            {t("chats.pick")}
          </p>
        )}
      </div>
      )}
    </div>
  );
}

function ChatRow({ chat, active }: { chat: ChatSummary; active: boolean }) {
  const { t, locale } = useLocale();
  const day = chat.lastMessageAt ? chatWhen(chat.lastMessageAt, locale === "vi") : "";
  return (
    <Link
      href={`/chats/${chat.id}`}
      aria-current={active ? "page" : undefined}
      className={`block px-4 py-3 transition ${active ? "bg-ocean/10" : "hover:bg-sand/50"}`}
    >
      <span className="flex items-baseline justify-between gap-2">
        <span className={`truncate text-sm text-charcoal ${chat.unread ? "font-bold" : "font-semibold"}`}>
          {chat.lead?.name ?? chat.about ?? t("chats.renter")}
        </span>
        <span className="shrink-0 text-xs text-muted">{day}</span>
      </span>
      <span className="mt-0.5 flex items-center justify-between gap-2">
        <span className={`truncate text-sm ${chat.unread ? "text-charcoal" : "text-muted"}`}>
          {chat.lastIsRequest ? t("chats.askedShort") : `${chat.lastSender === "realtor" ? `${t("chats.you")}: ` : ""}${chat.lastText}`}
        </span>
        {chat.lead && !chat.unread ? <LeadStatusTag status={chat.lead.status} /> : null}
        {chat.unread ? (
          <span className="shrink-0 rounded-full bg-coral px-1.5 text-xs font-bold leading-5 text-white" aria-label={t("chats.unread", { count: chat.unread })}>
            {chat.unread}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
