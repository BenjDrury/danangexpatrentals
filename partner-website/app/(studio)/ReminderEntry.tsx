"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { ReminderForm, type ReminderView } from "./ReminderForm";

/** Heading-line link on Home. Gone once reminders are on; Settings manages them from then. */
export function ReminderEntry(reminder: ReminderView) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [saved, setSaved] = useState(false);

  if (saved) {
    return (
      <span className="text-xs font-medium text-palm" role="status">
        {t("reminders.saved")}{" "}
        <Link href="/settings/reminders" className="underline">
          {t("reminders.manage")}
        </Link>
      </span>
    );
  }
  if (reminder.email) return null;

  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="text-sm font-semibold text-ocean hover:text-ocean-deep"
      >
        {t("reminders.turnOn")}
      </button>
      {open ? (
        <div className="absolute right-0 z-20 mt-2 w-[min(20rem,85vw)] rounded-lg border border-line bg-white p-4 text-left normal-case tracking-normal shadow-lg">
          <ReminderForm
            {...reminder}
            onCancel={() => setOpen(false)}
            onSaved={() => setSaved(true)}
          />
        </div>
      ) : null}
    </div>
  );
}
