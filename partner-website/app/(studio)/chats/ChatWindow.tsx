"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import {
  alreadyIn, CHAT_MAX, chatDay, chatLayout, chatParts, chatTime, findContact, type ChatLang, type ChatMessage, type ChatTranslateError,
} from "types";
import { ListingImage } from "@/components/ListingImage";
import type { ChatErrorCode, OpenChat } from "@/lib/data/chats";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useChatUpdates } from "@/lib/use-chat-updates";
import { useChatWindow, useDraft, useOutbox, type Outgoing } from "@/lib/use-chat-window";
import { sendChatMessage, translateChatMessage } from "./actions";
import { LeadStatusSelect } from "@/components/LeadStatusSelect";
import { CalendarIcon, ViewingBar, ViewingCard, ViewingForm } from "./Viewing";

export function ChatWindow({
  chat: initial,
  homes,
  readOnly,
  onRead,
}: {
  chat: OpenChat;
  homes: { id: string; title: string }[];
  readOnly: boolean;
  onRead: () => void;
}) {
  const { t, locale } = useLocale();
  const vi = locale === "vi";
  const [chat, setChat] = useState(initial);
  const { box, text, setText } = useDraft(initial.id);
  const [homeId, setHomeId] = useState("");
  const [planning, setPlanning] = useState(false);
  const askedTitle = [...chat.messages].reverse().find((m) => m.request && m.home?.live)?.home?.title;
  /** The contact detail in the text, which cannot be sent. */
  const [found, setFound] = useState<string | null>(null);
  const homeTitle = (id: string | null) => homes.find((h) => h.id === id)?.title;

  // Loading a chat marks it as read, so only while someone looks at it.
  const langNow = useRef(locale);
  langNow.current = locale;
  const refresh = useCallback(
    async (done?: () => void) => {
      const res = document.visibilityState === "visible" ? await fetch(`/api/chats/${initial.id}?lang=${locale}`, { cache: "no-store" }).catch(() => null) : null;
      const data = res?.ok ? ((await res.json().catch(() => null)) as { chat: OpenChat } | null) : null;
      // The language was switched while this loaded: its translations do not belong here any more.
      if (data && langNow.current === locale) {
        setChat(data.chat);
        onRead();
      }
      done?.();
    },
    [initial.id, onRead, locale],
  );
  const reload = useCallback(() => void refresh(), [refresh]);
  useChatUpdates([initial.topic], reload);
  useEffect(reload, [reload]);

  const { outbox, add, drop } = useOutbox<ChatErrorCode>(
    (m) => sendChatMessage(chat.id, m.body, m.homeId).catch(() => ({ error: "failed" as const })),
    refresh,
  );
  const { frame, list, content, below, toEnd, onScroll } = useChatWindow(chat.messages.at(-1)?.id);

  function send() {
    if (!text.trim() && !homeId) return;
    // The server refuses these too. Here they hear it before the message leaves the box.
    const contact = findContact(text);
    if (contact) return setFound(contact);
    add(text, homeId || null);
    setText("");
    setHomeId("");
    toEnd();
    box.current?.focus();
  }

  function onKey(e: KeyboardEvent) {
    // Enter sends with a real keyboard. On a phone it makes a new line, and Vietnamese input uses it to pick a word.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) {
      e.preventDefault();
      send();
    }
  }

  function edit(m: Outgoing<ChatErrorCode>) {
    drop(m.id);
    setText(text.trim() ? `${m.body}\n${text}` : m.body);
    setHomeId(m.homeId ?? homeId);
    box.current?.focus();
  }

  return (
    <section
      ref={frame}
      className="fixed inset-x-0 top-0 z-[60] flex h-dvh flex-col overflow-hidden bg-white lg:static lg:z-auto lg:h-[calc(100dvh-10rem)] lg:min-h-[26rem] lg:rounded-lg lg:border lg:border-line/80"
    >
      <header className="flex items-center gap-2.5 border-b border-line px-3 py-2.5 lg:px-4">
        <Link
          href="/chats"
          className="-ml-1 flex size-10 shrink-0 items-center justify-center rounded-full text-ocean transition hover:bg-sand lg:hidden"
          aria-label={t("chats.back")}
        >
          <Icon d="M15 5l-7 7 7 7" />
        </Link>
        <div className="min-w-0 flex-1 py-0.5">
          <h2 className="truncate font-display text-base font-semibold leading-tight text-charcoal">
            {chat.lead ? (
              <Link href={`/contacts/${chat.lead.id}`} className="hover:text-ocean">
                {chat.lead.name}
              </Link>
            ) : (
              t("chats.renter")
            )}
          </h2>
          <p className="truncate text-xs text-muted">{chat.lookingFor && chat.lookingFor !== chat.lead?.name ? chat.lookingFor : t("chats.renter")}</p>
        </div>
        {chat.lead ? <LeadStatusSelect contactId={chat.lead.id} status={chat.lead.status} disabled={readOnly} onSaved={onRead} /> : null}
      </header>

      <ViewingBar messages={chat.messages} />
      <div className="relative min-h-0 flex-1">
        <div ref={list} onScroll={onScroll} className="ph-no-capture h-full overflow-y-auto overscroll-contain bg-foam/60 px-3 lg:px-4" role="log" aria-live="polite">
          <div ref={content} className="flex min-h-full flex-col justify-end py-4">
            <p className="mx-auto mb-2 max-w-sm text-center text-xs leading-relaxed text-muted">
              {t("chats.rule")}
            </p>
            {chat.messages.length ? (
              chatLayout(chat.messages).map(({ message, newDay, first, last }) => (
                <div key={`${message.id}-${locale}`}>
                  {newDay ? <p className="py-3 text-center text-xs font-medium text-muted">{chatDay(message.createdAt, vi)}</p> : null}
                  <Message
                    message={message}
                    lang={locale}
                    first={first}
                    last={last}
                    viewing={message.viewing ? <ViewingCard message={{ ...message, viewing: message.viewing }} readOnly={readOnly} onDone={refresh} /> : null}
                  />
                </div>
              ))
            ) : outbox.length ? null : (
              <p className="py-8 text-center text-sm text-muted">{t("chats.first")}</p>
            )}
            {outbox.map((m) => (
              <div key={m.id} className="mt-2 flex flex-col items-end">
                <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md px-3.5 py-2 text-[15px] leading-snug [overflow-wrap:anywhere] sm:max-w-[75%] ${m.error ? "border border-coral bg-coral-soft text-charcoal" : "bg-ocean/80 text-white"}`}>
                  {[m.body, homeTitle(m.homeId)].filter(Boolean).join("\n")}
                </p>
                {m.error ? (
                  <p role="alert" className="mt-1 max-w-[85%] text-right text-xs font-medium text-coral-deep">
                    {t(`chats.error.${m.error}`, { found: "" })}{" "}
                    <button type="button" onClick={() => edit(m)} className="py-1 font-semibold underline underline-offset-2">
                      {t("chats.editAgain")}
                    </button>
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] text-muted">{t("chats.sending")}</p>
                )}
              </div>
            ))}
          </div>
        </div>
        {below ? (
          <button type="button" onClick={toEnd} className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-white shadow-lg">
            {t("chats.newBelow")} ↓
          </button>
        ) : null}
      </div>

      {readOnly || chat.stopped || chat.waiting ? (
        <p className="border-t border-line/70 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-sm text-muted">{t(readOnly ? "chats.readOnly" : chat.stopped ? "chats.error.stopped" : "chats.error.wait")}</p>
      ) : planning ? (
        <ViewingForm
          chatId={chat.id}
          homes={homes}
          homeId={homes.find((h) => h.title === askedTitle)?.id ?? (homes.length === 1 ? homes[0].id : "")}
          onClose={() => setPlanning(false)}
          onSent={async () => {
            setPlanning(false);
            toEnd();
            await refresh();
          }}
        />
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="border-t border-line/70 bg-white px-3 pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-2.5 lg:px-4"
        >
          {found ? (
            <p role="alert" className="mb-2 rounded-xl bg-coral-soft px-3 py-2 text-sm text-coral-deep">
              {t("chats.error.contact", { found })}
            </p>
          ) : null}
          {homeId ? (
            <p className="mb-2 flex items-center gap-2 rounded-xl border border-line bg-foam py-1 pl-3 pr-1 text-sm text-charcoal">
              <span className="min-w-0 flex-1 truncate">{homeTitle(homeId)}</span>
              <button type="button" onClick={() => setHomeId("")} aria-label={t("chats.removeHome")} className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-sand hover:text-charcoal">
                <Icon d="M7 7l10 10M17 7L7 17" />
              </button>
            </p>
          ) : null}
          <div className="flex items-end gap-1.5">
            {homes.length ? (
              <button type="button" onClick={() => setPlanning(true)} aria-label={t("viewing.suggest")} title={t("viewing.suggest")} className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-ocean transition hover:bg-sand">
                <CalendarIcon />
              </button>
            ) : null}
            {homes.length ? (
              <label className="relative flex h-11 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-ocean transition hover:bg-sand focus-within:ring-2 focus-within:ring-ocean/30" title={t("chats.addHome")}>
                <Icon d="M3.5 11.5L12 4.5l8.5 7M6 9.8V19.5h12V9.8M10 19.5v-5h4v5" />
                <select
                  value={homeId}
                  onChange={(e) => {
                    setHomeId(e.target.value);
                    box.current?.focus();
                  }}
                  aria-label={t("chats.addHome")}
                  className="absolute inset-0 cursor-pointer appearance-none text-base opacity-0"
                >
                  <option value="">{t("chats.addHome")}</option>
                  {homes.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.title}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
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
              aria-label={t("chats.placeholder")}
              placeholder={t("chats.placeholder")}
              className="ph-no-capture min-h-11 min-w-0 flex-1 resize-none rounded-[1.375rem] border border-line bg-foam px-4 py-2.5 text-base leading-snug text-charcoal placeholder:text-muted/70 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15 lg:text-sm lg:leading-normal"
            />
            <button
              type="submit"
              disabled={!text.trim() && !homeId}
              // Keeps the keyboard open on a phone.
              onPointerDown={(e) => e.preventDefault()}
              aria-label={t("chats.send")}
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ocean text-white transition hover:bg-ocean-deep disabled:bg-line disabled:text-muted"
            >
              <Icon d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
            </button>
          </div>
        </form>
      )}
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

function Message({ message: m, lang, first, last, viewing }: { message: ChatMessage; lang: ChatLang; first: boolean; last: boolean; viewing: ReactNode }) {
  const { t } = useLocale();
  const mine = m.sender === "realtor";
  const translation = useTranslation(m, lang);
  const wishes = m.request ? [m.request.budget, m.request.moveDate, m.request.stay].filter(Boolean).join(" · ") : "";
  const home = m.home;
  const card = home ? (
    <>
      <span className="relative block size-16 shrink-0 overflow-hidden rounded-lg bg-sand">
        <ListingImage src={home.image} alt="" fill sizes="64px" className={`object-cover ${home.live ? "" : "grayscale"}`} />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm font-semibold leading-snug text-charcoal">{home.title}</span>
        <span className="mt-0.5 block text-xs text-muted">{home.live ? home.price : t("chats.notListed")}</span>
      </span>
    </>
  ) : null;
  const cardClass = `flex items-center gap-2.5 rounded-xl bg-white p-1.5 pr-3 text-left ${mine ? "" : "border border-line"}`;
  const canTranslate = !mine && !!m.body && !m.viewing && !translation.text && !translation.same && !alreadyIn(m.body, lang);

  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"} ${first ? "mt-2" : "mt-0.5"}`}>
      <div className={`max-w-[85%] space-y-1.5 rounded-2xl px-3.5 py-2 text-[15px] leading-snug sm:max-w-[75%] ${last ? (mine ? "rounded-br-md" : "rounded-bl-md") : ""} ${mine ? "bg-ocean text-white" : "border border-line bg-white text-charcoal"}`}>
        {m.request ? <p className="font-semibold">{t("chats.asked")}</p> : null}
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
          <p lang={lang} className="whitespace-pre-wrap border-t border-line pt-1.5 text-ocean-deep [overflow-wrap:anywhere]">
            {translation.text}
          </p>
        ) : null}
        {home?.href ? (
          <a href={home.href} target="_blank" rel="noopener noreferrer" className={`${cardClass} -mx-1.5 transition hover:opacity-90`}>
            {card}
          </a>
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
              {t(translation.busy ? "chats.translating" : "chats.translate")}
            </button>
          ) : null}
          {translation.text ? <span>{t("chats.translated")}</span> : null}
          {translation.same ? <span>{t("chats.sameLanguage")}</span> : null}
          {translation.error ? <span role="alert" className="font-medium text-coral-deep">{t(`chats.translateError.${translation.error}`)}</span> : null}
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
    const result = await translateChatMessage(m.id, lang).catch(() => ({ text: undefined, error: "failed" as const }));
    if (result.text) setMade(result.text);
    else setError(result.error ?? "failed");
    setBusy(false);
  }
  return { text: same ? null : text, same, error, busy, ask };
}
