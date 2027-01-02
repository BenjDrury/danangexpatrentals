"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { listingPriceLabel, type Apartment } from "types";
import { StatusChip } from "@/components/StatusChip";
import { ListingImage } from "@/components/ListingImage";
import { Button, PageHeader } from "@/components/ui";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { LISTING_STATUS_FILTERS, listingDisplayStatus } from "@/lib/listing-status";
import { statusMessageKey } from "@/lib/i18n/messages";
import { confirmListingValidity } from "./actions";

type ListingRelation = {
  contacts: { id: string; name: string }[];
  commissionDisplay: string | null;
};

type Props = {
  listings: Apartment[];
  relations: Record<string, ListingRelation>;
  areaNames: Record<string, string>;
  bumpIds: string[];
  staleIds: string[];
  justDeleted?: boolean;
};

type AttentionFilter = "all" | "stale" | "bump" | "attention";

function formatShortDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function QuickActions({
  listingId,
  stale,
  bump,
}: {
  listingId: string;
  stale: boolean;
  bump: boolean;
}) {
  const { t } = useLocale();
  const [, startTransition] = useTransition();
  const [confirmed, setConfirmed] = useState(false);
  const [failed, setFailed] = useState(false);

  // Optimistic: flip to "confirmed" the moment it's tapped; revert if the server refuses.
  const showConfirm = stale && !confirmed;

  return (
    <div className="flex items-center gap-4 sm:flex-col sm:items-end sm:gap-1">
      {showConfirm ? (
        <button
          type="button"
          onClick={() => {
            setConfirmed(true);
            setFailed(false);
            startTransition(async () => {
              const result = await confirmListingValidity(listingId, "available");
              if (result?.error) {
                setConfirmed(false);
                setFailed(true);
              }
            });
          }}
          className="rounded-md bg-ocean px-2.5 py-1 text-xs font-semibold max-lg:min-h-10 max-lg:px-4 max-lg:text-sm text-white transition hover:bg-ocean-deep"
        >
          {failed ? t("listings.quick.confirm") + " ↻" : t("listings.quick.confirm")}
        </button>
      ) : stale ? (
        <span className="text-xs font-medium text-palm">✓</span>
      ) : null}
      {bump ? (
        <Link
          href={`/listings/${listingId}?tab=promote`}
          className="inline-flex items-center text-xs font-medium text-ocean hover:text-ocean-deep max-lg:min-h-10 max-lg:text-sm"
        >
          {t("listings.quick.promote")}
        </Link>
      ) : null}
    </div>
  );
}

