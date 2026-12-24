"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { listingPriceLabel } from "types";
import type { HomeFeedItem, UpcomingTask } from "@/lib/listing-validity";
import { ReminderEntry } from "./ReminderEntry";
import { RelistCard } from "./RelistCard";
import { ProfilePhotoCard } from "./ProfilePhotoCard";
import { LeaseEndPicker } from "@/components/lease/LeaseEndPicker";
import type { ReminderView } from "./ReminderForm";
import { confirmListingValidity } from "./listings/actions";
import type { EmailSettings } from "@/lib/email-settings";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { MessageKey } from "@/lib/i18n/messages";
import { capture } from "@/lib/analytics";
import { ListingImage } from "@/components/ListingImage";
import { Button, PageHeader } from "@/components/ui";
import { WelcomeTour } from "@/components/onboarding/WelcomeTour";
import { GettingStarted, type OnboardingSummary } from "@/components/onboarding/GettingStarted";

type Props = {
  displayName: string | null;
  feed: HomeFeedItem[];
  upcoming: UpcomingTask[];
  reminder: ReminderView | null;
  listingsEmpty: boolean;
  onboarding: OnboardingSummary;
  emails: EmailSettings | null;
  /** Set while the company has not uploaded its own picture. */
  photoTaskCompanyId: string | null;
};

type Outcome = "available" | "reserved" | "rented";

const UPCOMING_LABEL: Record<UpcomingTask["type"], MessageKey> = {
  validity: "feed.upcoming.validity",
  facebook_repost: "feed.upcoming.facebook",
  relist: "feed.upcoming.relist",
};

function ValidityCard({
  item,
  onResolve,
}: {
  item: Extract<HomeFeedItem, { type: "validity" }>;
  onResolve: (listingId: string, outcome: Outcome, leaseEndsOn?: string | null) => void;
}) {
  const { t } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const [askingLeaseEnd, setAskingLeaseEnd] = useState(false);
  const { listing, daysSinceCheck, stale } = item;
  // The card leaves the feed instantly (optimistic), so there is no pending state to show.
  const pending = false;

  function act(outcome: Outcome) {
    setMenuOpen(false);
    onResolve(listing.id, outcome);
  }

  const daysLabel =
    daysSinceCheck == null
      ? t("feed.validity.neverChecked")
      : t("feed.validity.daysAgo", { days: daysSinceCheck });

  return (
    <article
      className={`flex gap-3 overflow-hidden rounded-lg border bg-white/80 transition ${
        stale ? "border-coral/35" : "border-line/80"
      }`}
    >
      <div className="relative hidden h-auto w-20 shrink-0 bg-sand sm:block">
        {listing.main_image ? (
          <ListingImage
            src={listing.main_image}
            alt=""
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 py-3 sm:pr-4">
        <div className="flex flex-wrap items-center gap-2">
          {stale ? (
            <span className="rounded bg-coral-soft px-1.5 py-0.5 text-[0.65rem] font-semibold text-coral">
              {t("feed.validity.staleBadge")}
            </span>
          ) : (
            <span className="rounded bg-palm-soft px-1.5 py-0.5 text-[0.65rem] font-semibold text-palm">
              {t("feed.validity.needsCheckBadge")}
            </span>
          )}
          <span className="text-xs text-muted">{daysLabel}</span>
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
          <p className="mt-1.5 text-sm text-charcoal/90">
            {stale ? t("feed.validity.stalePrompt") : t("feed.validity.prompt")}
          </p>
        </div>

        {askingLeaseEnd ? (
          <LeaseEndPicker
            confirmLabel={t("feed.validity.markRented")}
            onConfirm={(leaseEndsOn) => onResolve(listing.id, "rented", leaseEndsOn)}
            onCancel={() => setAskingLeaseEnd(false)}
          />
        ) : (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() => act("available")}
            className="rounded-md bg-ocean px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-ocean-deep disabled:opacity-60"
          >
            {t("feed.validity.confirmAvailable")}
          </button>
          <div className="relative">
            <button
              type="button"
              disabled={pending}
              onClick={() => setMenuOpen((o) => !o)}
              className="rounded-md border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:border-ocean/40 hover:text-ocean disabled:opacity-60"
              aria-expanded={menuOpen}
            >
              {t("feed.validity.moreActions")}
            </button>
            {menuOpen ? (
              <div className="absolute left-0 z-10 mt-1 min-w-[10rem] rounded-md border border-line bg-white py-1 shadow-md">
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => act("reserved")}
                  className="block w-full px-3 py-1.5 text-left text-xs font-medium text-charcoal hover:bg-foam"
                >
                  {t("feed.validity.markReserved")}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => {
                    setMenuOpen(false);
                    setAskingLeaseEnd(true);
                  }}
                  className="block w-full px-3 py-1.5 text-left text-xs font-medium text-coral hover:bg-foam"
                >
                  {t("feed.validity.markRented")}
                </button>
              </div>
            ) : null}
          </div>
          <Link
            href={`/listings/${listing.id}`}
            className="px-2 py-1.5 text-xs font-medium text-muted transition hover:text-ocean"
          >
            {t("feed.validity.openListing")}
          </Link>
        </div>
        )}
      </div>
    </article>
  );
}

