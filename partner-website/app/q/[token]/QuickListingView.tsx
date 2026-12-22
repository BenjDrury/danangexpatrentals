"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { ListingImage } from "@/components/ListingImage";
import { LangToggle } from "@/components/LangToggle";
import { LeaseEndPicker, formatLeaseDate } from "@/components/lease/LeaseEndPicker";
import type { QuickListing, QuickListingLoad } from "@/lib/data/quick-listing";
import type { MessageKey } from "@/lib/i18n/messages";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { submitQuickAction } from "./actions";

type Problem = Extract<QuickListingLoad, { ok: false }>["reason"];
type Done = "available" | "reserved" | "rented" | "lease_end" | "relist";

const PROBLEM_KEY: Record<Problem, MessageKey> = {
  invalid: "quick.problem.invalid",
  expired: "quick.problem.expired",
  gone: "quick.problem.gone",
  unavailable: "quick.problem.unavailable",
};

const DONE_KEY: Record<Done, MessageKey> = {
  available: "quick.done.available",
  reserved: "quick.done.reserved",
  rented: "quick.done.rented",
  lease_end: "quick.done.leaseEnd",
  relist: "quick.done.relist",
};

export function QuickListingView({
  token,
  listing,
  problem,
}: {
  token: string;
  listing: QuickListing | null;
  problem: Problem | null;
}) {
  const { t, locale } = useLocale();
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState<Done | null>(null);
  const [error, setError] = useState<Problem | "other" | null>(null);
  const [picking, setPicking] = useState<"rented" | "lease_end" | null>(null);

  function send(action: Record<string, unknown>, outcome: Done) {
    setError(null);
    startTransition(async () => {
      const result = await submitQuickAction(token, action);
      if (result.error) {
        setError(result.error in PROBLEM_KEY ? (result.error as Problem) : "other");
        return;
      }
      setPicking(null);
      setDone(outcome);
    });
  }

  const header = (
    <div className="mb-6 flex items-center justify-between">
      <p className="font-display text-sm font-semibold text-ocean">{t("brand.studio")}</p>
      <LangToggle />
    </div>
  );

  if (!listing || problem) {
    return (
      <div>
        {header}
        <h1 className="font-display text-xl font-semibold text-charcoal">{t("quick.problemTitle")}</h1>
        <p className="mt-2 text-sm text-muted">{t(PROBLEM_KEY[problem ?? "invalid"])}</p>
        <Button href="/login" size="sm" className="mt-5">
          {t("quick.openStudio")}
        </Button>
      </div>
    );
  }

  const studioUrl = `/listings/${listing.id}`;
  const isRentedLike = listing.status === "rented" || listing.status === "reserved";

  return (
    <div>
      {header}
      <div className="overflow-hidden rounded-lg border border-line bg-white">
        <div className="relative h-40 w-full">
          <ListingImage src={listing.mainImage} alt="" fill sizes="448px" className="object-cover" />
        </div>
        <div className="space-y-1 p-4">
          <h1 className="font-display text-lg font-semibold text-charcoal">{listing.title}</h1>
          <p className="text-sm text-muted">
            {[listing.priceDisplay, listing.areaName].filter(Boolean).join(" · ")}
          </p>
          {listing.status === "rented" && listing.leaseEndsOn ? (
            <p className="text-sm text-charcoal">
              {t("lease.endsOnValue", { date: formatLeaseDate(listing.leaseEndsOn, locale) })}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {done ? (
          <div className="rounded-lg border border-palm/25 bg-palm-soft/40 p-4">
            <p className="font-medium text-charcoal">{t(DONE_KEY[done])}</p>
            {done === "available" ? (
              <Button href={`${studioUrl}?tab=promote&publish=1`} size="sm" className="mr-4 mt-3">
                {t("quick.postFacebook")}
              </Button>
            ) : null}
            <a href={studioUrl} className="mt-2 inline-block text-sm font-medium text-ocean hover:underline">
              {t("quick.openListing")}
            </a>
          </div>
        ) : listing.status === "available" ? (
          <>
            <p className="font-medium text-charcoal">{t("quick.stillAvailable")}</p>
            {picking === "rented" ? (
              <LeaseEndPicker
                confirmLabel={t("quick.markRented")}
                pending={pending}
                onConfirm={(leaseEndsOn) => send({ kind: "validity", outcome: "rented", leaseEndsOn }, "rented")}
                onCancel={() => setPicking(null)}
              />
            ) : (
              <div className="flex flex-col gap-2">
                <Button type="button" loading={pending} onClick={() => send({ kind: "validity", outcome: "available" }, "available")}>
                  {t("quick.yesAvailable")}
                </Button>
                <Button type="button" variant="secondary" disabled={pending} onClick={() => send({ kind: "validity", outcome: "reserved" }, "reserved")}>
                  {t("quick.reserved")}
                </Button>
                <Button type="button" variant="secondary" disabled={pending} onClick={() => setPicking("rented")}>
                  {t("quick.rented")}
                </Button>
                <a href={`${studioUrl}?tab=details`} className="pt-1 text-center text-sm font-medium text-ocean hover:underline">
                  {t("quick.changed")}
                </a>
              </div>
            )}
          </>
        ) : isRentedLike ? (
          <>
            <p className="font-medium text-charcoal">{t("quick.relistQuestion")}</p>
            {picking === "lease_end" ? (
              <LeaseEndPicker
                initial={listing.leaseEndsOn}
                confirmLabel={t("lease.save")}
                pending={pending}
                onConfirm={(leaseEndsOn) => send({ kind: "lease_end", leaseEndsOn }, "lease_end")}
                onCancel={() => setPicking(null)}
              />
            ) : (
              <div className="flex flex-col gap-2">
                <Button type="button" loading={pending} onClick={() => send({ kind: "relist" }, "relist")}>
                  {t("lease.relistNow")}
                </Button>
                {listing.status === "rented" ? (
                  <Button type="button" variant="secondary" disabled={pending} onClick={() => setPicking("lease_end")}>
                    {t("quick.leaseChanged")}
                  </Button>
                ) : null}
                <p className="text-xs text-muted">{t("lease.relistHint")}</p>
              </div>
            )}
          </>
        ) : (
          <div>
            <p className="text-sm text-muted">{t("quick.nothingToDo")}</p>
            <a href={studioUrl} className="mt-2 inline-block text-sm font-medium text-ocean hover:underline">
              {t("quick.openListing")}
            </a>
          </div>
        )}

        {error ? (
          <p className="text-sm text-coral-deep" role="alert">
            {error === "other" ? t("quick.error") : t(PROBLEM_KEY[error])}
          </p>
        ) : null}
      </div>
    </div>
  );
}