export function ListingsView({
  listings,
  relations,
  areaNames,
  bumpIds,
  staleIds,
  justDeleted,
}: Props) {
  const { t } = useLocale();
  const router = useRouter();
  const bumpSet = useMemo(() => new Set(bumpIds), [bumpIds]);
  const staleSet = useMemo(() => new Set(staleIds), [staleIds]);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<string>("all");
  const [areaId, setAreaId] = useState<string>("all");
  const [attention, setAttention] = useState<AttentionFilter>("all");

  useEffect(() => {
    if (!justDeleted) return;
    const timer = window.setTimeout(() => {
      router.replace("/listings");
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [justDeleted, router]);

  const areaOptions = useMemo(() => {
    const ids = new Set(listings.map((l) => l.area_id).filter(Boolean) as string[]);
    return [...ids]
      .map((id) => ({ id, name: areaNames[id] ?? id }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [listings, areaNames]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings.filter((apt) => {
      if (status !== "all" && listingDisplayStatus(apt.status, apt.live_rejection_note) !== status) {
        return false;
      }
      if (areaId !== "all" && apt.area_id !== areaId) return false;
      const isStale = staleSet.has(apt.id);
      const isBump = bumpSet.has(apt.id);
      if (attention === "stale" && !isStale) return false;
      if (attention === "bump" && !isBump) return false;
      if (attention === "attention" && !isStale && !isBump) return false;
      if (q) {
        const hay = [
          apt.title,
          areaNames[apt.area_id ?? ""] ?? "",
          listingPriceLabel(apt),
          ...(relations[apt.id]?.contacts.map((c) => c.name) ?? []),
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    listings,
    query,
    status,
    areaId,
    attention,
    staleSet,
    bumpSet,
    areaNames,
    relations,
  ]);

  const attentionCount = listings.filter(
    (a) => staleSet.has(a.id) || bumpSet.has(a.id)
  ).length;

  return (
    <div className="space-y-4 animate-fade-up">
      <PageHeader
        title={t("listings.title")}
        subtitle={t("listings.subtitle")}
        actions={
          <Button href="/listings/new" size="sm">
            {t("home.addListing")}
          </Button>
        }
      />

      {justDeleted ? (
        <p
          className="rounded-md border border-palm/25 bg-palm-soft/70 px-3 py-2 text-sm font-medium text-palm"
          role="status"
        >
          {t("listings.deleteSuccess")}
        </p>
      ) : null}

      {listings.length === 0 ? (
        <div className="rounded-lg border border-dashed border-line bg-white/50 px-5 py-10 text-center">
          <p className="text-muted">{t("listings.empty")}</p>
          <Link href="/listings/new" className="mt-3 inline-block text-sm font-semibold text-ocean">
            {t("listings.createOne")}
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="listings-search" className="sr-only">
              {t("listings.filter.search")}
            </label>
            <input
              id="listings-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("listings.filter.search")}
              className="h-9 w-full min-w-[12rem] rounded-md sm:w-auto sm:flex-1 border border-line bg-white px-3 text-sm text-charcoal outline-none transition placeholder:text-muted/70 focus:border-ocean focus:ring-2 focus:ring-ocean/20 sm:max-w-xs"
            />
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="h-9 rounded-md border border-line bg-white px-2.5 max-sm:flex-1 text-sm text-charcoal outline-none transition focus:border-ocean focus:ring-2 focus:ring-ocean/20"
              aria-label={t("listings.filter.status")}
            >
              <option value="all">{t("listings.filter.allStatuses")}</option>
              {LISTING_STATUS_FILTERS.map((s) => (
                <option key={s} value={s}>
                  {t(statusMessageKey(s))}
                </option>
              ))}
            </select>
            {areaOptions.length > 1 ? (
              <select
                value={areaId}
                onChange={(e) => setAreaId(e.target.value)}
                className="h-9 rounded-md max-sm:min-w-0 max-sm:flex-1 sm:max-w-[10rem] border border-line bg-white px-2.5 text-sm text-charcoal outline-none transition focus:border-ocean focus:ring-2 focus:ring-ocean/20"
                aria-label={t("listings.filter.area")}
              >
                <option value="all">{t("listings.filter.allAreas")}</option>
                {areaOptions.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            ) : null}
            {attentionCount > 0 ? (
              <button
                type="button"
                aria-pressed={attention === "attention"}
                onClick={() => setAttention((a) => (a === "attention" ? "all" : "attention"))}
                className={`h-9 rounded-md border px-3 max-lg:h-11 text-sm font-medium transition ${
                  attention === "attention"
                    ? "border-coral/40 bg-coral-soft text-coral-deep"
                    : "border-line bg-white text-muted hover:border-ocean/40 hover:text-ocean"
                }`}
              >
                {t("listings.filter.needsAttention")} ({attentionCount})
              </button>
            ) : null}
            <p className="ml-auto text-xs text-muted">
              {t("listings.filter.resultCount", {
                shown: filtered.length,
                total: listings.length,
              })}
            </p>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-line bg-white/50 px-5 py-8 text-center">
              <p className="text-sm text-muted">{t("listings.filter.empty")}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setStatus("all");
                  setAreaId("all");
                  setAttention("all");
                }}
                className="mt-3 text-sm font-semibold text-ocean transition hover:text-ocean-deep"
              >
                {t("listings.filter.reset")}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-line/70 overflow-hidden rounded-lg border border-line/80 bg-white/70">
              {filtered.map((apt) => {
                const bump = bumpSet.has(apt.id);
                const stale = staleSet.has(apt.id);
                const rel = relations[apt.id];
                const primaryContact = rel?.contacts[0] ?? null;
                const areaName = areaNames[apt.area_id] ?? null;
                const meta = [
                  apt.bedrooms != null ? `${apt.bedrooms} BR` : null,
                  apt.size_sqm != null ? `${apt.size_sqm} m²` : null,
                  areaName,
                ]
                  .filter(Boolean)
                  .join(" · ");

                const chips = (
                  <>
                    <StatusChip status={apt.status} rejectionNote={apt.live_rejection_note} />
                    {stale || bump ? (
                      <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${stale ? "bg-coral-soft text-coral" : "bg-ocean/10 text-ocean"}`}>
                        {t(stale ? "listings.stale" : "listings.bump")}
                      </span>
                    ) : null}
                  </>
                );

                return (
                  <li
                    key={apt.id}
                    className={`group flex flex-col gap-2 px-3 py-3 transition sm:flex-row sm:items-center sm:gap-3 sm:py-2.5 hover:bg-foam/60 ${
                      stale ? "bg-coral-soft/25" : ""
                    }`}
                  >
                    <Link
                      href={`/listings/${apt.id}`}
                      className="flex min-w-0 items-start gap-3 sm:flex-1 sm:items-center"
                    >
                      <span className="relative h-20 w-24 shrink-0 sm:h-12 sm:w-16 overflow-hidden rounded bg-sand">
                        {apt.main_image ? (
                          <ListingImage
                            src={apt.main_image}
                            alt=""
                            fill
                            className="object-cover transition duration-500 ease-soft group-hover:scale-[1.04]"
                            sizes="96px"
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 font-display text-base font-semibold leading-snug text-charcoal group-hover:text-ocean sm:line-clamp-1 sm:text-sm">
                          {apt.title}
                        </span>
                        <span className="mt-0.5 block text-sm text-muted sm:truncate sm:text-xs">
                          {listingPriceLabel(apt)}
                          {meta ? ` · ${meta}` : ""}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:hidden">{chips}</span>
                        {primaryContact ? (
                          <span className="mt-0.5 hidden truncate text-xs text-muted sm:block">
                            {primaryContact.name}
                          </span>
                        ) : null}
                      </span>
                      <span className="hidden shrink-0 rounded bg-ocean/10 px-1.5 py-0.5 text-xs font-medium text-ocean md:block">
                        {t("listings.viewsSummary", {
                          seen: apt.seen_count ?? 0,
                          views: apt.view_count ?? 0,
                          unique: apt.unique_view_count ?? 0,
                        })}
                      </span>
                      <span className="hidden shrink-0 flex-col items-end gap-1 sm:flex">{chips}</span>
                    </Link>
                    {stale || bump ? (
                      <div className="shrink-0">
                        <QuickActions listingId={apt.id} stale={stale} bump={bump} />
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