function FacebookRepostCard({
  item,
}: {
  item: Extract<HomeFeedItem, { type: "facebook_repost" }>;
}) {
  const { t } = useLocale();
  const { listing, daysSincePost, lastSummary } = item;

  const daysLabel =
    daysSincePost == null
      ? t("feed.facebook.neverPosted")
      : t("feed.facebook.daysAgo", { days: daysSincePost });

  const destinations =
    lastSummary?.destinations.map((d) => d.label).join(" · ") || null;

  return (
    <article className="flex gap-3 overflow-hidden rounded-lg border border-ocean/25 bg-white/80 transition">
      <div className="relative hidden h-auto w-20 shrink-0 bg-sand sm:block">
        {listing.main_image ? (
          <ListingImage
            src={listing.main_image}
            alt=""
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : null}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 px-3 py-3 sm:pr-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-ocean/10 px-1.5 py-0.5 text-[0.65rem] font-semibold text-ocean">
            {t("feed.facebook.badge")}
          </span>
          <span className="text-xs text-muted">{daysLabel}</span>
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-charcoal">
            <Link href={`/listings/${listing.id}?tab=promote`} className="hover:text-ocean">
              {listing.title}
            </Link>
          </h3>
          <p className="mt-0.5 text-sm text-muted">
            {listingPriceLabel(listing)}
            {listing.bedrooms != null ? ` · ${listing.bedrooms} BR` : ""}
          </p>
          <p className="mt-1.5 text-sm text-charcoal/90">{t("feed.facebook.prompt")}</p>
          {destinations ? (
            <p className="mt-1 text-xs text-muted">
              {t("feed.facebook.lastDestinations", { places: destinations })}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            href={`/listings/${listing.id}?tab=promote&publish=1`}
            size="sm"
            variant="primary"
          >
            {t("feed.facebook.repostCta")}
          </Button>
          <Link
            href={`/listings/${listing.id}?tab=promote`}
            className="px-2 py-1.5 text-xs font-medium text-muted transition hover:text-ocean"
          >
            {t("feed.facebook.historyLink")}
          </Link>
        </div>
      </div>
    </article>
  );
}

function UpcomingList({ tasks, action }: { tasks: UpcomingTask[]; action: React.ReactNode }) {
  const { t } = useLocale();
  return (
    <div className="space-y-2 pt-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-muted">
          {t("feed.upcoming.title")}
        </h3>
        {action}
      </div>
      <ul className="divide-y divide-line/80 rounded-lg border border-line/80 bg-white/70">
        {tasks.map((task) => (
          <li key={`${task.type}-${task.listingId}`}>
            <Link
              href={`/listings/${task.listingId}${task.type === "facebook_repost" ? "?tab=promote" : ""}`}
              onClick={() =>
                capture("home_task_opened", { type: task.type, listing_id: task.listingId, due_in_days: task.dueInDays })
              }
              className="flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-foam/60"
            >
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-charcoal">{task.title}</span>
                <span className="block text-xs text-muted">
                  {t(UPCOMING_LABEL[task.type])}
                </span>
              </span>
              <span className="shrink-0 text-xs font-medium text-muted">
                {task.dueInDays <= 1
                  ? t("feed.upcoming.tomorrow")
                  : t("feed.upcoming.inDays", { days: task.dueInDays })}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HomeView({ displayName, feed, upcoming, reminder, listingsEmpty, onboarding, emails, photoTaskCompanyId }: Props) {
  const { t } = useLocale();
  const name = displayName?.trim() || t("home.thereFallback");
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  // Resolved validity cards disappear immediately; they snap back if the server refuses.
  const [visibleFeed, hideValidity] = useOptimistic(feed, (current, listingId: string) =>
    current.filter((i) => !(i.type === "validity" && i.listing.id === listingId))
  );
  const taskCount = visibleFeed.length + (photoTaskCompanyId ? 1 : 0);
  const noListingTasks = !listingsEmpty && visibleFeed.length === 0;
  const caughtUp = !listingsEmpty && taskCount === 0;
  // Sits on the "Next up" line, or on the tasks heading when that list is not shown.
  const showUpcoming = noListingTasks && upcoming.length > 0;
  const reminderEntry = reminder && !listingsEmpty ? <ReminderEntry {...reminder} /> : null;

  function resolveValidity(listingId: string, outcome: Outcome, leaseEndsOn?: string | null) {
    setError(null);
    startTransition(async () => {
      hideValidity(listingId);
      const result = await confirmListingValidity(listingId, outcome, { leaseEndsOn });
      if (result?.error) {
        setError(result.error);
        return;
      }
      capture("listing_validity_confirmed", { listing_id: listingId, outcome });
    });
  }

  return (
    <div className="space-y-6">
      <section className="animate-fade-up">
        <PageHeader
          title={t("home.welcome", { name })}
          subtitle={t("home.intro")}
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <WelcomeTour emails={emails} />
              {!listingsEmpty ? (
                <Button href="/listings" variant="secondary" size="sm">
                  {t("home.viewListings")}
                </Button>
              ) : null}
            </div>
          }
        />
      </section>

      <GettingStarted summary={onboarding} />

      <section className="animate-fade-up-delay space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-charcoal">
            {t("feed.title")}
          </h2>
          <div className="flex items-center gap-4">
            {taskCount > 0 ? (
              <span className="text-xs font-medium text-muted">
                {t("feed.count", { count: taskCount })}
              </span>
            ) : null}
            {showUpcoming ? null : reminderEntry}
          </div>
        </div>

        {error ? (
          <p className="rounded-md border border-coral/30 bg-coral-soft/50 px-3 py-2 text-sm text-coral-deep" role="alert">
            {error}
          </p>
        ) : null}

        {photoTaskCompanyId ? <ProfilePhotoCard companyId={photoTaskCompanyId} /> : null}

        {listingsEmpty ? (
          <div className="rounded-lg border border-dashed border-line bg-white/50 px-5 py-8 text-center">
            <h3 className="font-display text-lg font-semibold text-charcoal">
              {t("home.emptyTitle")}
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">{t("home.emptyBody")}</p>
            <Button href="/listings/new" size="sm" className="mt-4">
              {t("home.createFirst")}
            </Button>
          </div>
        ) : caughtUp ? (
          <div className="rounded-lg border border-palm/20 bg-palm-soft/40 px-5 py-8 text-center">
            <h3 className="font-display text-lg font-semibold text-charcoal">
              {t("feed.caughtUpTitle")}
            </h3>
            <p className="mx-auto mt-1.5 max-w-sm text-sm text-muted">{t("feed.caughtUpBody")}</p>
            <Button href="/listings" variant="secondary" size="sm" className="mt-4">
              {t("feed.caughtUpCta")}
            </Button>
          </div>
        ) : noListingTasks ? null : (
          <ul className="space-y-2.5">
            {visibleFeed.map((item) => {
              if (item.type === "validity") {
                return (
                  <li key={`validity-${item.listing.id}`}>
                    <ValidityCard item={item} onResolve={resolveValidity} />
                  </li>
                );
              }
              if (item.type === "relist") {
                return (
                  <li key={`relist-${item.listing.id}`}>
                    <RelistCard item={item} />
                  </li>
                );
              }
              if (item.type === "facebook_repost") {
                return (
                  <li key={`fb-${item.listing.id}`}>
                    <FacebookRepostCard item={item} />
                  </li>
                );
              }
              return null;
            })}
          </ul>
        )}

        {showUpcoming ? <UpcomingList tasks={upcoming} action={reminderEntry} /> : null}
      </section>
    </div>
  );
}
