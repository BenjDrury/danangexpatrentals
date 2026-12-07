"use client";

import { useState, useTransition } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { Button, inputClass } from "@/components/ui";
import { turnOnReminders } from "./reminder-actions";

export type ReminderView = {
  /** Where reminders go; null while they are off. */
  email: string | null;
  suggestedEmail: string;
  /** Admins see what partners get, but cannot turn it on. */
  disabled: boolean;
};

export function ReminderForm({
  email,
  suggestedEmail,
  disabled,
  onSaved,
  onCancel,
}: ReminderView & { onSaved: () => void; onCancel?: () => void }) {
  const { t, locale } = useLocale();
  const [value, setValue] = useState(email ?? suggestedEmail);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (disabled) return;
        setError(null);
        start(async () => {
          const result = await turnOnReminders(value, locale);
          if (result.error) setError(result.error);
          else onSaved();
        });
      }}
      className="space-y-2 text-sm"
    >
      <label className="block">
        <span className="font-medium text-charcoal">{t("reminders.emailLabel")}</span>
        <input
          type="email"
          required
          autoFocus={Boolean(onCancel)}
          autoComplete="email"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={inputClass}
        />
      </label>
      <p className="text-xs text-muted">{t("reminders.hint")}</p>
      {disabled ? (
        <p className="rounded-quieter bg-admin-soft px-3 py-2 text-xs font-medium text-admin-deep">
          {t("reminders.adminOnlyView")}
        </p>
      ) : null}
      {error ? (
        <p className="text-coral-deep" role="alert">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="sm" disabled={disabled || pending}>
          {email ? t("reminders.update") : t("reminders.save")}
        </Button>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="text-muted">
            {t("reminders.cancel")}
          </button>
        ) : null}
      </div>
    </form>
  );
}
