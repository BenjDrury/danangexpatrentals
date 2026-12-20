"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { capture } from "@/lib/analytics";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { duplicateListing } from "../duplicate-actions";

/** "Another unit in this building": a draft copy, opened on its Details tab to change what differs. */
export function DuplicateListingButton({ listingId }: { listingId: string }) {
  const { t } = useLocale();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        loading={pending}
        title={t("duplicate.hint")}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const result = await duplicateListing(listingId, t("duplicate.titleSuffix"));
            if (result.error || !result.id) {
              setError(result.error ?? t("duplicate.error"));
              return;
            }
            capture("listing_duplicated", { listing_id: result.id, source_listing_id: listingId });
            router.push(`/listings/${result.id}?tab=details&copied=1`);
          });
        }}
      >
        {pending ? t("duplicate.working") : t("duplicate.button")}
      </Button>
      {error ? (
        <p className="max-w-xs text-right text-xs text-coral-deep" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
