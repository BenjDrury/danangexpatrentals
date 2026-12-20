"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { listingPriceLabel } from "types";
import { ListingImage } from "@/components/ListingImage";
import { Button } from "@/components/ui";
import { LeaseEndPicker, formatLeaseDate } from "@/components/lease/LeaseEndPicker";
import type { RelistFeedItem } from "@/lib/listing-validity";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { capture } from "@/lib/analytics";
import { relistListing, setLeaseEnd } from "./listings/lease-actions";

/** Home task: a lease is ending, so the home can go back up before the tenant moves out. */
export function RelistCard({ item }: { item: RelistFeedItem }) {
  const { t, locale } = useLocale();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { listing, daysUntilLeaseEnds } = item;
  const date = listing.lease_ends_on ? formatLeaseDate(listing.lease_ends_on, locale) : "";

  function run(task: () => Promise<{ error?: string }>, event: string) {
    setError(null);
    startTransition(async () => {
      const result = await task();
      if (result.error) {
        setError(result.error);
        return;
      }
      capture(event, { listing_id: listing.id, via: "home" });
      setEditing(false);
      router.refresh();
    });
  }

  return (
    <article className="flex gap-3 overflow-hidden rounded-lg border border-amber/40 bg-white/80">
      <div className="relative hidden h-auto w-20 shrink-0 bg-sand sm:block">
        {listing.main_image ? (
          <ListingImage src={listing.main_image} alt="" fill className="object-cover" sizes="80px" />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 py-3 sm:pr-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-sand px-1.5 py-0.5 text-[0.65rem] font-semibold text-charcoal">
            {t("feed.relist.badge")}
          </span>
          <span className="text-xs text-muted">
            {daysUntilLeaseEnds < 0
              ? t("feed.relist.ended", { date })
              : t("feed.relist.endsIn", { days: daysUntilLeaseEnds, date })}
          </span>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-charcoal">
            <Link href={`/listings/${listing.id}`} className="hover:text-ocean">
              {listing.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            {listingPriceLabel(listing)}
            {listing.bedrooms != null ? ` · ${listing.bedrooms} BR` : ""}
          </p>
          <p className="mt-1.5 text-sm text-charcoal/90">{t("feed.relist.prompt")}</p>
        </div>
        {editing ? (
          <LeaseEndPicker
            initial={listing.lease_ends_on}
            confirmLabel={t("lease.save")}
            pending={pending}
            onConfirm={(leaseEndsOn) => run(() => setLeaseEnd(listing.id, leaseEndsOn), "listing_lease_end_set")}
            onCancel={() => setEditing(false)}
          />
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              loading={pending}
              onClick={() => run(() => relistListing(listing.id), "listing_relisted")}
            >
              {t("lease.relistNow")}
            </Button>
            <Button type="button" size="sm" variant="secondary" disabled={pending} onClick={() => setEditing(true)}>
              {t("feed.relist.extended")}
            </Button>
          </div>
        )}
        {error ? (
          <p className="text-xs text-coral-deep" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </article>
  );
}
