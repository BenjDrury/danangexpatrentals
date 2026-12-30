"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { uploadErrorKey } from "@/lib/upload-error";
import { LOGO_ACCEPT, uploadCompanyLogo } from "@/lib/company-logo";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { saveCompanyLogo } from "./settings/actions";

/** Task: add the picture renters see on the company's listings. Leaves the list once one is saved. */
export function ProfilePhotoCard({ companyId }: { companyId: string }) {
  const { t } = useLocale();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const { url, error: uploadError } = await uploadCompanyLogo(companyId, file);
      const result = url ? await saveCompanyLogo(url) : { error: t(uploadErrorKey(uploadError)) };
      if (result.error) setError(result.error);
      else router.refresh();
    } catch {
      setError(t("feed.photo.error"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="flex items-start gap-4 rounded-lg border border-ocean/25 bg-white/80 px-4 py-4">
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-ocean/40 text-ocean"
        aria-hidden
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
          <circle cx="12" cy="8.5" r="3.5" />
          <path d="M5 19.5c.8-3.4 3.6-5 7-5s6.2 1.6 7 5" />
        </svg>
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <h3 className="font-display text-base font-semibold text-charcoal">{t("feed.photo.title")}</h3>
          <p className="mt-1 text-sm text-charcoal/90">{t("feed.photo.body")}</p>
        </div>
        {error ? (
          <p className="text-sm text-coral-deep" role="alert">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap items-center gap-2">
          <input ref={fileRef} type="file" accept={LOGO_ACCEPT} className="hidden" onChange={onPick} />
          <button
            type="button"
            disabled={busy}
            onClick={() => fileRef.current?.click()}
            className="rounded-md bg-ocean px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
          >
            {busy ? t("settings.company.logoUploading") : t("feed.photo.upload")}
          </button>
          <Link href="/settings" className="px-2 py-1.5 text-xs font-medium text-muted transition hover:text-ocean">
            {t("feed.photo.profile")}
          </Link>
        </div>
      </div>
    </article>
  );
}
