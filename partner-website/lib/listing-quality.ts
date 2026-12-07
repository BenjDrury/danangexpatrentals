import type { Apartment } from "types";

/**
 * How complete a listing is, from a renter's point of view. The advice matches how the public
 * site actually behaves: website/lib/listing-score.ts (default "best value" sort) and
 * website/app/hooks/useAreaApartments.ts (filters that drop listings with unknown values).
 * Update the wording if either changes.
 */
export type QualityKey =
  | "photos" | "price" | "amenities" | "size" | "description" | "furnishing"
  | "utilities" | "deposit" | "minLease" | "propertyType" | "availableFrom";

export const MIN_PHOTOS = 5;
export const MIN_AMENITIES = 5;
export const MIN_DESCRIPTION = 150;
export const GOOD_SCORE = 80;

export type QualityCheck = {
  key: QualityKey;
  weight: number;
  done: boolean;
  /** Which workspace tab fixes it. */
  tab: "photos" | "details";
};

export function photoCount(l: Apartment): number {
  return new Set([l.main_image, ...(l.images ?? [])].filter(Boolean)).size;
}

export function listingQuality(l: Apartment): { score: number; missing: QualityCheck[] } {
  const features = l.features ?? [];
  const check = (key: QualityKey, weight: number, done: boolean, tab: "photos" | "details" = "details") =>
    ({ key, weight, done, tab });

  // Ordered by how much they matter, so the first missing items are the best next step.
  const checks: QualityCheck[] = [
    check("photos", 20, photoCount(l) >= MIN_PHOTOS, "photos"),
    check("amenities", 15, features.length >= MIN_AMENITIES),
    check("price", 10, Number(l.price) > 0),
    check("size", 10, Number(l.size_sqm) > 0),
    check("description", 10, (l.description?.trim().length ?? 0) >= MIN_DESCRIPTION),
    check("utilities", 8, Boolean(l.utilities_included)),
    check("furnishing", 7, features.some((f) => /furnished/i.test(f))),
    check("deposit", 5, l.deposit_months != null),
    check("minLease", 5, l.min_lease_months != null),
    check("propertyType", 5, Boolean(l.property_type)),
    check("availableFrom", 5, Boolean(l.available_from)),
  ];

  return {
    score: checks.reduce((sum, c) => sum + (c.done ? c.weight : 0), 0),
    missing: checks.filter((c) => !c.done),
  };
}
