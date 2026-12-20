import {
  parseMonthsOfRent,
  parsePropertyType,
  parseUtilitiesIncluded,
  sanitizeListingDescription,
} from "types";
import { scrubContact } from "@/lib/scrub-contact";
import { filterListingFeatures } from "@/lib/listing-features";
import type { ListingDraft } from "./draft";

function num(value: unknown, opts: { min?: number; max?: number; integer?: boolean } = {}): number | null {
  if (value === null || value === undefined || value === "" || typeof value === "boolean") return null;
  const n = Number(value);
  if (!Number.isFinite(n)) return null;
  if (opts.min != null && n < opts.min) return null;
  if (opts.max != null && n > opts.max) return null;
  return opts.integer ? Math.round(n) : n;
}

function text(value: unknown, max: number): string | null {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null;
}

/** Turn whatever the model replied into a safe draft: known values only, no contact details. */
export function normalizeListingDraft(raw: unknown, areaIds: Set<string>): ListingDraft {
  const x = (raw ?? {}) as Record<string, unknown>;
  const draft: ListingDraft = {};

  const title = text(x.title, 120);
  if (title) draft.title = scrubContact(title, 120) ?? undefined;

  const description = text(x.description, 4000);
  if (description) {
    draft.description = sanitizeListingDescription(scrubContact(description, 4000) ?? "") || null;
  }

  const areaId = text(x.area_id, 40);
  if (areaId && areaIds.has(areaId)) draft.area_id = areaId;

  const currency = x.rent_currency === "USD" || x.rent_currency === "VND" ? x.rent_currency : null;
  const amount = num(x.rent_amount, { min: 1 });
  if (amount && currency) {
    // A bare "7" with VND means millions.
    const value = currency === "VND" && amount < 1000 ? amount * 1_000_000 : amount;
    draft.price_amount = Math.round(value);
    draft.price_currency = currency;
  }

  const bedrooms = num(x.bedrooms, { min: 0, max: 20, integer: true });
  if (bedrooms != null) draft.bedrooms = bedrooms;
  const bathrooms = num(x.bathrooms, { min: 0, max: 20 });
  if (bathrooms != null) draft.bathrooms = bathrooms;
  const size = num(x.size_sqm, { min: 5, max: 5000 });
  if (size != null) draft.size_sqm = Math.round(size);

  const propertyType = parsePropertyType(x.property_type);
  if (propertyType) draft.property_type = propertyType;
  const utilities = parseUtilitiesIncluded(x.utilities_included);
  if (utilities) draft.utilities_included = utilities;

  const deposit = parseMonthsOfRent(x.deposit_months);
  if (deposit != null) draft.deposit_months = deposit;
  const fee = parseMonthsOfRent(x.agency_fee_months);
  if (fee != null) draft.agency_fee_months = fee;
  const minLease = num(x.min_lease_months, { min: 1, max: 60, integer: true });
  if (minLease != null) draft.min_lease_months = minLease;

  const available = text(x.available_from, 10);
  if (available && /^\d{4}-\d{2}-\d{2}$/.test(available) && !Number.isNaN(Date.parse(available))) {
    draft.available_from = available;
  }

  if (Array.isArray(x.features)) {
    const features = filterListingFeatures(x.features.filter((f): f is string => typeof f === "string"));
    if (features.length) draft.features = features;
  }
  return draft;
}

/** How many fields the import filled, for the confirmation message and analytics. */
export function filledFieldCount(draft: ListingDraft): number {
  return Object.entries(draft).filter(
    ([key, v]) =>
      key !== "main_image" && key !== "images" && v !== null && v !== undefined && !(Array.isArray(v) && !v.length),
  ).length;
}
