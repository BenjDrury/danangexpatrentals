"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { sendStudioFeedback, type FeedbackResult } from "@/app/(studio)/feedback-actions";
import { Button } from "@/components/ui";
import { capture } from "@/lib/analytics";
import { recentConsoleLog } from "@/lib/console-log";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

const ERRORS: Record<NonNullable<FeedbackResult["error"]>, MessageKey> = {
  empty: "feedback.error.empty",
  signed_out: "feedback.error.signedOut",
  too_many: "feedback.error.tooMany",
  failed: "feedback.error.failed",
};

const THANKS_MS = 4500;

/** On every studio page except an open chat, where it would cover the send button: write what works or not. */
export function FeedbackButton() {
  const { t, locale } = useLocale();
  const [view, setView] = useState<"closed" | "form" | "thanks">("closed");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const inChat = usePathname().startsWith("/chats/");

  // On a phone it opens from the menu, as a floating button would lie on top of the page's own buttons.
  useEffect(() => {
    const open = () => {
      capture("partner_feedback_opened");
      setError(null);
      setView("form");
    };
    window.addEventListener("open-feedback", open);
    return () => window.removeEventListener("open-feedback", open);
  }, []);

  useEffect(() => {
    if (view !== "thanks") return;
    const timer = window.setTimeout(() => setView("closed"), THANKS_MS);
    return () => window.clearTimeout(timer);
  }, [view]);

  useEffect(() => {
    if (view === "closed") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setView("closed");
      openerRef.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [view]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (sending || !message.trim()) return;
    setSending(true);
    setError(null);
    try {
      const result = await sendStudioFeedback({
        message,
        pagePath: window.location.pathname + window.location.search,
        locale,
        userAgent: navigator.userAgent,
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        consoleLogs: recentConsoleLog(),
      });
      if (result.error) return setError(ERRORS[result.error]);
      setMessage("");
      setView("thanks");
    } catch {
      setError("feedback.error.failed");
    } finally {
      setSending(false);
    }
  }

  if (inChat) return null;
  return (
    <div className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex flex-col items-end gap-3 lg:bottom-4 print:hidden">
      {view === "form" ? (
        <section
          role="dialog"
          aria-labelledby="feedback-title"
          className="animate-fade-up max-h-[calc(100dvh-9.5rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-line bg-white p-5 shadow-2xl lg:max-h-[calc(100dvh-6rem)]"
        >
          <form onSubmit={onSubmit} className="space-y-3">
            <div>
              <h2 id="feedback-title" className="font-display text-lg font-semibold text-charcoal">
                {t("feedback.title")}
              </h2>
              <p className="mt-1 text-sm text-muted">{t("feedback.body")}</p>
            </div>
            <textarea
              autoFocus
              aria-labelledby="feedback-title"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              maxLength={4000}
              placeholder={t("feedback.placeholder")}
              className="block w-full resize-y rounded-quieter border border-line bg-foam/60 px-3 py-2.5 text-base text-charcoal outline-none transition focus:border-ocean focus:ring-2 focus:ring-ocean/20 sm:text-sm"
            />
            <p className="text-xs text-muted">{t("feedback.includes")}</p>
            {error ? (
              <p className="text-sm text-coral-deep" role="alert">
                {t(error)}
              </p>
            ) : null}
            <Button type="submit" size="sm" loading={sending} disabled={!message.trim()}>
              {t("feedback.send")}
            </Button>
          </form>
        </section>
      ) : null}

      {view === "thanks" ? (
        <section
          role="status"
          className="animate-fade-up w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-line bg-white p-5 text-center shadow-2xl"
        >
          <div className="relative mx-auto h-24 w-full" aria-hidden>
            <svg viewBox="0 0 24 24" className="feedback-plane absolute left-1/2 top-1/2 -ml-5 -mt-5 h-10 w-10 fill-ocean">
              <path d="M2.5 11.2 21 3l-5.2 18-4.3-7.3L21 3l-11.3 9.3z" />
            </svg>
            <svg viewBox="0 0 64 64" className="feedback-check absolute left-1/2 top-1/2 -ml-10 -mt-10 h-20 w-20">
              <circle cx="32" cy="32" r="28" className="fill-palm-soft" />
              <circle cx="32" cy="32" r="28" pathLength={1} fill="none" strokeWidth={3} className="feedback-draw stroke-palm" />
              <path d="M20 33l8.5 8.5L45 24" pathLength={1} fill="none" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" className="feedback-draw feedback-draw-late stroke-palm" />
            </svg>
          </div>
          <p className="mt-2 font-display text-lg font-semibold text-charcoal">{t("feedback.thanksTitle")}</p>
          <p className="mt-1 text-sm text-muted">{t("feedback.thanksBody")}</p>
        </section>
      ) : null}

      <button
        ref={openerRef}
        type="button"
        aria-expanded={view === "form"}
        onClick={() => {
          setError(null);
          if (view === "form") return setView("closed");
          capture("partner_feedback_opened");
          setView("form");
        }}
        className={`flex items-center gap-2 rounded-full bg-ocean px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-ocean-deep ${view === "form" ? "" : "max-lg:hidden"}`}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {view === "form" ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M20 4H4a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h3v4l5-4h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1z" />}
        </svg>
        {view === "form" ? t("feedback.close") : t("feedback.open")}
      </button>
    </div>
  );
}
