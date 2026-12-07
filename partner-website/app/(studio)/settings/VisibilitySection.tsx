"use client";

import { useState, useTransition } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { saveShowOnSite } from "./actions";

/** Admin only: whether a company is shown as a verified seller. */
export function VisibilitySection({ claimed, showOnSite }: { claimed: boolean; showOnSite: boolean }) {
  const { t } = useLocale();
  const [show, setShow] = useState(showOnSite);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function toggle(next: boolean) {
    setShow(next);
    setError(null);
    start(async () => {
      const r = await saveShowOnSite(next);
      if (r.error) {
        setShow(!next);
        setError(r.error);
      }
    });
  }

  return (
    <section className="rounded-soft border border-admin/35 bg-admin-soft p-5 sm:p-6">
      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-admin-deep">{t("admin.badge")}</p>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={show}
          disabled={!claimed || pending}
          onChange={(e) => toggle(e.target.checked)}
          className="mt-1 h-4 w-4 accent-admin"
        />
        <span>
          <span className="block text-sm font-semibold text-admin-deep">{t("visibility.label")}</span>
          <span className="mt-0.5 block text-sm text-muted">
            {claimed ? t("visibility.hint") : t("visibility.unclaimed")}
          </span>
        </span>
      </label>
      {error ? <p className="mt-2 text-sm text-coral-deep">{error}</p> : null}
    </section>
  );
}
