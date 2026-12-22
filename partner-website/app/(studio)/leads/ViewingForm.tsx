"use client";

import { useState, useTransition } from "react";
import { Button, inputClass } from "@/components/ui";
import type { PartnerLead } from "@/lib/data/leads";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { sendViewingInfo } from "./actions";

/** Optional: let Da Nang Expat Rentals know about viewings, so both sides tell the renter the same. */
export function ViewingForm({ lead }: { lead: PartnerLead }) {
  const { t } = useLocale();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(lead.reply?.message ?? null);
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();

  if (sent) {
    return (
      <div className="mt-3 rounded-md bg-palm/10 p-3 text-sm">
        <p className="font-medium text-charcoal">{t("leads.replySent")}</p>
        <p className="mt-1 whitespace-pre-wrap text-muted">{sent}</p>
        <button
          type="button"
          className="mt-2 text-xs font-semibold text-ocean"
          onClick={() => {
            setText(sent);
            setSent(null);
            setOpen(true);
          }}
        >
          {t("leads.replyEdit")}
        </button>
      </div>
    );
  }
  if (!open) {
    return (
      <button type="button" className="mt-3 text-sm font-semibold text-ocean hover:underline" onClick={() => setOpen(true)}>
        {t("leads.viewingOpen")}
      </button>
    );
  }
  return (
    <form
      className="mt-3 space-y-2"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const result = await sendViewingInfo(lead.id, text);
          if (result.error) setError(result.error);
          else setSent(text.trim());
        });
      }}
    >
      <label className="block text-sm font-medium text-charcoal" htmlFor={`v-${lead.id}`}>
        {t("leads.viewingQuestion")}
      </label>
      <textarea
        id={`v-${lead.id}`}
        className={inputClass}
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t("leads.viewingPlaceholder")}
        maxLength={2000}
      />
      {error ? <p className="text-sm text-coral-deep" role="alert">{error}</p> : null}
      <Button type="submit" size="sm" loading={pending} disabled={text.trim().length < 2}>
        {t("leads.send")}
      </Button>
    </form>
  );
}
