"use client";

import { useEffect, useState, useTransition } from "react";
import { setLeadStatus } from "@/app/(studio)/contacts/actions";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { LEAD_STATUSES, LEAD_STATUS_LABEL, LEAD_STATUS_TONE, type LeadStatus } from "@/lib/lead-status";

/** Where a lead stands. Saves on change. */
export function LeadStatusSelect({ contactId, status, disabled, onSaved }: { contactId: string; status: LeadStatus; disabled?: boolean; onSaved?: () => void }) {
  const { t } = useLocale();
  const [value, setValue] = useState(status);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  useEffect(() => setValue(status), [status]);

  function save(next: LeadStatus) {
    const before = value;
    setValue(next);
    setFailed(false);
    start(async () => {
      const result = await setLeadStatus(contactId, next).catch(() => ({ error: "failed" }));
      if (result.error) {
        setValue(before);
        setFailed(true);
      } else onSaved?.();
    });
  }

  return (
    <span className="inline-flex shrink-0 flex-col items-end">
      <select
        aria-label={t("leadStatus.label")}
        value={value}
        disabled={disabled || pending}
        onChange={(e) => save(e.target.value as LeadStatus)}
        className={`min-h-10 max-w-40 cursor-pointer rounded-full [field-sizing:content] border-0 py-1.5 pl-3.5 pr-8 text-base font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-ocean/40 disabled:cursor-default disabled:opacity-60 lg:text-sm ${LEAD_STATUS_TONE[value]}`}
      >
        {LEAD_STATUSES.map((s) => (
          <option key={s} value={s}>
            {t(LEAD_STATUS_LABEL[s])}
          </option>
        ))}
      </select>
      {failed ? <span role="alert" className="mt-1 text-xs text-coral-deep">{t("leadStatus.failed")}</span> : null}
    </span>
  );
}

export function LeadStatusTag({ status }: { status: LeadStatus }) {
  const { t } = useLocale();
  return <span className={`inline-block shrink-0 rounded-full px-2.5 py-0.5 font-sans text-xs font-semibold ${LEAD_STATUS_TONE[status]}`}>{t(LEAD_STATUS_LABEL[status])}</span>;
}
