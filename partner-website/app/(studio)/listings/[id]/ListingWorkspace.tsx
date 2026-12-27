"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { listingPriceLabel, type Apartment, type Area } from "types";
import { StatusChip } from "@/components/StatusChip";
import { Button, PageHeader, Section, Tabs } from "@/components/ui";
import { isListingLiveStatus } from "@/lib/listing-status";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { ListingQualityPanel } from "@/components/onboarding/ListingQualityPanel";
import type { ListingDealRow, PartnerContact } from "@/lib/data/listings";
import type { FacebookGroupOption } from "@/lib/data/facebook-groups";
import type { ListingFacebookBatchSummary } from "@/lib/data/facebook-posts";
import { confirmListingValidity } from "../actions";
import { ListingForm } from "../ListingForm";
import { ListingGallery } from "./ListingGallery";
import { ListingPhotosEditor } from "./ListingPhotosEditor";
import { StatusToggle } from "./StatusToggle";
import { PostComposer } from "./PostComposer";
import { DeleteListingButton } from "./DeleteListingButton";
import { DuplicateListingButton } from "./DuplicateListingButton";
import { LeasePanel } from "./LeasePanel";
import { ListingDealsPanel } from "./ListingDealsPanel";
import { ListingShareLinks } from "./ListingShareLinks";

export type ListingTab = "overview" | "details" | "photos" | "contacts" | "promote";

const TABS: ListingTab[] = ["overview", "details", "photos", "contacts", "promote"];

function normalizeTab(raw: string | null): ListingTab {
  if (raw === "deals") return "contacts";
  if (raw && (TABS as string[]).includes(raw)) return raw as ListingTab;
  return "overview";
}

type Props = {
  listing: Apartment;
  areaName: string | null;
  publicUrl: string;
  areaPublicUrl: string | null;
  caption: string;
  bump: boolean;
  stale: boolean;
  isAdmin?: boolean;
  deals: ListingDealRow[];
  availableContacts: Pick<PartnerContact, "id" | "name" | "kind">[];
  areas: Pick<Area, "id" | "name">[];
  estateCompanyId: string;
  usdVndRate: number;
  initialTab?: string | null;
  facebookGroups: FacebookGroupOption[];
  facebookHistory: ListingFacebookBatchSummary[];
};

