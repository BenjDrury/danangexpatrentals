"use client";

import Image from "next/image";
import Link from "@/components/Link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  alreadyIn, CHAT_MAX, chatDay, chatLayout, chatParts, chatTime, findContact, isChatLang,
  type ChatLang, type ChatMessage, type ChatTranslateError,
} from "types";
import { sendMyChatMessage, stopMyChat, translateMyChatMessage, type ChatSendError } from "@/app/actions/chat";
import { useChatUpdates } from "@/app/hooks/useChatUpdates";
import { useChatWindow, useDraft, useOutbox, type Outgoing } from "@/app/hooks/useChatWindow";
import { useLang, usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";
import { LANGS, langInfo } from "@/lib/i18n";
import type { RenterChat } from "@/lib/renter/chats";
import { RealtorPhoto } from "./Messages";
import { ViewingBar, ViewingCard } from "./Viewing";

const ERRORS: Record<ChatSendError, [en: string, vi: string]> = {
  empty: ["Write a message first.", "Hãy viết tin nhắn trước."],
  long: ["This message is too long. Use up to 2,000 characters.", "Tin nhắn quá dài. Tối đa 2.000 ký tự."],
  busy: ["You have sent many messages. Wait a few minutes.", "Bạn đã gửi nhiều tin nhắn. Hãy đợi vài phút."],
  gone: ["Your message was not sent. Reload the page and sign in again.", "Tin nhắn chưa được gửi. Hãy tải lại trang và đăng nhập lại."],
  failed: ["Your message was not sent. Try again.", "Tin nhắn chưa được gửi. Hãy thử lại."],
};

const TRANSLATE_ERRORS: Record<ChatTranslateError, [en: string, vi: string]> = {
  busy: ["This is being translated. Try again in a moment.", "Tin nhắn đang được dịch. Hãy thử lại sau giây lát."],
  limit: ["You can translate 100 messages a day. Try again tomorrow.", "Bạn có thể dịch 100 tin nhắn mỗi ngày. Hãy thử lại vào ngày mai."],
  gone: ["This message cannot be translated. Reload the page.", "Không thể dịch tin nhắn này. Hãy tải lại trang."],
  unavailable: ["Translation is not available right now.", "Hiện chưa thể dịch tin nhắn."],
  failed: ["This message could not be translated.", "Chưa dịch được tin nhắn này."],
};

const CHAT_LANG_KEY = "chat-translate-lang";

/** The language to translate into: what they picked before, else their browser's, else the page's. */
function useChatLang(): [ChatLang, (lang: ChatLang) => void] {
  const page = useLang();
  const [picked, setPicked] = useState<ChatLang | null>(null);
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(CHAT_LANG_KEY);
    } catch {
      // Storage is blocked: the browser's language is used.
    }
    const own = navigator.language.slice(0, 2).toLowerCase();
    if (isChatLang(saved)) setPicked(saved);
    else if (page === "en" && isChatLang(own)) setPicked(own);
  }, [page]);
  return [
    picked ?? page,
    (lang) => {
      setPicked(lang);
      try {
        localStorage.setItem(CHAT_LANG_KEY, lang);
      } catch {
        // Only remembered until the page closes.
      }
    },
  ];
}

