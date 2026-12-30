"use client";

import Image from "next/image";
import Link from "@/components/Link";
import { useCallback, useState } from "react";
import { chatWhen } from "types";
import { useChatUpdates } from "@/app/hooks/useChatUpdates";
import { RenterTabs } from "@/app/my-requests/RenterTabs";
import { useLang, usePick } from "@/components/useLang";
import type { RenterChat } from "@/lib/renter/chats";
import { ChatWindow } from "./ChatWindow";
import { ViewAsBar } from "./ViewAsBar";

/** The renter's chats, and the open one next to them. On a phone one at a time. `viewing`: an admin looks at this renter's pages. */
export function Messages({ chats: initial, openId, viewing, admin }: { chats: RenterChat[] | null; openId?: string; viewing?: string | null; admin?: boolean }) {
  const t = usePick();
  const [chats, setChats] = useState(initial);
  const open = chats?.find((c) => c.id === openId);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/chats", { cache: "no-store" }).catch(() => null);
    const data = res?.ok ? ((await res.json().catch(() => null)) as { chats: RenterChat[] } | null) : null;
    if (data?.chats) setChats(data.chats);
  }, []);
  // The open chat listens for itself and refreshes the list after it marked the messages as read.
  useChatUpdates((chats ?? []).filter((c) => c.id !== openId).map((c) => c.topic), refresh);

  return (
    <div className={`min-h-screen bg-foam ${open ? "pb-4 pt-20 lg:pb-10 lg:pt-32" : "pb-20 pt-28 sm:pt-32"}`}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className={open ? "hidden lg:block" : ""}>
          <RenterTabs active="messages" unread={(chats ?? []).reduce((n, c) => n + c.unread, 0)} />
        </div>
        {chats === null ? (
          <p role="alert" className="mt-8 rounded-quieter bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
            {t("Your messages could not be loaded. Reload the page.", "Chưa tải được tin nhắn của bạn. Hãy tải lại trang.")}
          </p>
        ) : chats.length === 0 ? (
          <div className="mt-8 rounded-soft border border-line bg-white p-6 text-muted">
            <p>
              {t(
                "Ask about a home whose agent has a partner account, and your chat with them starts here. Realtors with a home that fits your search can also write to you.",
                "Hãy hỏi về một căn nhà của môi giới có tài khoản đối tác, cuộc trò chuyện sẽ bắt đầu ở đây. Môi giới có nhà phù hợp với nhu cầu của bạn cũng có thể nhắn cho bạn.",
              )}
            </p>
            <Link href="/apartments" className="mt-3 inline-block font-semibold text-ocean transition hover:text-ocean-deep">
              {t("Browse apartments", "Xem căn hộ")} →
            </Link>
          </div>
        ) : (
          <div className="grid items-start gap-5 lg:mt-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
            <ul className={`divide-y divide-line overflow-hidden rounded-soft border border-line bg-white ${open ? "hidden lg:block" : "mt-6 lg:mt-0"}`}>
              {chats.map((c) => (
                <li key={c.id}>
                  <ChatRow chat={c} active={c.id === openId} />
                </li>
              ))}
            </ul>
            {open ? (
              <ChatWindow key={open.id} chat={open} onChange={refresh} viewOnly={!!viewing} />
            ) : (
              <p className="hidden rounded-soft border border-dashed border-line p-10 text-center text-muted lg:block">
                {t("Pick a chat to read it.", "Chọn một cuộc trò chuyện để đọc.")}
              </p>
            )}
          </div>
        )}
      </div>
      {viewing || admin ? <ViewAsBar email={viewing ?? null} /> : null}
    </div>
  );
}

export function RealtorPhoto({ chat }: { chat: Pick<RenterChat, "photo" | "company"> }) {
  return (
    <span className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ocean/10 text-sm font-semibold text-ocean-deep">
      {chat.photo ? <Image src={chat.photo} alt="" fill sizes="40px" className="object-cover" /> : chat.company.trim().charAt(0).toUpperCase()}
    </span>
  );
}

function ChatRow({ chat: c, active }: { chat: RenterChat; active: boolean }) {
  const t = usePick();
  const lang = useLang();
  return (
    <Link
      href={`/messages/${c.id}`}
      prefetch={false}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-3 px-4 py-3 transition ${active ? "bg-ocean/10" : "hover:bg-sand/60"}`}
    >
      <RealtorPhoto chat={c} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className={`truncate text-charcoal ${c.unread ? "font-bold" : "font-semibold"}`}>{c.company}</span>
          <span className="shrink-0 text-xs text-muted">{chatWhen(c.lastMessageAt, lang === "vi")}</span>
        </span>
        <span className="flex items-center justify-between gap-2">
          <span className={`ph-no-capture truncate text-sm ${c.unread ? "text-charcoal" : "text-muted"}`}>
            {c.lastSender === "renter" ? `${t("You", "Bạn")}: ` : ""}
            {c.lastIsRequest ? t("Is this home still free?", "Căn này còn trống không?") : c.lastText}
          </span>
          {c.unread ? (
            <span className="shrink-0 rounded-full bg-ocean px-2 text-xs font-bold leading-5 text-white" aria-label={t(`${c.unread} unread`, `${c.unread} tin chưa đọc`)}>
              {c.unread}
            </span>
          ) : null}
        </span>
      </span>
    </Link>
  );
}
