"use client";

import { useState } from "react";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { confirmFacebookPicture } from "./settings/actions";

/** One click puts the picture we copied from Facebook on their listings. Only the realtor can agree to that. */
export function UseFacebookPicture({
  isAdmin,
  via,
  className,
  onDone,
}: {
  isAdmin: boolean;
  via: "home_task" | "settings";
  className: string;
  onDone: (url: string) => void;
}) {
  const { t } = useLocale();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function confirm() {
    setBusy(true);
    setError(false);
    try {
      const { url } = await confirmFacebookPicture(via);
      if (url) onDone(url);
      else setError(true);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button type="button" disabled={busy || isAdmin} onClick={confirm} className={className}>
        {busy ? t("facebookPicture.saving") : t("facebookPicture.use")}
      </button>
      {isAdmin ? <span className="text-xs font-medium text-admin-deep">{t("facebookPicture.adminNote")}</span> : null}
      {error ? (
        <span className="w-full text-sm text-coral-deep" role="alert">
          {t("facebookPicture.error")}
        </span>
      ) : null}
    </>
  );
}
