"use client";

import { useState, useTransition } from "react";
import { saveEmailSettings } from "@/app/(studio)/email-settings-actions";
import { Button, inputClass } from "@/components/ui";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";

type SwitchKey = "own" | "similar" | "tasks" | "onlyFitting";

const EMAILS: readonly { key: SwitchKey; label: MessageKey; hint: MessageKey }[] = [
  { key: "own", label: "emails.own", hint: "emails.ownHint" },
  { key: "similar", label: "emails.similar", hint: "emails.similarHint" },
  { key: "tasks", label: "emails.tasks", hint: "emails.tasksHint" },
];

function Switch({
  checked,
  disabled,
  label,
  hint,
  onChange,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  hint: string;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-2.5 text-left disabled:opacity-60"
    >
      <span>
        <span className="block text-sm font-semibold text-charcoal">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
      <span
        aria-hidden
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${checked ? "bg-palm" : "bg-charcoal/20"}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition motion-reduce:transition-none ${checked ? "translate-x-5" : ""}`}
        />
      </span>
    </button>
  );
}

/** One switch per email. The parent decides when changes are saved. */
export function EmailSwitches({
  value,
  disabled,
  onChange,
}: {
  value: EmailSettings;
  disabled?: boolean;
  onChange: (next: EmailSettings) => void;
}) {
  const { t } = useLocale();
  return (
    <div className="divide-y divide-line/70">
      {EMAILS.filter(({ key }) => value[key] !== null).map(({ key, label, hint }) => (
        <Switch
          key={key}
          checked={!!value[key]}
          disabled={disabled}
          label={t(label)}
          hint={t(hint)}
          onChange={(on) => onChange({ ...value, [key]: on })}
        />
      ))}
    </div>
  );
}

/** The switches with an address. Switches save on tap; the address has its own button. */
export function EmailSettingsCard({
  settings,
  readOnly,
  source,
}: {
  settings: EmailSettings;
  readOnly: boolean;
  source: "inbox" | "settings";
}) {
  const { t, locale } = useLocale();
  const [saved, setSaved] = useState(settings);
  const [value, setValue] = useState(settings);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  // In the inbox the address folds away once emails work, so requests stay near the top.
  const [showAddress, setShowAddress] = useState(source === "settings" || !settings.email);

  const anyOn = !!(saved.own || saved.similar || saved.tasks);
  const working = anyOn && !!saved.email;

  function save(next: EmailSettings) {
    setValue(next);
    setMessage(null);
    setError(null);
    start(async () => {
      const result = await saveEmailSettings(next, locale, source);
      if (result.error) {
        setError(result.error);
        // Keep the typed address, so it can be corrected.
        setValue({ ...saved, email: next.email });
        return;
      }
      setSaved(next);
      setMessage(t("emails.saved"));
    });
  }

  return (
    <section
      className={`rounded-lg border-2 bg-white p-4 sm:p-5 ${working ? "border-palm/30" : "border-coral/40"}`}
      aria-labelledby="emails-title"
    >
      <h2 id="emails-title" className="font-display text-lg font-semibold text-charcoal">
        {t("emails.title")}
      </h2>
      <p className={`mt-0.5 text-sm font-medium ${working ? "text-palm" : "text-coral-deep"}`}>
        {working ? t("emails.on", { email: saved.email }) : t(anyOn ? "emails.noAddress" : "emails.allOff")}
      </p>

      <div className="mt-2">
        <EmailSwitches value={value} disabled={readOnly || pending} onChange={save} />
      </div>

      {showAddress ? null : (
        <button
          type="button"
          className="mt-1 text-sm font-semibold text-ocean hover:underline"
          onClick={() => setShowAddress(true)}
        >
          {t("emails.more")}
        </button>
      )}
      <form
        hidden={!showAddress}
        className="mt-2 border-t border-line/70 pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          save(value);
        }}
      >
        <label className="block text-sm font-medium text-charcoal" htmlFor="emails-address">
          {t("emails.address")}
        </label>
        <div className="flex max-w-md items-end gap-2">
          <input
            id="emails-address"
            type="email"
            autoComplete="email"
            className={inputClass}
            value={value.email}
            disabled={readOnly}
            onChange={(e) => setValue({ ...value, email: e.target.value })}
            placeholder="name@example.com"
          />
          {value.email !== saved.email ? (
            <Button type="submit" size="sm" loading={pending} className="mb-0.5 shrink-0">
              {t("leads.save")}
            </Button>
          ) : null}
        </div>
        <label className="mt-3 flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={value.onlyFitting}
            disabled={readOnly || pending}
            onChange={(e) => save({ ...value, onlyFitting: e.target.checked })}
          />
          <span>
            {t("leadFit.onlyFitting")}
            <span className="block text-xs text-muted">{t("leadFit.onlyFittingHint")}</span>
          </span>
        </label>
      </form>
      {readOnly ? <p className="mt-2 text-xs font-semibold text-admin-deep">{t("reminders.adminOnlyView")}</p> : null}
      {message ? <p className="mt-2 text-sm text-palm" role="status">{message}</p> : null}
      {error ? <p className="mt-2 text-sm text-coral-deep" role="alert">{error}</p> : null}
    </section>
  );
}
