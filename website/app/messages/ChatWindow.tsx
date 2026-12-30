"use client";

import Image from "next/image";
import Link from "@/components/Link";
import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { CHAT_MAX, chatParts, findContact, isChatLang, type ChatLang, type ChatMessage, type ChatTranslateError } from "types";
import { sendMyChatMessage, stopMyChat, translateMyChatMessage, type ChatSendError } from "@/app/actions/chat";
import { useChatUpdates } from "@/app/hooks/useChatUpdates";
import { useLang, usePick } from "@/components/useLang";
import { capture } from "@/lib/analytics";
import { LANGS, langInfo } from "@/lib/i18n";
import type { RenterChat } from "@/lib/renter/chats";
import { RealtorPhoto } from "./Messages";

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

export function ChatWindow({ chat, onChange }: { chat: RenterChat; onChange: () => void }) {
  const t = usePick();
  const [messages, setMessages] = useState<ChatMessage[] | null>(null);
  const [lang, setLang] = useChatLang();
  const [text, setText] = useState("");
  const [error, setError] = useState<ChatSendError | null>(null);
  /** The contact detail we ask about before sending. */
  const [found, setFound] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  // Loading a chat marks it as read, so only while someone looks at it.
  const langNow = useRef(lang);
  langNow.current = lang;
  const refresh = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    const res = await fetch(`/api/chats/${chat.id}?lang=${lang}`, { cache: "no-store" }).catch(() => null);
    const data = res?.ok ? ((await res.json().catch(() => null)) as { messages: ChatMessage[] } | null) : null;
    // Another language was picked while this loaded: its translations do not belong here any more.
    if (!data?.messages || langNow.current !== lang) return;
    setMessages(data.messages);
    onChange();
  }, [chat.id, onChange, lang]);
  useChatUpdates([chat.topic], refresh);
  useEffect(() => void refresh(), [refresh]);

  const lastId = messages?.at(-1)?.id;
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [lastId]);

  async function send(anyway: boolean) {
    if (busy || !text.trim()) return;
    const contact = chat.knowsContact ? null : findContact(text);
    if (contact && !anyway) {
      capture("renter_chat_contact_warned");
      return setFound(contact);
    }
    setFound(null);
    setError(null);
    setBusy(true);
    const result = await sendMyChatMessage(chat.id, text).catch(() => ({ error: "failed" as const }));
    if (result.error) setError(result.error);
    else {
      capture("renter_chat_message_sent", { message_length: text.trim().length, shared_contact: !!contact });
      setText("");
      await refresh();
    }
    setBusy(false);
  }

  function onKey(e: KeyboardEvent) {
    // Enter sends with a real keyboard. On a phone it makes a new line.
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia("(pointer: fine)").matches) {
      e.preventDefault();
      void send(false);
    }
  }

  async function toggleStop() {
    setBusy(true);
    const result = await stopMyChat(chat.id, !chat.stopped).catch(() => ({ ok: false }));
    if (result.ok) {
      capture("renter_chat_stopped", { stopped: !chat.stopped });
      onChange();
    } else setError("failed");
    setBusy(false);
  }

  return (
    <section className="flex h-[calc(100dvh-6.5rem)] min-h-[24rem] flex-col overflow-hidden rounded-soft border border-line bg-white lg:h-[calc(100dvh-15rem)]">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-4 py-3">
        <Link href="/messages" prefetch={false} className="-ml-1 p-1 text-xl leading-none text-ocean lg:hidden" aria-label={t("All messages", "Tất cả tin nhắn")}>
          ←
        </Link>
        <RealtorPhoto chat={chat} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-base font-semibold text-charcoal">{chat.company}</h1>
          <p className="text-xs text-muted">{t("Realtor", "Môi giới")}</p>
        </div>
        <label className="order-last flex basis-full items-center gap-1.5 whitespace-nowrap text-xs text-muted sm:order-none sm:basis-auto">
          {t("Translate to", "Dịch sang")}
          <select
            value={lang}
            onChange={(e) => isChatLang(e.target.value) && setLang(e.target.value)}
            className="min-w-0 rounded border border-line bg-white py-0.5 pl-1 pr-1 text-xs font-medium text-charcoal"
          >
            {LANGS.map((l) => (
              <option key={l.lang} value={l.lang}>
                {l.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={toggleStop} disabled={busy} className="shrink-0 py-1 text-xs font-medium text-muted underline underline-offset-2 transition hover:text-charcoal disabled:opacity-60">
          {chat.stopped ? t("Allow messages", "Cho phép nhắn tin") : t("Stop messages", "Dừng nhận tin")}
        </button>
      </header>

      <div ref={list} className="ph-no-capture flex-1 space-y-3 overflow-y-auto bg-foam/60 px-4 py-4" role="log" aria-live="polite">
        {messages ? (
          messages.map((m) => <Message key={`${m.id}-${lang}`} message={m} translateTo={lang} />)
        ) : (
          <p className="py-8 text-center text-sm text-muted">{t("Loading…", "Đang tải…")}</p>
        )}
      </div>

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          void send(false);
        }}
        className="border-t border-line px-4 py-3"
      >
        {chat.stopped ? (
          <p className="mb-2 text-sm text-muted">
            {t("This realtor can't write to you. If you send a message, they can answer again.", "Môi giới này không thể nhắn cho bạn. Nếu bạn gửi tin nhắn, họ có thể trả lời lại.")}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="mb-2 rounded-quieter bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
            {t(...ERRORS[error])}
          </p>
        ) : null}
        {found ? (
          <div role="alert" className="mb-2 rounded-quieter border border-ocean/30 bg-ocean/5 px-3 py-3 text-sm text-charcoal">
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
              <button type="button" onClick={() => setFound(null)} className="rounded-quieter bg-ocean px-3.5 py-2 font-semibold text-white transition hover:bg-ocean-deep">
                {t("Change my message", "Sửa tin nhắn")}
              </button>
              <button type="button" onClick={() => void send(true)} className="rounded-quieter border border-line bg-white px-3.5 py-2 font-semibold text-charcoal transition hover:bg-sand">
                {t("Send it", "Vẫn gửi")}
              </button>
            </div>
          </div>
        ) : null}
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setFound(null);
            }}
            onKeyDown={onKey}
            rows={2}
            maxLength={CHAT_MAX}
            aria-label={t("Write a message", "Viết tin nhắn")}
            placeholder={t("Write a message, or paste a link to a home on this site", "Viết tin nhắn, hoặc dán liên kết của một căn nhà trên trang này")}
            className="ph-no-capture min-w-0 flex-1 resize-none rounded-quieter border border-line bg-foam px-3 py-2 text-base text-charcoal placeholder:text-muted/70 focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/15"
          />
          <button type="submit" disabled={busy || !text.trim()} className="shrink-0 rounded-quieter bg-ocean px-5 py-3 text-sm font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60">
            {t("Send", "Gửi")}
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          {chat.knowsContact
            ? t("This realtor got your contact details with your request.", "Môi giới này đã nhận thông tin liên hệ của bạn cùng với yêu cầu.")
            : t("The realtor sees your messages here, and your number or email only if you send them.", "Môi giới xem được tin nhắn của bạn tại đây, và chỉ có số điện thoại hoặc email nếu bạn gửi.")}
        </p>
      </form>
    </section>
  );
}

