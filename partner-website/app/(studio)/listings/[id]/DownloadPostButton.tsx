"use client";

import { useState } from "react";
import { Button } from "@/components/ui";
import { capture } from "@/lib/analytics";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { buildPostZip, postFileName } from "@/lib/post-zip";

export function DownloadPostButton({
  listingId,
  listingTitle,
  caption,
  imageUrls,
}: {
  listingId: string;
  listingTitle: string;
  caption: string;
  imageUrls: string[];
}) {
  const { t } = useLocale();
  const [done, setDone] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function download() {
    setNotice(null);
    setDone(0);
    try {
      const { blob, missing } = await buildPostZip({ caption, imageUrls, onProgress: setDone });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = postFileName(listingTitle);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      if (missing) setNotice(t("composer.download.partial", { count: missing }));
      capture("post_kit_downloaded", {
        listing_id: listingId,
        photo_count: imageUrls.length - missing,
        missing_photos: missing,
      });
    } catch {
      setNotice(t("composer.download.error"));
    } finally {
      setDone(null);
    }
  }

  return (
    <div>
      <Button type="button" variant="secondary" size="sm" disabled={done != null} onClick={download}>
        {done == null
          ? t("composer.download.cta")
          : t("composer.download.working", { done, total: imageUrls.length })}
      </Button>
      {notice ? (
        <p className="mt-1 text-xs text-coral-deep" role="alert">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
