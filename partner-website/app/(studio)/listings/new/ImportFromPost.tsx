"use client";

import { useState, useTransition } from "react";
import { Button, inputClass } from "@/components/ui";
import { capture } from "@/lib/analytics";
import type { MessageKey } from "@/lib/i18n/messages";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { ListingDraft } from "@/lib/listing-import/draft";
import { importListingFromLink, importListingFromPost, type ImportListingResult } from "./import-actions";

type ImportError = Extract<ImportListingResult, { ok: false }>["error"];
type Mode = "link" | "text";

const ERROR_KEY: Record<ImportError, MessageKey> = {
  too_short: "import.error.tooShort",
  daily_limit: "import.error.dailyLimit",
  budget: "import.error.budget",
  unavailable: "import.error.unavailable",
  failed: "import.error.failed",
  empty: "import.error.empty",
  bad_link: "import.error.badLink",
  not_found: "import.error.notFound",
};

/** Start a listing from a Facebook link or pasted post text; the form below gets filled. */
export function ImportFromPost({
  onDraft,
  onUndo,
  linkAvailable,
  textAvailable,
}: {
  /** Fills the form. `kept` says whether something they had typed was left alone. */
  onDraft: (draft: ListingDraft) => { kept: boolean };
  onUndo: () => void;
  linkAvailable: boolean;
  textAvailable: boolean;
}) {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>(linkAvailable ? "link" : "text");
  const [link, setLink] = useState("");
  const [text, setText] = useState("");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<ImportError | null>(null);
  const [done, setDone] = useState<{ filled: number; photos: number; kept: boolean } | null>(null);
  const [undone, setUndone] = useState(false);

  if (!linkAvailable && !textAvailable) return null;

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

  const canSubmit = mode === "link" ? link.trim().length > 10 : text.trim().length >= 30;

  function submit() {
    setError(null);
    setDone(null);
    setUndone(false);
    startTransition(async () => {
      const result = mode === "link" ? await importListingFromLink(link) : await importListingFromPost(text);
      if (!result.ok) {
        setError(result.error);
        capture("listing_import_failed", { via: mode, reason: result.error });
        return;
      }
      const { kept } = onDraft(result.draft);
      setDone({ filled: result.filled, photos: result.photos ?? 0, kept });
      capture("listing_import_applied", { via: mode, filled_fields: result.filled, photos: result.photos ?? 0 });
    });
  }

  return (
    <div className="space-y-3 rounded-lg border border-ocean/30 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-charcoal">{t("import.title")}</p>
        {linkAvailable && textAvailable ? (
          <div className="flex rounded-md border border-line bg-foam/70 p-0.5 text-xs font-semibold">
            {(["link", "text"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setError(null);
                }}
                className={`rounded px-2.5 py-1 transition ${mode === m ? "bg-ocean text-white" : "text-muted hover:text-charcoal"}`}
              >
                {t(m === "link" ? "import.modeLink" : "import.modeText")}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {mode === "link" ? (
        <>
          <p className="text-xs text-muted">{t("import.linkHint")}</p>
          <input
            type="url"
            inputMode="url"
            className={inputClass}
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://www.facebook.com/groups/…/posts/…"
            aria-label={t("import.modeLink")}
          />
        </>
      ) : (
        <>
          <p className="text-xs text-muted">{t("import.hint")}</p>
          <textarea
            className={inputClass}
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("import.placeholder")}
            maxLength={8000}
            aria-label={t("import.modeText")}
          />
        </>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" loading={pending} disabled={!canSubmit} onClick={submit}>
          {pending ? t(mode === "link" ? "import.workingLink" : "import.working") : t("import.submit")}
        </Button>
        <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => setOpen(false)}>
          {t("import.close")}
        </Button>
      </div>
      {done ? (
        <p className="text-sm text-palm" role="status">
          {done.photos
            ? t("import.doneWithPhotos", { count: done.filled, photos: done.photos })
            : t("import.done", { count: done.filled })}{" "}
          {done.kept ? `${t("import.kept")} ` : null}
          <button
            type="button"
            className="font-semibold text-ocean hover:underline"
            onClick={() => {
              onUndo();
              setDone(null);
              setUndone(true);
              capture("listing_import_undone", { via: mode });
            }}
          >
            {t("import.undo")}
          </button>
        </p>
      ) : null}
      {undone ? <p className="text-sm text-palm" role="status">{t("import.undone")}</p> : null}
      {error ? (
        <p className="text-sm text-coral-deep" role="alert">
          {t(ERROR_KEY[error])}
        </p>
      ) : null}
    </div>
  );
}
