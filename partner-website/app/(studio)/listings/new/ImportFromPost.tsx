"use client";

import { useState, useTransition } from "react";
import { Button, inputClass } from "@/components/ui";
import { capture } from "@/lib/analytics";
import type { MessageKey } from "@/lib/i18n/messages";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { ListingDraft } from "@/lib/listing-import/draft";
import { importListingFromPost, type ImportListingResult } from "./import-actions";

type ImportError = Extract<ImportListingResult, { ok: false }>["error"];

const ERROR_KEY: Record<ImportError, MessageKey> = {
  too_short: "import.error.tooShort",
  daily_limit: "import.error.dailyLimit",
  budget: "import.error.budget",
  unavailable: "import.error.unavailable",
  failed: "import.error.failed",
  empty: "import.error.empty",
};

/** Paste the post you already wrote; we fill the form below. You check it, add photos, then save. */
export function ImportFromPost({ onDraft }: { onDraft: (draft: ListingDraft) => void }) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<ImportError | null>(null);
  const [filled, setFilled] = useState<number | null>(null);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-between rounded-lg border border-dashed border-ocean/40 bg-ocean/5 px-4 py-3 text-left transition hover:border-ocean"
      >
        <span>
          <span className="block text-sm font-semibold text-ocean">{t("import.cta")}</span>
          <span className="block text-xs text-muted">{t("import.ctaHint")}</span>
        </span>
        <span aria-hidden className="text-ocean">→</span>
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-ocean/30 bg-white p-4">
      <div>
        <p className="text-sm font-semibold text-charcoal">{t("import.title")}</p>
        <p className="mt-0.5 text-xs text-muted">{t("import.hint")}</p>
      </div>
      <textarea
        className={inputClass}
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={t("import.placeholder")}
        maxLength={8000}
        aria-label={t("import.title")}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          loading={pending}
          disabled={text.trim().length < 30}
          onClick={() => {
            setError(null);
            setFilled(null);
            startTransition(async () => {
              const result = await importListingFromPost(text);
              if (!result.ok) {
                setError(result.error);
                capture("listing_import_failed", { reason: result.error });
                return;
              }
              setFilled(result.filled);
              capture("listing_import_applied", { filled_fields: result.filled });
              onDraft(result.draft);
            });
          }}
        >
          {pending ? t("import.working") : t("import.submit")}
        </Button>
        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
          {t("import.close")}
        </Button>
      </div>
      {filled != null ? (
        <p className="text-sm text-palm" role="status">
          {t("import.done", { count: filled })}
        </p>
      ) : null}
      {error ? (
        <p className="text-sm text-coral-deep" role="alert">
          {t(ERROR_KEY[error])}
        </p>
      ) : null}
    </div>
  );
}
