"use client";

import { useState, useTransition } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { ReminderForm, type ReminderView } from "../../ReminderForm";
import { turnOffReminders } from "../../reminder-actions";

export function ReminderSettings({ reminder }: { reminder: ReminderView | null }) {
  const { t } = useLocale();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function turnOff() {
    setError(null);
    start(async () => {
      const result = await turnOffReminders();
      if (result.error) setError(result.error);
      else setMessage(t("reminders.turnedOff"));
    });
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-semibold text-charcoal">{t("settings.title")}</h1>
      </div>
      <section className="space-y-4 rounded-soft border border-line/70 bg-white/70 p-5 sm:p-6">
        <div>
          <h2 className="font-display text-xl font-semibold text-charcoal">{t("reminders.title")}</h2>
          <p className="mt-1 text-sm text-muted">
            {reminder?.email ? t("reminders.on", { email: reminder.email }) : t("reminders.offer")}
          </p>
        </div>
        {reminder ? (
          <div className="max-w-sm space-y-4">
            <ReminderForm
              // Starts over when reminders are switched on or off.
              key={reminder.email ?? "off"}
              {...reminder}
              onSaved={() => setMessage(t("reminders.saved"))}
            />
            {reminder.email ? (
              <button
                type="button"
                disabled={pending}
                onClick={turnOff}
                className="text-sm font-semibold text-coral-deep disabled:opacity-50"
              >
                {t("reminders.off")}
              </button>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-muted">{t("reminders.unavailable")}</p>
        )}
        {message ? <p className="text-sm text-palm" role="status">{message}</p> : null}
        {error ? <p className="text-sm text-coral-deep" role="alert">{error}</p> : null}
      </section>
    </div>
  );
}
