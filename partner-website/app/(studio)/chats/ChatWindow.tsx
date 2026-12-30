"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { CHAT_MAX, chatParts, type ChatMessage, type ChatTranslateError } from "types";
import { ListingImage } from "@/components/ListingImage";
import { Button, inputClass } from "@/components/ui";
import type { ChatErrorCode, OpenChat } from "@/lib/data/chats";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { useChatUpdates } from "@/lib/use-chat-updates";
import { sendChatMessage, translateChatMessage } from "./actions";

type Problem = { code: ChatErrorCode; found?: string };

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
  const [chat, setChat] = useState(initial);
  const [text, setText] = useState("");
  const [homeId, setHomeId] = useState("");
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sending, setSending] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  // Loading a chat marks it as read, so only while someone looks at it.
  const langNow = useRef(locale);
  langNow.current = locale;
  const refresh = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    const res = await fetch(`/api/chats/${initial.id}?lang=${locale}`, { cache: "no-store" }).catch(() => null);
    const data = res?.ok ? ((await res.json().catch(() => null)) as { chat: OpenChat } | null) : null;
    // The language was switched while this loaded: its translations do not belong here any more.
    if (!data || langNow.current !== locale) return;
    setChat(data.chat);
    onRead();
  }, [initial.id, onRead, locale]);
  useChatUpdates([initial.topic], refresh);
  useEffect(() => void refresh(), [refresh]);

  const lastId = chat.messages.at(-1)?.id;
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [lastId]);

  async function send(e?: FormEvent) {
    e?.preventDefault();
    if (sending || (!text.trim() && !homeId)) return;
    setProblem(null);
    setSending(true);
    const result = await sendChatMessage(chat.id, text, homeId || null).catch(() => ({ error: "failed" as const, found: undefined }));
    if (result.error) setProblem({ code: result.error, found: result.found });
    else {
      setText("");
      setHomeId("");
      await refresh();
    }
    setSending(false);
  }

  function onKey(e: KeyboardEvent) {
    // Enter sends with a real keyboard. On a phone it makes a new line, and Vietnamese input uses it to pick a word.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) {
      e.preventDefault();
      void send();
    }
  }

  return (
    <section className="flex h-[calc(100dvh-9.5rem)] min-h-[24rem] flex-col overflow-hidden rounded-lg border border-line/80 bg-white lg:h-[calc(100dvh-10rem)]">
      <header className="flex items-start gap-3 border-b border-line/70 px-4 py-3">
        <Link href="/chats" className="-ml-1 px-1 text-lg leading-6 text-ocean lg:hidden" aria-label={t("chats.back")}>
          ←
        </Link>
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-charcoal">{t("chats.renter")}</h2>
          {chat.lookingFor ? <p className="line-clamp-2 break-words text-sm text-muted">{chat.lookingFor}</p> : null}
        </div>
      </header>

      <div ref={list} className="ph-no-capture flex-1 space-y-3 overflow-y-auto bg-foam/50 px-4 py-4" role="log" aria-live="polite">
        {chat.messages.length ? (
          chat.messages.map((m) => <Message key={`${m.id}-${locale}`} message={m} />)
        ) : (
          <p className="py-8 text-center text-sm text-muted">{t("chats.first")}</p>
        )}
      </div>

      {readOnly ? (
        <p className="border-t border-line/70 px-4 py-3 text-sm text-muted">{t("chats.readOnly")}</p>
      ) : chat.stopped ? (
        <p className="border-t border-line/70 px-4 py-3 text-sm text-muted">{t("chats.error.stopped")}</p>
      ) : (
        <form onSubmit={send} className="border-t border-line/70 px-4 py-3">
          {problem ? (
            <p role="alert" className="mb-2 rounded-md bg-coral-soft px-3 py-2 text-sm text-coral-deep">
              {t(`chats.error.${problem.code}`, { found: problem.found ?? "" })}
            </p>
          ) : null}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKey}
            rows={2}
            maxLength={CHAT_MAX}
            aria-label={t("chats.placeholder")}
            placeholder={t("chats.placeholder")}
            className={`${inputClass} ph-no-capture mt-0 resize-none text-base sm:text-sm`}
          />
          <div className="mt-2 flex items-center gap-2">
            {homes.length ? (
              <select
                value={homeId}
                onChange={(e) => setHomeId(e.target.value)}
                aria-label={t("chats.addHome")}
                className="min-w-0 flex-1 rounded-md border border-line bg-white px-2.5 py-2 text-sm text-charcoal"
              >
                <option value="">{t("chats.addHome")}</option>
                {homes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.title}
                  </option>
                ))}
              </select>
            ) : (
              <span className="flex-1" />
            )}
            <Button type="submit" loading={sending} disabled={!text.trim() && !homeId}>
              {t("chats.send")}
            </Button>
          </div>
          <p className="mt-2 text-xs text-muted">{t("chats.rule")}</p>
        </form>
      )}
    </section>
  );
}

