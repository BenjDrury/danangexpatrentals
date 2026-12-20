import type { Apartment } from "types";
import { listingSlug } from "./listing-slug";

/**
 * Fields a copy keeps: everything that describes the home and its building (area, map pin, terms,
 * features, photos, notes). Each copy starts again as a draft with its own history, so status,
 * validity, Facebook history, views, source and the lease are left out.
 */
const COPIED_FIELDS = [
  "area_id",
  "description",
  "price",
  "price_display",
  "price_amount",
  "price_currency",
  "price_usd",
  "price_vnd",
  "main_image",
  "images",
  "video_urls",
  "bedrooms",
  "bathrooms",
  "size_sqm",
  "features",
  "available_from",
  "lat",
  "lng",
  "location_precision",
  "min_lease_months",
  "property_type",
  "deposit_months",
  "agency_fee_months",
  "utilities_included",
  "partner_notes",
] as const satisfies readonly (keyof Apartment)[];

export function duplicateTitle(title: string, suffix: string): string {
  const base = title.trim().replace(/\s*\((copy|bản sao)( \d+)?\)$/i, "");
  return `${base} (${suffix})`.slice(0, 120);
}

/** The insert row for a draft copy of `source`. */
export function duplicateListingRow(
  source: Apartment,
  opts: { estateCompanyId: string; titleSuffix: string; now?: Date },
): Record<string, unknown> {
  const now = (opts.now ?? new Date()).toISOString();
  const row: Record<string, unknown> = {};
  for (const field of COPIED_FIELDS) {
    const value = source[field];
    if (value !== undefined) row[field] = value;
  }
  const title = duplicateTitle(source.title, opts.titleSuffix);
  return {
    ...row,
    title,
    public_slug: listingSlug(title),
    estate_company_id: opts.estateCompanyId,
    status: "draft",
    last_bumped_at: now,
    last_validity_check: null,
    sort_order: 0,
  };
}
