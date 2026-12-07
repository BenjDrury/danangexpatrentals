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
      className="space-y-4 text-sm"
    >
      <label className="block space-y-1.5">
        <span className="font-medium text-charcoal">{t("reminders.emailLabel")}</span>
        <input
          type="email"
          required
          autoFocus={Boolean(onCancel)}
          autoComplete="email"
          placeholder="you@example.com"
          data-lpignore="true"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={inputClass}
        />
      </label>
      <p className="text-xs leading-relaxed text-muted">{t("reminders.hint")}</p>
      {disabled ? (
        <p className="text-xs font-semibold text-admin-deep">
          {t("reminders.adminOnlyView")}
        </p>
      ) : null}
      {error ? (
        <p className="text-coral-deep" role="alert">
          {error}
        </p>
      ) : null}
      {/* In the dialog the main button sits bottom right; in Settings it stays left. */}
      <div className={`flex items-center gap-3 ${onCancel ? "justify-end pt-1" : ""}`}>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="px-3 py-2 font-medium text-muted hover:text-charcoal">
            {t("reminders.cancel")}
          </button>
        ) : null}
        <Button type="submit" size="md" disabled={disabled || pending}>
          {email ? t("reminders.update") : t("reminders.save")}
        </Button>
      </div>
    </form>
  );
}
