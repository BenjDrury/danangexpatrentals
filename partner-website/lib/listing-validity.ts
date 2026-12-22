import type { Apartment } from "types";
import type { ListingFacebookBatchSummary } from "@/lib/data/facebook-posts";

/** Days since last check before a listing enters the Home validity feed. */
export const VALIDITY_FEED_DAYS = 15;

/** Days since last check before a listing is stale (hidden on the public site). */
export const VALIDITY_STALE_DAYS = 30;

/** Days since last Facebook publish before Home suggests posting again. */
export const FACEBOOK_REPOST_DAYS = 21;

export type ValidityFeedItem = {
  type: "validity";
  listing: Apartment;
  daysSinceCheck: number | null;
  stale: boolean;
};

export type FacebookRepostFeedItem = {
  type: "facebook_repost";
  listing: Apartment;
  daysSincePost: number | null;
  lastSummary: ListingFacebookBatchSummary | null;
};

/** Days before a lease ends that Home suggests relisting the home. */
export const RELIST_LEAD_DAYS = 45;

export type RelistFeedItem = {
  type: "relist";
  listing: Apartment;
  /** Negative once the lease has ended. */
  daysUntilLeaseEnds: number;
};

/** Extensible Home task feed — add new task types here later. */
export type HomeFeedItem = ValidityFeedItem | FacebookRepostFeedItem | RelistFeedItem;

