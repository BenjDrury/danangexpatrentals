import type { Feature } from "./Feature";

/** Home type for renter filtering / display. */
export type PropertyType = "apartment" | "house" | "villa" | "serviced";

/** Whether utilities are included in monthly rent. */
export type UtilitiesIncluded = "not_included" | "partial" | "included";

/**
 * Apartment listing. area_id references public.areas(id).
 */
export interface Apartment {
  id: string;
  area_id: string;
  title: string;
  description: string | null;
  /**
   * Legacy USD monthly amount for filtering/sorting.
   * Kept in sync with price_usd when partners save.
   */
  price: number;
  /** Dual-currency display e.g. "$800 · 20.320.000₫" (synced at save). */
  price_display: string;
  /** Amount as entered by the partner. */
  price_amount?: number | null;
  /** Currency of price_amount. */
  price_currency?: "USD" | "VND" | null;
  /** USD equivalent computed at save (FX rate). */
  price_usd?: number | null;
  /** VND equivalent computed at save (FX rate). */
  price_vnd?: number | null;
  main_image: string;
  /** Additional image URLs (gallery). */
  images: string[];
  bedrooms: number;
  bathrooms: number | null;
  /** Size in square meters. */
  size_sqm: number | null;
  /** e.g. ["furnished", "balcony", "washing machine"] */
  features: Feature[];
  /** ISO date when available. */
  available_from: string | null;
  /** Map pin. precision: building = exact-ish, street = right street only, area = area centre. */
  lat?: number | null;
  lng?: number | null;
  location_precision?: "building" | "street" | "area" | null;
  /** Minimum lease length in months. */
  min_lease_months: number | null;
  /** apartment | house | villa | serviced — null if unspecified. */
  property_type?: PropertyType | null;
  /** Security deposit as months of rent (e.g. 1, 2). */
  deposit_months?: number | null;
  /**
   * Tenant-facing agency/service fee as months of rent.
   * 0 = no fee; null = unspecified.
   */
  agency_fee_months?: number | null;
  /** Whether utilities are included in rent. */
  utilities_included?: UtilitiesIncluded | null;
  /** Sort order for listing (lower = first). */
  sort_order: number;
  /** True when the listing carries a review flag (unknown bedrooms, price outlier). Used to rank it lower. */
  review_flagged?: boolean;
  /** The realtor is a verified partner ("Partner account"). These come first in search. */
  from_partner?: boolean;
  /** A picture the partner uploaded themselves, for the badge on cards. */
  partner_photo?: string | null;
  /** About how many minutes' walk to the beach (steps of 5); null when far or the street is unknown. */
  beach_walk_min?: number | null;
  /** Reference to estate company / agent (e.g. Facebook page). */
  estate_company_id?: string | null;
  /** Original source URL (e.g. Facebook post permalink). */
  source_url?: string | null;
  /** External post ID for deduplication (e.g. Facebook post_id). */
  source_post_id?: string | null;
  /**
   * Listing lifecycle:
   * draft → pending_review (partner request) → available (admin approve)
   * | reserved | rented
   */
  status?: "draft" | "pending_review" | "available" | "reserved" | "rented";
  video_urls?: string[];
  partner_notes?: string | null;
  last_bumped_at?: string | null;
  /** When a partner last published this listing to Facebook (Page and/or groups). */
  last_facebook_posted_at?: string | null;
  /** When a partner last confirmed the listing is still valid. Null = never checked. */
  last_validity_check?: string | null;
  /** Rented listings: when the current lease ends (YYYY-MM-DD). Drives the relist reminder. */
  lease_ends_on?: string | null;
  /** When partner last requested admin approval to go live. */
  live_requested_at?: string | null;
  /** Optional admin note when rejecting a go-live request. */
  live_rejection_note?: string | null;
  public_slug?: string | null;
  /** Total public listing detail pageviews. */
  view_count?: number;
  /** All-time unique visitors (cookie-based) on the public listing page. */
  unique_view_count?: number;
  /** Times its card was on screen on the search page, once per visit. */
  seen_count?: number;
  created_at?: string;
  updated_at?: string;
}
