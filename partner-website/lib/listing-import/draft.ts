import type { Apartment, PriceCurrency } from "types";

/** What an import (or any prefill) can put into a new listing form. Every field is optional. */
export type ListingDraft = Partial<
  Pick<
    Apartment,
    | "title"
    | "description"
    | "area_id"
    | "bedrooms"
    | "bathrooms"
    | "size_sqm"
    | "property_type"
    | "available_from"
    | "min_lease_months"
    | "deposit_months"
    | "agency_fee_months"
    | "utilities_included"
    | "features"
    | "partner_notes"
    | "main_image"
    | "images"
  >
> & {
  price_amount?: number | null;
  price_currency?: PriceCurrency | null;
};