function Message({ message: m, translateTo }: { message: ChatMessage; translateTo: ChatLang }) {
  const t = usePick();
  const lang = useLang();
  const mine = m.sender === "renter";
  const time = new Date(m.createdAt).toLocaleString(lang === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh",
  });
  const wishes = m.request ? [m.request.budget, m.request.moveDate, m.request.stay].filter(Boolean).join(" · ") : "";
  const home = m.home;
  const card = home ? (
    <>
      <span className="relative block h-14 w-16 shrink-0 overflow-hidden rounded bg-sand">
        {home.image ? <Image src={home.image} alt="" fill sizes="64px" className={`object-cover ${home.live ? "" : "grayscale"}`} /> : null}
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm font-semibold text-charcoal">{home.title}</span>
        <span className="block text-xs text-muted">{home.live ? home.price : t("No longer listed", "Không còn được đăng")}</span>
      </span>
    </>
  ) : null;
  const cardClass = "mt-1.5 flex items-center gap-2.5 rounded-quieter border border-line bg-white p-2 text-left";

  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px] sm:max-w-[75%] ${mine ? "bg-ocean text-white" : "border border-line bg-white text-charcoal"}`}>
        {m.request ? <p className="font-semibold">{t("Is this home still free?", "Căn này còn trống không?")}</p> : null}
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
        {m.body && !mine ? <Translation message={m} lang={translateTo} /> : null}
        {home?.href ? (
          <Link href={home.href} target="_blank" className={`${cardClass} transition hover:border-ocean/50`}>
            {card}
          </Link>
        ) : home ? (
          <div className={cardClass}>{card}</div>
        ) : null}
        {wishes ? <p className={`mt-1.5 text-sm ${mine ? "text-white/85" : "text-muted"}`}>{wishes}</p> : null}
        <p className={`mt-1 text-[11px] ${mine ? "text-white/75" : "text-muted"}`}>{time}</p>
      </div>
    </div>
  );
}

/** The translation, or the button to ask for it. Plain text only. */
function Translation({ message: m, lang }: { message: ChatMessage; lang: ChatLang }) {
  const t = usePick();
  const [made, setMade] = useState<string | null>(null);
  const [error, setError] = useState<ChatTranslateError | null>(null);
  const [busy, setBusy] = useState(false);
  const text = made ?? m.translation;
  const shown = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (made) shown.current?.scrollIntoView({ block: "nearest" });
  }, [made]);
  const name = langInfo(lang).name;

  async function translate() {
    setBusy(true);
    setError(null);
    const result = await translateMyChatMessage(m.id, lang).catch(() => ({ text: undefined, error: "failed" as const }));
    capture("renter_chat_message_translated", { lang, ok: !!result.text });
    if (result.text) setMade(result.text);
    else setError(result.error ?? "failed");
    setBusy(false);
  }

  if (text) {
    const same = text === m.body.trim();
    return (
      <div ref={shown} className="mt-1.5 border-t border-line pt-1.5">
        <p className="text-[11px] text-muted">
          {same ? t(`This message is already in ${name}`, `Tin nhắn này đã là ${name}`) : t("Translated automatically", "Bản dịch tự động")}
        </p>
        {same ? null : <p lang={langInfo(lang).code} className="whitespace-pre-wrap [overflow-wrap:anywhere]">{text}</p>}
      </div>
    );
  }
  return (
    <div className="mt-1">
      <button type="button" onClick={translate} disabled={busy} className="py-1 text-xs font-semibold text-ocean underline underline-offset-2 disabled:no-underline disabled:opacity-60">
        {busy ? t("Translating…", "Đang dịch…") : t(`Translate to ${name}`, `Dịch sang ${name}`)}
      </button>
      {error ? <p role="alert" className="text-xs font-medium text-red-800">{t(...TRANSLATE_ERRORS[error])}</p> : null}
    </div>
  );
}
