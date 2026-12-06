"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  requestListingLive,
  updateListingStatus,
  approveListingLive,
} from "../actions";
import {
  ALL_LISTING_STATUSES,
} from "@/lib/listing-status";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { statusMessageKey } from "@/lib/i18n/messages";
import { StatusChip } from "@/components/StatusChip";
import { capture } from "@/lib/analytics";

type Props = {
  listingId: string;
  status?: string | null;
  isAdmin?: boolean;
  rejectionNote?: string | null;
};

export function StatusToggle({ listingId, status, isAdmin, rejectionNote }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [value, setValue] = useState(status ?? "draft");
  const router = useRouter();
  const { t } = useLocale();
  const canRequestLive = value === "draft";
  const isPendingReview = value === "pending_review";

  // Keep local select in sync when the server revalidates props.
  useEffect(() => {
    setValue(status ?? "draft");
  }, [status]);

  return (
    <div className="flex flex-col gap-3">
      {isAdmin ? (
        <div className="relative">
          <select
            aria-label={t("status.label")}
            value={value}
            disabled={pending}
            onChange={(e) => {
              const next = e.target.value;
              const prev = value;
              setError(null);
              setValue(next);
              startTransition(async () => {
                const result = await updateListingStatus(listingId, next);
                if (result.error) {
                  setValue(prev);
                  setError(result.error);
                  return;
                }
                router.refresh();
              });
            }}
            className="w-full appearance-none rounded-quieter border border-charcoal/15 bg-white py-2.5 pl-3.5 pr-9 text-sm font-medium text-charcoal outline-none transition hover:border-charcoal/30 focus:border-ocean focus:ring-2 focus:ring-ocean/20 disabled:opacity-60"
          >
            {ALL_LISTING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(statusMessageKey(s))}
              </option>
            ))}
          </select>
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="m5 8 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {error ? (
            <p className="mt-2 text-xs text-coral" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-2">
          <StatusChip status={value} rejectionNote={rejectionNote} />
          <p className="text-xs text-muted">{t("status.partnerReadOnlyHint")}</p>
        </div>
      )}

      {value === "reserved" ? (
        <p className="max-w-md text-xs leading-relaxed text-muted">{t("status.reservedHint")}</p>
      ) : null}

      {rejectionNote && value === "draft" ? (
        <p className="max-w-lg rounded-quieter border border-coral/25 bg-coral-soft/40 px-3 py-2 text-xs text-coral">
          <span className="font-semibold">{t("status.rejectionLabel")} </span>
          {rejectionNote}
        </p>
      ) : null}

      {canRequestLive ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const result = await requestListingLive(listingId);
              if (result.error) {
                setError(result.error);
                return;
              }
              capture("listing_submitted_for_review", { listing_id: listingId });
              setValue("pending_review");
              router.refresh();
            });
          }}
          className="w-full rounded-quieter bg-ocean px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
        >
          {pending ? t("status.requestingLive") : t("status.requestLive")}
        </button>
      ) : null}

      {isPendingReview ? (
        <p className="text-xs text-muted">{t("status.pendingReviewHint")}</p>
      ) : null}

      {isAdmin && isPendingReview ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            setError(null);
            startTransition(async () => {
              const result = await approveListingLive(listingId);
              if (result.error) {
                setError(result.error);
                return;
              }
              capture("listing_approved", { listing_id: listingId });
              setValue("available");
              router.refresh();
            });
          }}
          className="w-full rounded-quieter bg-admin px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-admin-deep disabled:opacity-60"
        >
          {pending ? t("approvals.approving") : t("approvals.approve")}
        </button>
      ) : null}
    </div>
  );
}
