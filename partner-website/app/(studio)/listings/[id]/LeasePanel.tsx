"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Section } from "@/components/ui";
import { LeaseEndPicker, formatLeaseDate } from "@/components/lease/LeaseEndPicker";
import { capture } from "@/lib/analytics";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { relistListing, setLeaseEnd } from "../lease-actions";

/** Rented or reserved listing: when the lease ends, and putting the home back up. */
export function LeasePanel({
  listingId,
  status,
  leaseEndsOn,
}: {
  listingId: string;
  status: "rented" | "reserved";
  leaseEndsOn: string | null;
}) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function run(task: () => Promise<{ error?: string }>, event: string) {
    setError(null);
    startTransition(async () => {
      const result = await task();
      if (result.error) {
        setError(result.error);
        return;
      }
      capture(event, { listing_id: listingId, via: "listing" });
      setEditing(false);
      router.refresh();
    });
  }

  return (
    <Section title={t("lease.title")} description={status === "rented" ? t("lease.panelHint") : undefined}>
      <div className="space-y-3 text-sm">
        {status === "rented" ? (
          editing ? (
            <LeaseEndPicker
              initial={leaseEndsOn}
              confirmLabel={t("lease.save")}
              pending={pending}
              onConfirm={(value) => run(() => setLeaseEnd(listingId, value), "listing_lease_end_set")}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium text-charcoal">
                {leaseEndsOn
                  ? t("lease.endsOnValue", { date: formatLeaseDate(leaseEndsOn, locale) })
                  : t("lease.unknown")}
              </p>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="text-xs font-medium text-ocean hover:underline"
              >
                {leaseEndsOn ? t("lease.change") : t("lease.add")}
              </button>
            </div>
          )
        ) : null}
        {!editing ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="w-full"
              loading={pending}
              onClick={() => run(() => relistListing(listingId), "listing_relisted")}
            >
              {t("lease.relistNow")}
            </Button>
            <p className="text-xs text-muted">{t("lease.relistHint")}</p>
          </>
        ) : null}
        {error ? (
          <p className="text-xs text-coral-deep" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </Section>
  );
}
