"use client";

import { useState, useTransition } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Button, inputClass } from "@/components/ui";
import { turnOffReminders, turnOnReminders } from "./reminder-actions";

export type ReminderView = { email: string | null; suggestedEmail: string; disabled: boolean };

export function ReminderOptIn({ email, suggestedEmail, disabled }: ReminderView) {
  const { t, locale } = useLocale();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(email ?? suggestedEmail);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function run(action: () => Promise<{ error?: string }>) {
    setError(null);
    start(async () => {
      const result = await action();
      if (result.error) setError(result.error);
      else setEditing(false);
    });
  }

  const linkClass = "font-semibold text-ocean hover:text-ocean-deep disabled:opacity-50";

  if (disabled) {
    return (
      <div className="rounded-lg border border-admin/35 bg-admin-soft px-4 py-3 text-sm">
        <p className="text-[10px] font-bold uppercase tracking-wider text-admin-deep">{t("admin.badge")}</p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
          <span className="text-charcoal">{t("reminders.offer")}</span>
          <button type="button" disabled className="cursor-not-allowed font-semibold text-muted opacity-60">
            {t("reminders.turnOn")}
          </button>
        </div>
        <p className="mt-1 text-xs text-muted">{t("reminders.adminOnlyView")}</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-line/80 bg-white/70 px-4 py-3 text-sm">
      {editing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(() => turnOnReminders(value, locale));
          }}
          className="space-y-2"
        >
          <label className="block">
            <span className="font-medium text-charcoal">{t("reminders.emailLabel")}</span>
            <input
              type="email"
              required
              autoFocus
              autoComplete="email"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className={inputClass}
            />
          </label>
          <p className="text-xs text-muted">{t("reminders.hint")}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" size="sm" disabled={pending}>
              {t("reminders.save")}
            </Button>
            <button type="button" onClick={() => setEditing(false)} className="text-muted">
              {t("reminders.cancel")}
            </button>
          </div>
        </form>
      ) : email ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-charcoal">{t("reminders.on", { email })}</span>
          <span className="flex gap-4">
            <button type="button" onClick={() => setEditing(true)} className={linkClass}>
              {t("reminders.change")}
            </button>
            <button type="button" disabled={pending} onClick={() => run(turnOffReminders)} className={linkClass}>
              {t("reminders.off")}
            </button>
          </span>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-charcoal">{t("reminders.offer")}</span>
          <button type="button" onClick={() => setEditing(true)} className={linkClass}>
            {t("reminders.turnOn")}
          </button>
        </div>
      )}
      {error ? (
        <p className="mt-2 text-coral-deep" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