/** `viewOnly`: an admin looks at it as this renter. Everything shows, and nothing that writes can be pressed. */
export function ChatWindow({ chat, onChange, viewOnly = false }: { chat: RenterChat; onChange: () => void; viewOnly?: boolean }) {
  const t = usePick();
  const vi = useLang() === "vi";
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [lang, setLang] = useChatLang();
  const { box, text, setText } = useDraft(chat.id);
  const [stopFailed, setStopFailed] = useState(false);
  /** The contact detail we ask about before sending. */
  const [found, setFound] = useState<string | null>(null);

  // Loading a chat marks it as read, so only while someone looks at it.
  const langNow = useRef(lang);
  langNow.current = lang;
  const refresh = useCallback(
    async (done?: () => void) => {
      const res = document.visibilityState === "visible" ? await fetch(`/api/chats/${chat.id}?lang=${lang}`, { cache: "no-store" }).catch(() => null) : null;
      const data = res?.ok ? ((await res.json().catch(() => null)) as { messages: ChatMessage[] } | null) : null;
      // Another language was picked while this loaded: its translations do not belong here any more.
      if (data?.messages && langNow.current === lang) {
        setMessages(data.messages);
        onChange();
      }
      done?.();
    },
    [chat.id, onChange, lang],
  );
  const reload = useCallback(() => void refresh(), [refresh]);
  useChatUpdates([chat.topic], reload);
  useEffect(reload, [reload]);

  const { outbox, add, drop } = useOutbox<ChatSendError>(
    (m) => sendMyChatMessage(chat.id, m.body).catch(() => ({ error: "failed" as const })),
    refresh,
  );
  const { frame, list, content, below, toEnd, onScroll } = useChatWindow(messages?.at(-1)?.id);

  function send(anyway: boolean) {
    if (!text.trim()) return;
    const contact = chat.knowsContact ? null : findContact(text);
    if (contact && !anyway) {
      capture("renter_chat_contact_warned");
      return setFound(contact);
    }
    capture("renter_chat_message_sent", { message_length: text.trim().length, shared_contact: !!contact });
    setFound(null);
    add(text);
    setText("");
    toEnd();
    box.current?.focus();
  }

  function onKey(e: KeyboardEvent) {
    // Enter sends with a real keyboard. On a phone it makes a new line.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) {
      e.preventDefault();
      send(false);
    }
  }

  async function toggleStop() {
    setStopFailed(false);
    const result = await stopMyChat(chat.id, !chat.stopped).catch(() => ({ ok: false }));
    if (result.ok) {
      capture("renter_chat_stopped", { stopped: !chat.stopped });
      onChange();
    } else setStopFailed(true);
  }

  function edit(m: Outgoing<ChatSendError>) {
    drop(m.id);
    setText(text.trim() ? `${m.body}\n${text}` : m.body);
    box.current?.focus();
  }

  return (
    <section
      ref={frame}
      className="fixed inset-x-0 top-0 z-[60] flex h-dvh flex-col overflow-hidden bg-white lg:static lg:z-auto lg:h-[calc(100dvh-15rem)] lg:min-h-[26rem] lg:rounded-soft lg:border lg:border-line"
    >
      <header className="flex items-center gap-2.5 border-b border-line px-3 py-2.5 lg:px-4">
        <Link
          href="/messages"
          prefetch={false}
          className="-ml-1 flex size-10 shrink-0 items-center justify-center rounded-full text-ocean transition hover:bg-sand lg:hidden"
          aria-label={t("All messages", "Tất cả tin nhắn")}
        >
          <Icon d="M15 5l-7 7 7 7" />
        </Link>
        <RealtorPhoto chat={chat} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-semibold leading-tight text-charcoal">{chat.company}</h1>
          <p className="text-xs text-muted">{t("Realtor", "Môi giới")}</p>
        </div>
        <label className="relative flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line px-3 text-xs font-medium text-charcoal transition hover:bg-sand focus-within:ring-2 focus-within:ring-ocean/30">
          <TranslateIcon />
          {langInfo(lang).name}
          <select
            value={lang}
            onChange={(e) => isChatLang(e.target.value) && setLang(e.target.value)}
            aria-label={t("Translate messages to", "Dịch tin nhắn sang")}
            className="absolute inset-0 cursor-pointer appearance-none text-base opacity-0"
          >
            {LANGS.map((l) => (
              <option key={l.lang} value={l.lang}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <fieldset disabled={viewOnly} className="contents">
          <Menu label={t("More", "Thêm")} item={chat.stopped ? t("Allow messages", "Cho phép nhắn tin") : t("Stop messages from this realtor", "Dừng nhận tin từ môi giới này")} onPick={toggleStop} />
        </fieldset>
      </header>

      <ViewingBar messages={messages ?? []} />
      <div className="relative min-h-0 flex-1">
        <div ref={list} onScroll={onScroll} className="ph-no-capture h-full overflow-y-auto overscroll-contain bg-foam/60 px-3 lg:px-4" role="log" aria-live="polite">
          <div ref={content} className="flex min-h-full flex-col justify-end py-4">
            <p className="mx-auto mb-2 max-w-sm text-center text-xs leading-relaxed text-muted">
              {chat.knowsContact
                ? t("This realtor got your contact details with your request.", "Môi giới này đã nhận thông tin liên hệ của bạn cùng với yêu cầu.")
                : t("The realtor sees your messages here, and your number or email only if you send them.", "Môi giới xem được tin nhắn của bạn tại đây, và chỉ có số điện thoại hoặc email nếu bạn gửi.")}
              {messages?.length && messages.every((m) => m.sender === "realtor")
                ? ` ${t("They can write again only if you answer.", "Họ chỉ có thể nhắn tiếp nếu bạn trả lời.")}`
                : null}
            </p>
            {messages ? (
              chatLayout(messages).map(({ message, newDay, first, last }) => (
                <div key={`${message.id}-${lang}`}>
                  {newDay ? <p className="py-3 text-center text-xs font-medium text-muted">{chatDay(message.createdAt, vi)}</p> : null}
                  <fieldset disabled={viewOnly} className="contents">
                    <Message
                      message={message}
                      lang={lang}
                      first={first}
                      last={last}
                      viewing={message.viewing ? <ViewingCard message={{ ...message, viewing: message.viewing }} onDone={refresh} onDecline={() => box.current?.focus()} /> : null}
                    />
                  </fieldset>
                </div>
              ))
            ) : (
              <Skeleton label={t("Loading…", "Đang tải…")} />
            )}
            {outbox.map((m) => (
              <div key={m.id} className="mt-2 flex flex-col items-end">
                <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md px-3.5 py-2 text-[15px] leading-snug [overflow-wrap:anywhere] sm:max-w-[75%] ${m.error ? "border border-red-300 bg-red-50 text-charcoal" : "bg-ocean/80 text-white"}`}>
                  {m.body}
                </p>
                {m.error ? (
                  <p role="alert" className="mt-1 max-w-[85%] text-right text-xs font-medium text-red-800">
                    {t(...ERRORS[m.error])}{" "}
                    <button type="button" onClick={() => edit(m)} className="py-1 font-semibold underline underline-offset-2">
                      {t("Edit and send again", "Sửa và gửi lại")}
                    </button>
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted">{t("Sending…", "Đang gửi…")}</p>
                )}
              </div>
            ))}
          </div>
        </div>
        {below ? (
          <button type="button" onClick={toEnd} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-white shadow-lg">
            {t("New message", "Tin nhắn mới")} ↓
          </button>
        ) : null}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(false);
        }}
        className="border-t border-line bg-white px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 lg:px-4"
      >
        {stopFailed ? (
          <p role="alert" className="mb-2 rounded-quieter bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
            {t("That did not work. Try again.", "Chưa thực hiện được. Hãy thử lại.")}
          </p>
        ) : null}
        {chat.stopped ? (
          <p className="mb-2 text-sm text-muted">
            {t("This realtor can't write to you. If you send a message, they can answer again.", "Môi giới này không thể nhắn cho bạn. Nếu bạn gửi tin nhắn, họ có thể trả lời lại.")}
          </p>
        ) : null}
        {found ? (
          <div role="alert" className="mb-2.5 rounded-2xl border border-ocean/30 bg-ocean/5 px-3.5 py-3 text-sm text-charcoal">
            <p className="font-semibold">
              {t("Share this with the realtor?", "Bạn muốn gửi thông tin này cho môi giới?")}{" "}
              <span className="ph-no-capture font-normal [overflow-wrap:anywhere]">“{found}”</span>
            </p>
            <p className="mt-1 text-muted">
              {t(
                "You can arrange everything in this chat, viewings too. The realtor gets your number or email only if you send it.",
                "Bạn có thể trao đổi mọi việc ngay tại đây, kể cả hẹn xem nhà. Môi giới chỉ có số điện thoại hoặc email của bạn nếu bạn gửi.",
              )}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setFound(null);
                  box.current?.focus();
                }}
                className="rounded-full bg-ocean px-4 py-2 font-semibold text-white transition hover:bg-ocean-deep"
              >
                {t("Change my message", "Sửa tin nhắn")}
              </button>
              <button type="button" onClick={() => send(true)} className="rounded-full border border-line bg-white px-4 py-2 font-semibold text-charcoal transition hover:bg-sand">
                {t("Send it", "Vẫn gửi")}
              </button>
            </div>
          </div>
        ) : null}
        <fieldset disabled={viewOnly} className="flex min-w-0 items-end gap-2">
          <textarea
            ref={box}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setFound(null);
            }}
            onKeyDown={onKey}
            rows={1}
            maxLength={CHAT_MAX}
            enterKeyHint="enter"
            aria-label={t("Write a message", "Viết tin nhắn")}
            placeholder={t("Write a message", "Viết tin nhắn")}
            className="ph-no-capture min-h-11 min-w-0 flex-1 resize-none rounded-[1.375rem] border border-line bg-foam px-4 py-2.5 text-base leading-snug text-charcoal placeholder:text-muted/70 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            // Keeps the keyboard open on a phone.
            onPointerDown={(e) => e.preventDefault()}
            aria-label={t("Send", "Gửi")}
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ocean text-white transition hover:bg-ocean-deep disabled:bg-line disabled:text-muted"
          >
            <Icon d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
          </button>
        </fieldset>
      </form>
    </section>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

function TranslateIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 text-ocean" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 6h9M8.5 4v2M11 6c-.8 3.6-3.3 6.2-6.5 7.5M6.5 9c1 2 2.8 3.6 5 4.5M12 20l4-9 4 9M13.4 17h5.2" />
    </svg>
  );
}

/** One action behind three dots, so nobody presses it by accident. */
function Menu({ label, item, onPick }: { label: string; item: string; onPick: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      className="relative shrink-0"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button type="button" aria-label={label} aria-expanded={open} onClick={() => setOpen(!open)} className="flex size-10 items-center justify-center rounded-full text-muted transition hover:bg-sand hover:text-charcoal">
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
          <circle cx="5" cy="12" r="1.8" />
          <circle cx="12" cy="12" r="1.8" />
          <circle cx="19" cy="12" r="1.8" />
        </svg>
      </button>
      {open ? (
        <button
          type="button"
          // Safari does not focus a pressed button, so the menu would close before the click counts.
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => {
            setOpen(false);
            onPick();
          }}
          className="absolute right-0 top-full z-10 mt-1 w-max max-w-[16rem] rounded-quieter border border-line bg-white px-4 py-3 text-left text-sm font-medium text-charcoal shadow-lg transition hover:bg-sand"
        >
          {item}
        </button>
      ) : null}
    </div>
  );
}

function Skeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="space-y-3 motion-safe:animate-pulse">
      <div className="h-10 w-3/5 rounded-2xl bg-line/60" />
      <div className="ml-auto h-10 w-1/2 rounded-2xl bg-ocean/15" />
      <div className="h-16 w-2/3 rounded-2xl bg-line/60" />
    </div>
  );
}

function Message({ message: m, lang, first, last, viewing }: { message: ChatMessage; lang: ChatLang; first: boolean; last: boolean; viewing: ReactNode }) {
  const t = usePick();
  const mine = m.sender === "renter";
  const translation = useTranslation(m, lang);
  const wishes = m.request ? [m.request.budget, m.request.moveDate, m.request.stay].filter(Boolean).join(" · ") : "";
  const home = m.home;
  const card = home ? (
    <>
      <span className="relative block size-16 shrink-0 overflow-hidden rounded-lg bg-sand">
        {home.image ? <Image src={home.image} alt="" fill sizes="64px" className={`object-cover ${home.live ? "" : "grayscale"}`} /> : null}
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm font-semibold leading-snug text-charcoal">{home.title}</span>
        <span className="mt-0.5 block text-xs text-muted">{home.live ? home.price : t("No longer listed", "Không còn được đăng")}</span>
      </span>
    </>
  ) : null;
  const cardClass = `flex items-center gap-2.5 rounded-xl bg-white p-1.5 pr-3 text-left ${mine ? "" : "border border-line"}`;
  const canTranslate = !mine && !!m.body && !m.viewing && !translation.text && !translation.same && !alreadyIn(m.body, lang);

  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"} ${first ? "mt-2" : "mt-0.5"}`}>
      <div className={`max-w-[85%] space-y-1.5 rounded-2xl px-3.5 py-2 text-[15px] leading-snug sm:max-w-[75%] ${last ? (mine ? "rounded-br-md" : "rounded-bl-md") : ""} ${mine ? "bg-ocean text-white" : "border border-line bg-white text-charcoal"}`}>
        {m.request ? <p className="font-semibold">{t("Is this home still free?", "Căn này còn trống không?")}</p> : null}
        {viewing}
        {m.body && !m.viewing ? (
          <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">
            {chatParts(m.body).map((p, i) =>
              p.href ? (
                <a key={i} href={p.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  {p.text}
                </a>
              ) : (
                p.text
              ),
            )}
          </p>
        ) : null}
        {translation.text ? (
          <p lang={langInfo(lang).code} className="whitespace-pre-wrap border-t border-line pt-1.5 text-ocean-deep [overflow-wrap:anywhere]">
            {translation.text}
          </p>
        ) : null}
        {home?.href ? (
          <Link href={home.href} target="_blank" className={`${cardClass} -mx-1.5 transition hover:opacity-90`}>
            {card}
          </Link>
        ) : home ? (
          <div className={`${cardClass} -mx-1.5`}>{card}</div>
        ) : null}
        {wishes ? <p className={`text-sm ${mine ? "text-white/85" : "text-muted"}`}>{wishes}</p> : null}
      </div>
      {last || canTranslate || translation.text || translation.same || translation.error ? (
        <p className="mb-0.5 mt-0.5 flex max-w-[85%] flex-wrap items-center gap-x-2 px-1 text-[11px] text-muted">
          {last ? <time dateTime={m.createdAt}>{chatTime(m.createdAt)}</time> : null}
          {canTranslate ? (
            <button type="button" onClick={translation.ask} disabled={translation.busy} className="py-1 text-xs font-semibold text-ocean hover:underline disabled:opacity-60">
              {translation.busy ? t("Translating…", "Đang dịch…") : t("Translate", "Dịch")}
            </button>
          ) : null}
          {translation.text ? <span>{t("Translated automatically", "Bản dịch tự động")}</span> : null}
          {translation.same ? <span>{t(`Already in ${langInfo(lang).name}`, `Đã là ${langInfo(lang).name}`)}</span> : null}
          {translation.error ? <span role="alert" className="font-medium text-red-800">{t(...TRANSLATE_ERRORS[translation.error])}</span> : null}
        </p>
      ) : null}
    </div>
  );
}

/** The translation of a message, saved or just made. It is shown as plain text only. */
function useTranslation(m: ChatMessage, lang: ChatLang) {
  const [made, setMade] = useState<string | null>(null);
  const [error, setError] = useState<ChatTranslateError | null>(null);
  const [busy, setBusy] = useState(false);
  const text = made ?? m.translation ?? null;
  const same = text !== null && text === m.body.trim();

  async function ask() {
    setBusy(true);
    setError(null);
    const result = await translateMyChatMessage(m.id, lang).catch(() => ({ text: undefined, error: "failed" as const }));
    capture("renter_chat_message_translated", { lang, ok: !!result.text });
    if (result.text) setMade(result.text);
    else setError(result.error ?? "failed");
    setBusy(false);
  }
  return { text: same ? null : text, same, error, busy, ask };
}
