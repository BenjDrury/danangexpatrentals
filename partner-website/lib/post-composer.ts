import {
  agencyFeeLabel,
  formatMonthsOfRent,
  listingPriceLabel,
  propertyTypeLabel,
  utilitiesIncludedLabel,
  type Apartment,
} from "types";

type AreaBlurb = { name: string; vibe?: string | null };

/**
 * Ready-to-copy Facebook text: price, size, terms and every amenity from the listing form,
 * plus its description and neighbourhood.
 */
export function buildListingCaption(
  apt: Apartment,
  area: AreaBlurb | null,
  publicUrl: string
): string {
  const bits: string[] = [];
  bits.push(`🏠 ${apt.title}`);
  bits.push("");
  const typeBit = apt.property_type ? ` · ${propertyTypeLabel(apt.property_type)}` : "";
  bits.push(
    `${listingPriceLabel(apt)}${typeBit} · ${apt.bedrooms} BR${apt.bathrooms != null ? ` · ${apt.bathrooms} bath` : ""}${apt.size_sqm != null ? ` · ${apt.size_sqm} m²` : ""}`
  );

  const terms: string[] = [];
  if (apt.min_lease_months != null) {
    terms.push(`Min lease ${formatMonthsOfRent(apt.min_lease_months)}`);
  }
  if (apt.deposit_months != null) {
    terms.push(`Deposit ${formatMonthsOfRent(apt.deposit_months)}`);
  }
  if (apt.agency_fee_months != null) {
    terms.push(
      apt.agency_fee_months === 0
        ? "No agency fee"
        : `Agency fee ${agencyFeeLabel(apt.agency_fee_months)}`
    );
  }
  if (apt.utilities_included) {
    terms.push(`Utilities: ${utilitiesIncludedLabel(apt.utilities_included)}`);
  }
  if (apt.available_from) {
    const from = apt.available_from.slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    const day = new Date(`${from}T00:00:00Z`).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    terms.push(from <= today ? "Available now" : `Available from ${day}`);
  }
  if (terms.length) {
    bits.push("");
    bits.push(terms.map((term) => `• ${term}`).join("\n"));
  }

  if (area) {
    bits.push("");
    bits.push(`📍 ${area.name}`);
    if (area.vibe?.trim()) bits.push(area.vibe.trim());
  }
  if (apt.description?.trim()) {
    bits.push("");
    bits.push(apt.description.trim());
  }
  if (apt.features?.length) {
    bits.push("");
    bits.push(apt.features.map((f) => `✓ ${f}`).join("\n"));
  }
  bits.push("");
  bits.push(`Photos & details: ${publicUrl}`);
  bits.push("");
  bits.push("#DaNang #DaNangRentals #ExpatLife #ApartmentForRent");
  return bits.join("\n");
}

export function daysSinceBump(apt: Apartment): number | null {
  const raw = apt.last_bumped_at ?? apt.updated_at;
  if (!raw) return null;
  const then = new Date(raw).getTime();
  if (Number.isNaN(then)) return null;
  return Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
}

export function needsBump(apt: Apartment, everyDays = 7): boolean {
  if (apt.status && apt.status !== "available") return false;
  const days = daysSinceBump(apt);
  if (days == null) return true;
  return days >= everyDays;
}
