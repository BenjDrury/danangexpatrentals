"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className="text-sm font-semibold text-ocean hover:text-ocean-deep"
      >
        {t("reminders.turnOn")}
      </button>
      {open ? (
        <ReminderDialog title={t("reminders.title")} subtitle={t("reminders.offer")} onClose={() => setOpen(false)}>
          <ReminderForm {...reminder} onCancel={() => setOpen(false)} onSaved={() => setSaved(true)} />
        </ReminderDialog>
      ) : null}
    </>
  );
}

/** Portalled to the body so the backdrop covers the whole app, sidebar included. */
function ReminderDialog({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-full w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
      >
        <h2 className="font-display text-xl font-semibold text-charcoal">{title}</h2>
        <p className="mb-5 mt-1 text-sm text-muted">{subtitle}</p>
        {children}
      </div>
    </div>,
    document.body,
  );
}