function referenceDate(apt: Apartment): Date | null {
  const raw =
    apt.last_validity_check ?? apt.updated_at ?? apt.created_at ?? null;
  if (!raw) return null;
  const d = new Date(raw);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Whole days since last validity check (or fallback date). Null = unknown / never. */
export function daysSinceValidityCheck(apt: Apartment): number | null {
  if (apt.last_validity_check == null && !apt.updated_at && !apt.created_at) {
    return null;
  }
  const then = referenceDate(apt);
  if (!then) return null;
  return Math.floor((Date.now() - then.getTime()) / (1000 * 60 * 60 * 24));
}

export function needsValidityCheck(apt: Apartment): boolean {
  if (apt.status && apt.status !== "available") return false;
  if (apt.last_validity_check == null && !apt.updated_at && !apt.created_at) {
    return true;
  }
  const days = daysSinceValidityCheck(apt);
  if (days == null) return true;
  return days >= VALIDITY_FEED_DAYS;
}

/** Available listings past the stale window — hidden from the public site. */
export function isValidityStale(apt: Apartment): boolean {
  if (apt.status && apt.status !== "available") return false;
  if (apt.last_validity_check == null && !apt.updated_at && !apt.created_at) {
    return true;
  }
  const days = daysSinceValidityCheck(apt);
  if (days == null) return true;
  return days >= VALIDITY_STALE_DAYS;
}

/** ISO cutoff for public queries: last_validity_check must be on or after this. */
export function validityPublicCutoffIso(now = new Date()): string {
  const d = new Date(now);
  d.setUTCDate(d.getUTCDate() - VALIDITY_STALE_DAYS);
  return d.toISOString();
}

export function daysSinceFacebookPost(apt: Apartment): number | null {
  const raw = apt.last_facebook_posted_at;
  if (!raw) return null;
  const then = new Date(raw);
  if (Number.isNaN(then.getTime())) return null;
  return Math.floor((Date.now() - then.getTime()) / (1000 * 60 * 60 * 24));
}

/** Available listings that have never been posted, or last post ≥ FACEBOOK_REPOST_DAYS ago. */
export function needsFacebookRepost(
  apt: Apartment,
  everyDays = FACEBOOK_REPOST_DAYS,
): boolean {
  if (apt.status && apt.status !== "available") return false;
  if (isValidityStale(apt)) return false;
  const days = daysSinceFacebookPost(apt);
  if (days == null) return true;
  return days >= everyDays;
}

/** Whole days from today until the lease ends (negative when past). Null without a date. */
export function daysUntilLeaseEnds(apt: Apartment, now = new Date()): number | null {
  if (!apt.lease_ends_on) return null;
  const end = Date.parse(`${apt.lease_ends_on.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(end)) return null;
  const today = Date.parse(`${now.toISOString().slice(0, 10)}T00:00:00Z`);
  return Math.round((end - today) / (1000 * 60 * 60 * 24));
}

/** Rented listings whose lease ends within RELIST_LEAD_DAYS (or already ended). */
export function needsRelist(apt: Apartment, now = new Date()): boolean {
  if (apt.status !== "rented") return false;
  const days = daysUntilLeaseEnds(apt, now);
  return days != null && days <= RELIST_LEAD_DAYS;
}

export function buildHomeFeed(
  listings: Apartment[],
  latestFacebookByListing?: Map<string, ListingFacebookBatchSummary>,
): HomeFeedItem[] {
  const items: HomeFeedItem[] = [];
  const validityIds = new Set<string>();

  for (const listing of listings) {
    if (!needsValidityCheck(listing)) continue;
    const daysSinceCheck = daysSinceValidityCheck(listing);
    items.push({
      type: "validity",
      listing,
      daysSinceCheck,
      stale: isValidityStale(listing),
    });
    validityIds.add(listing.id);
  }

  for (const listing of listings) {
    if (validityIds.has(listing.id)) continue;
    if (!needsFacebookRepost(listing)) continue;
    items.push({
      type: "facebook_repost",
      listing,
      daysSincePost: daysSinceFacebookPost(listing),
      lastSummary: latestFacebookByListing?.get(listing.id) ?? null,
    });
  }

  for (const listing of listings) {
    if (!needsRelist(listing)) continue;
    items.push({
      type: "relist",
      listing,
      daysUntilLeaseEnds: daysUntilLeaseEnds(listing) ?? 0,
    });
  }

  items.sort((a, b) => {
    const rank = (item: HomeFeedItem) => {
      if (item.type === "validity") return item.stale ? 0 : 1;
      if (item.type === "relist") return 2;
      return 3;
    };
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;

    if (a.type === "validity" && b.type === "validity") {
      const da = a.daysSinceCheck ?? 9999;
      const db = b.daysSinceCheck ?? 9999;
      return db - da;
    }
    if (a.type === "facebook_repost" && b.type === "facebook_repost") {
      const da = a.daysSincePost ?? 9999;
      const db = b.daysSincePost ?? 9999;
      return db - da;
    }
    if (a.type === "relist" && b.type === "relist") {
      return a.daysUntilLeaseEnds - b.daysUntilLeaseEnds;
    }
    return 0;
  });

  return items;
}

export type UpcomingTask = {
  type: HomeFeedItem["type"];
  listingId: string;
  title: string;
  dueInDays: number;
};

/** The soonest tasks that are not due yet, for an otherwise empty Home feed. */
export function upcomingTasks(listings: Apartment[], limit = 3): UpcomingTask[] {
  const tasks: UpcomingTask[] = [];
  for (const listing of listings) {
    const leaseDays = daysUntilLeaseEnds(listing);
    if (listing.status === "rented" && leaseDays != null && leaseDays > RELIST_LEAD_DAYS) {
      tasks.push({
        type: "relist",
        listingId: listing.id,
        title: listing.title,
        dueInDays: leaseDays - RELIST_LEAD_DAYS,
      });
    }
    if (listing.status && listing.status !== "available") continue;
    const base = { listingId: listing.id, title: listing.title };
    const checked = daysSinceValidityCheck(listing);
    if (checked != null && checked < VALIDITY_FEED_DAYS) {
      tasks.push({ ...base, type: "validity", dueInDays: VALIDITY_FEED_DAYS - checked });
    }
    const posted = daysSinceFacebookPost(listing);
    if (posted != null && posted < FACEBOOK_REPOST_DAYS) {
      tasks.push({ ...base, type: "facebook_repost", dueInDays: FACEBOOK_REPOST_DAYS - posted });
    }
  }
  return tasks.sort((a, b) => a.dueInDays - b.dueInDays).slice(0, limit);
}