function Message({ message: m }: { message: ChatMessage }) {
  const { t, locale } = useLocale();
  const mine = m.sender === "realtor";
  const time = new Date(m.createdAt).toLocaleString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh",
  });
  const wishes = m.request ? [m.request.budget, m.request.moveDate, m.request.stay].filter(Boolean).join(" · ") : "";
  const home = m.home;
  const card = home ? (
    <>
      <span className="relative block h-14 w-16 shrink-0 overflow-hidden rounded bg-sand">
        <ListingImage src={home.image} alt="" fill sizes="64px" className="object-cover" />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm font-semibold text-charcoal">{home.title}</span>
        <span className="block text-xs text-muted">{home.live ? home.price : t("chats.notListed")}</span>
      </span>
    </>
  ) : null;
  const cardClass = "mt-1.5 flex items-center gap-2.5 rounded-md border border-line bg-white p-2 text-left first:mt-0";

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm sm:max-w-[75%] ${mine ? "bg-ocean text-white" : "border border-line/80 bg-white text-charcoal"}`}>
        {m.request ? <p className="mb-1.5 font-semibold">{t("chats.asked")}</p> : null}
        {m.body ? (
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
        {m.body && !mine ? <Translation message={m} /> : null}
        {home?.href ? (
          <a href={home.href} target="_blank" rel="noopener noreferrer" className={`${cardClass} transition hover:border-ocean/50`}>
            {card}
          </a>
        ) : home ? (
          <div className={cardClass}>{card}</div>
        ) : null}
        {wishes ? <p className="mt-1.5 text-muted">{wishes}</p> : null}
        <p className={`mt-1 text-[11px] ${mine ? "text-white/75" : "text-muted"}`}>{time}</p>
      </div>
    </div>
  );
}

/** The translation into the language of the Studio, or the button to ask for it. Plain text only. */
function Translation({ message: m }: { message: ChatMessage }) {
  const { t, locale } = useLocale();
  const [made, setMade] = useState<string | null>(null);
  const [error, setError] = useState<ChatTranslateError | null>(null);
  const [busy, setBusy] = useState(false);
  const text = made ?? m.translation;
  const shown = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (made) shown.current?.scrollIntoView({ block: "nearest" });
  }, [made]);

  async function translate() {
    setBusy(true);
    setError(null);
    const result = await translateChatMessage(m.id, locale).catch(() => ({ text: undefined, error: "failed" as const }));
    if (result.text) setMade(result.text);
    else setError(result.error ?? "failed");
    setBusy(false);
  }

  if (text) {
    return (
      <div ref={shown} className="mt-1.5 border-t border-line/70 pt-1.5">
        <p className="text-[11px] text-muted">{t(text === m.body.trim() ? "chats.sameLanguage" : "chats.translated")}</p>
        {text === m.body.trim() ? null : <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</p>}
      </div>
    );
  }
  return (
    <div className="mt-1">
      <button type="button" onClick={translate} disabled={busy} className="py-1 text-xs font-semibold text-ocean underline underline-offset-2 disabled:no-underline disabled:opacity-60">
        {t(busy ? "chats.translating" : "chats.translate")}
      </button>
      {error ? <p role="alert" className="text-xs text-coral-deep">{t(`chats.translateError.${error}`)}</p> : null}
    </div>
  );
}