function formatValidityDate(iso: string | null | undefined, locale: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAvailableFrom(iso: string | null | undefined, locale: string): string | null {
  if (!iso) return null;
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function ListingWorkspace({
  listing,
  areaName,
  publicUrl,
  areaPublicUrl,
  caption,
  bump,
  stale,
  isAdmin,
  deals,
  availableContacts,
  areas,
  estateCompanyId,
  usdVndRate,
  initialTab,
  facebookGroups,
  facebookHistory,
}: Props) {
  const { t, locale } = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = normalizeTab(searchParams.get("tab") ?? initialTab ?? null);
  const [pending, startTransition] = useTransition();
  const [justConfirmed, setJustConfirmed] = useState(false);

  const [detailsOpened, setDetailsOpened] = useState(tab === "details");
  if (tab === "details" && !detailsOpened) setDetailsOpened(true);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  const validityLabel =
    formatValidityDate(listing.last_validity_check, locale) ?? t("listings.neverChecked");
  const availableFromLabel = formatAvailableFrom(listing.available_from, locale);
  const isStale = stale && !justConfirmed;
  const isLive = isListingLiveStatus(listing.status) && !isStale;
  const photoCount =
    (listing.main_image ? 1 : 0) + (listing.images?.filter(Boolean).length ?? 0);
  const contactDeals = deals.filter((d) => d.contact_id).length;

  function setTab(next: ListingTab) {
    const params = new URLSearchParams(searchParams.toString());
    if (next === "overview") params.delete("tab");
    else params.set("tab", next);
    const qs = params.toString();
    // The page already holds every tab's data — swap the URL client-side so tabs feel instant
    // (Next syncs useSearchParams with history.replaceState; no server round-trip).
    window.history.replaceState(null, "", qs ? `${pathname}?${qs}` : pathname);
  }

  function confirmAvailable() {
    setConfirmError(null);
    setJustConfirmed(true); // optimistic: clear the stale banner right away
    startTransition(async () => {
      const result = await confirmListingValidity(listing.id, "available");
      if (result?.error) {
        setJustConfirmed(false);
        setConfirmError(result.error);
      }
    });
  }

  const tabItems = [
    { id: "overview" as const, label: t("workspace.tab.overview") },
    { id: "details" as const, label: t("workspace.tab.details") },
    {
      id: "photos" as const,
      label: t("workspace.tab.photos"),
      badge: photoCount > 0 ? photoCount : null,
    },
    {
      id: "contacts" as const,
      label: t("workspace.tab.contacts"),
      badge: contactDeals > 0 ? contactDeals : null,
    },
    {
      id: "promote" as const,
      label: t("workspace.tab.promote"),
      badge: bump ? "!" : null,
    },
  ];

  return (
    <div className="space-y-4 animate-fade-up">
      <PageHeader
        back={
          <Link
            href="/listings"
            className="mb-1 inline-block text-sm font-medium text-ocean hover:text-ocean-deep"
          >
            {t("listings.back")}
          </Link>
        }
        title={
          <span className="inline-flex flex-wrap items-center gap-2">
            <span>{listing.title}</span>
            <StatusChip
              status={listing.status}
              rejectionNote={listing.live_rejection_note}
            />
            {isStale ? (
              <span className="rounded bg-coral-soft px-1.5 py-0.5 text-xs font-semibold text-coral">
                {t("listings.stale")}
              </span>
            ) : null}
            {bump && !isStale ? (
              <span className="text-xs font-semibold text-ocean">{t("listings.needsBump")}</span>
            ) : null}
          </span>
        }
        subtitle={
          <>
            {listingPriceLabel(listing)}
            {areaName ? ` · ${areaName}` : ""}
            {` · ${listing.bedrooms} BR`}
            {listing.size_sqm != null ? ` · ${listing.size_sqm} m²` : ""}
          </>
        }
        actions={
          <div className="flex flex-wrap items-start justify-end gap-2">
            {isLive ? (
              <Button href={`/listings/${listing.id}?tab=promote&publish=1`} size="sm">
                {t("composer.fb.publishCta")}
              </Button>
            ) : null}
            <DuplicateListingButton listingId={listing.id} />
            <DeleteListingButton listingId={listing.id} />
          </div>
        }
      />

      <Tabs
        items={tabItems}
        value={tab}
        onChange={setTab}
        ariaLabel={t("workspace.tabsAria")}
      />

      <div
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="min-h-[12rem] pt-1"
      >
        {tab === "overview" ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
            <div className="space-y-4">
              <ListingQualityPanel listing={listing} onFix={setTab} />
              {isStale || bump ? (
                <Section
                  title={isStale ? t("listings.stale") : t("listings.needsBump")}
                  description={
                    isStale
                      ? t("listings.validityStaleHint")
                      : t("workspace.bumpHint")
                  }
                >
                  {confirmError ? <p className="mb-2 text-sm text-coral-deep" role="alert">{confirmError}</p> : null}
                  <div className="flex flex-wrap gap-2">
                    {isStale ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={pending}
                        onClick={confirmAvailable}
                      >
                        {t("feed.validity.confirmAvailable")}
                      </Button>
                    ) : null}
                    {bump ? (
                      <Button
                        href={`/listings/${listing.id}?tab=promote`}
                        variant="secondary"
                        size="sm"
                      >
                        {t("workspace.openPromote")}
                      </Button>
                    ) : null}
                  </div>
                </Section>
              ) : null}

              <ListingGallery
                listingId={listing.id}
                mainImage={listing.main_image}
                images={listing.images}
              />

              {listing.description ? (
                <Section title={t("form.description")} bare>
                  <p className="max-w-2xl whitespace-pre-line text-sm leading-relaxed text-muted">
                    {listing.description}
                  </p>
                </Section>
              ) : null}

              {listing.partner_notes ? (
                <p className="rounded-md border border-dashed border-line bg-sand/50 px-3 py-2 text-sm text-muted">
                  <span className="font-medium text-charcoal">{t("listings.notes")} </span>
                  {listing.partner_notes}
                </p>
              ) : null}

              <ListingShareLinks
                publicUrl={publicUrl}
                areaPublicUrl={areaPublicUrl}
                areaName={areaName}
                isLive={isLive}
              />
            </div>

            {/* On a phone, a draft shows "ask to go live" first instead of below everything. */}
            <aside className={`space-y-4 ${listing.status === "draft" ? "order-first lg:order-none" : ""}`}>
              <Section title={t("status.label")}>
                <StatusToggle
                  listingId={listing.id}
                  status={listing.status}
                  isAdmin={isAdmin}
                  rejectionNote={listing.live_rejection_note}
                />
              </Section>

              {listing.status === "rented" || listing.status === "reserved" ? (
                <LeasePanel
                  listingId={listing.id}
                  status={listing.status}
                  leaseEndsOn={listing.lease_ends_on ?? null}
                />
              ) : null}

              <Section title={t("workspace.summary")}>
                <dl className="space-y-2 text-sm">
                  {areaName ? (
                    <div>
                      <dt className="text-xs text-muted">{t("form.area")}</dt>
                      <dd className="font-medium text-charcoal">
                        {areaPublicUrl ? (
                          <a
                            href={areaPublicUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-ocean hover:underline"
                          >
                            {areaName}
                          </a>
                        ) : (
                          areaName
                        )}
                      </dd>
                    </div>
                  ) : null}
                  {availableFromLabel ? (
                    <div>
                      <dt className="text-xs text-muted">{t("listings.availableFrom")}</dt>
                      <dd className="font-medium text-charcoal">{availableFromLabel}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="text-xs text-muted">{t("listings.lastValidityCheck")}</dt>
                    <dd className="font-medium text-charcoal">{validityLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">{t("workspace.photoCount")}</dt>
                    <dd className="font-medium text-charcoal">{photoCount}</dd>
                  </div>
                </dl>
                {isAdmin ? (
                  <dl className="mt-3 grid grid-cols-3 gap-x-3 rounded-md bg-admin-soft px-3 py-2 text-sm text-admin-deep">
                    <div>
                      <dt className="text-xs">{t("workspace.seen")}</dt>
                      <dd className="font-semibold">{listing.seen_count ?? 0}</dd>
                    </div>
                    <div>
                      <dt className="text-xs">{t("workspace.views")}</dt>
                      <dd className="font-semibold">{listing.view_count ?? 0}</dd>
                    </div>
                    <div>
                      <dt className="text-xs">{t("workspace.uniqueViews")}</dt>
                      <dd className="font-semibold">{listing.unique_view_count ?? 0}</dd>
                    </div>
                  </dl>
                ) : null}
                <div className="mt-3 flex flex-col gap-1.5">
                  <Button
                    href={`/listings/${listing.id}?tab=details`}
                    variant="secondary"
                    size="sm"
                    className="w-full"
                  >
                    {t("workspace.editDetails")}
                  </Button>
                  <Button
                    href={`/listings/${listing.id}?tab=photos`}
                    variant="ghost"
                    size="sm"
                    className="w-full"
                  >
                    {t("workspace.managePhotos")}
                  </Button>
                </div>
              </Section>
            </aside>
          </div>
        ) : null}

        {/* Stays mounted once opened, so switching tabs does not drop unsaved changes. */}
        {tab === "details" || detailsOpened ? (
          <div className="max-w-2xl space-y-4" hidden={tab !== "details"}>
            {searchParams.get("copied") ? (
              <p className="rounded-md border border-ocean/25 bg-ocean/5 px-3 py-2 text-sm text-charcoal" role="status">
                {t("duplicate.copiedNote")}
              </p>
            ) : null}
            <ListingForm
              areas={areas}
              estateCompanyId={estateCompanyId}
              listing={listing}
              isAdmin={isAdmin}
              usdVndRate={usdVndRate}
              includePhotos={false}
            />
          </div>
        ) : null}

        {tab === "photos" ? (
          <div className="max-w-3xl">
            <ListingPhotosEditor
              listingId={listing.id}
              estateCompanyId={estateCompanyId}
              mainImage={listing.main_image}
              images={listing.images}
            />
          </div>
        ) : null}

        {tab === "contacts" ? (
          <div className="max-w-2xl">
            <ListingDealsPanel
              listingId={listing.id}
              deals={deals}
              availableContacts={availableContacts}
            />
          </div>
        ) : null}

        {tab === "promote" ? (
          <div className="max-w-2xl">
            <PostComposer
              listingId={listing.id}
              listingTitle={listing.title}
              initialCaption={caption}
              mainImage={listing.main_image}
              images={listing.images}
              facebookGroups={facebookGroups}
              facebookHistory={facebookHistory}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
