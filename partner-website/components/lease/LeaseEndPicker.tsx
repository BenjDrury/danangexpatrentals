"use client";

import { useState } from "react";
import { Button, inputClassCompact } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";

/**
 * A date for when the lease ends, with one confirm button. Used when marking a listing rented
 * (date optional) and when changing the end date of a rented listing.
 */
export function LeaseEndPicker({
  initial,
  confirmLabel,
  pending,
  onConfirm,
  onCancel,
  hint,
}: {
  initial?: string | null;
  confirmLabel: string;
  pending?: boolean;
  onConfirm: (leaseEndsOn: string | null) => void;
  onCancel?: () => void;
  hint?: string;
}) {
  const { t } = useLocale();
  const [value, setValue] = useState(initial?.slice(0, 10) ?? "");
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-charcoal">
        {t("lease.endsOn")}
        <input
          type="date"
          min={today}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className={`${inputClassCompact} mt-1`}
        />
      </label>
      <p className="text-xs text-muted">{hint ?? t("lease.endsOnHint")}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" loading={pending} onClick={() => onConfirm(value || null)}>
          {confirmLabel}
        </Button>
        {onCancel ? (
          <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={onCancel}>
            {t("lease.cancel")}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function formatLeaseDate(iso: string, locale: string): string {
  return new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
