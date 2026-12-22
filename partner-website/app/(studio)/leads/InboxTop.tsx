"use client";

import { useEffect, useState, useTransition } from "react";
import { saveEmailSettings } from "@/app/(studio)/email-settings-actions";
import { EmailSettingsCard } from "@/components/EmailSettingsCard";
import { Button, PageHeader, inputClass } from "@/components/ui";
import { EMAIL_KEYS, rememberNo, saidNoRecently, type AskKey } from "@/lib/email-ask";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/** Which questions to show: first where to send emails, then one per email that is off. */
function questionsFor(s: EmailSettings): AskKey[] {
  if (!s.email && EMAIL_KEYS.some((key) => s[key])) return ["address"];
  return EMAIL_KEYS.filter((key) => s[key] === false);
}

/** Inbox heading. Email settings sit behind the icon; only what is missing is asked about here. */
export function InboxTop({ emails, readOnly }: { emails: EmailSettings; readOnly: boolean }) {
  const { t, locale } = useLocale();
  const [current, setCurrent] = useState(emails);
  const [open, setOpen] = useState(false);
  /** Null until this browser's earlier answers are read. */
  const [asks, setAsks] = useState<AskKey[] | null>(null);
  const [turnedOn, setTurnedOn] = useState(false);

  useEffect(() => {
    setAsks(readOnly ? [] : questionsFor(current).filter((key) => !saidNoRecently(key)));
  }, [current, readOnly]);

  async function yes(key: AskKey, email: string): Promise<string | undefined> {
    const next = { ...current, email, ...(key === "address" ? {} : { [key]: true }) };
    const result = await saveEmailSettings(next, locale, "inbox");
    if (result.error) return result.error;
    setCurrent(next);
    setTurnedOn(true);
  }

  return (
    <div className="space-y-4">
      {/* Not in PageHeader's actions: those wrap below the title on a phone. */}
      <div className="flex items-start justify-between gap-3">
        <PageHeader title={t("leads.title")} subtitle={t("leads.subtitle")} />
        <button
          type="button"
          aria-expanded={open}
          aria-label={t("emails.settings")}
          title={t("emails.settings")}
          onClick={() => setOpen((v) => !v)}
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border transition ${
            open ? "border-ocean/40 bg-ocean/10 text-ocean" : "border-line bg-white text-muted hover:text-ocean"
          }`}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.1 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.1a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
          </svg>
        </button>
      </div>

      {open ? (
        <EmailSettingsCard settings={current} readOnly={readOnly} source="inbox" onSaved={setCurrent} />
      ) : (
        <>
          {turnedOn ? (
            <p className="text-sm font-medium text-palm" role="status">
              {t("emails.on", { email: current.email })}
            </p>
          ) : null}
          {(asks ?? []).map((key) => (
            <EmailQuestion
              key={key}
              ask={key}
              email={current.email}
              onYes={(email) => yes(key, email)}
              onNo={() => {
                rememberNo(key);
                setAsks((prev) => (prev ?? []).filter((k) => k !== key));
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}

function EmailQuestion({
  ask,
  email,
  onYes,
  onNo,
}: {
  ask: AskKey;
  email: string;
  onYes: (email: string) => Promise<string | undefined>;
  onNo: () => void;
}) {
  const { t } = useLocale();
  const [address, setAddress] = useState(email);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-lg border-2 border-ocean/30 bg-white px-4 py-3"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const problem = await onYes(email || address);
          if (problem) setError(problem);
        });
      }}
    >
      <div className="min-w-[14rem] flex-1">
        <p className="text-sm font-semibold text-charcoal">{t(`emails.ask.${ask}`)}</p>
        <p className="text-xs text-muted">{t(`emails.ask.${ask}Hint`)}</p>
        {email ? null : (
          <input
            type="email"
            required
            autoComplete="email"
            aria-label={t("emails.address")}
            className={`${inputClass} max-w-sm`}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="name@example.com"
          />
        )}
        {error ? <p className="mt-1 text-sm text-coral-deep" role="alert">{error}</p> : null}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onNo} className="px-3 py-2 text-sm font-medium text-muted hover:text-charcoal">
          {t("emails.ask.no")}
        </button>
        <Button type="submit" size="sm" loading={pending}>
          {t(ask === "address" ? "leads.save" : "emails.ask.yes")}
        </Button>
      </div>
    </form>
  );
}
